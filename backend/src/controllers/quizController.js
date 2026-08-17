const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * POST /api/quizzes
 * Teacher creates a new quiz with questions
 * Body: { title, description, pointsRewarded, timeLimit, classroomId, questions: [...] }
 * Each question: { text, optionA, optionB, optionC, optionD, correctOption, points }
 */
const createQuiz = async (req, res) => {
  try {
    const { title, description, pointsRewarded, timeLimit, classroomId, questions } = req.body;

    if (!title || !classroomId) {
      return res.status(400).json({ error: 'title and classroomId are required.' });
    }
    if (!questions || questions.length === 0) {
      return res.status(400).json({ error: 'At least one question is required.' });
    }

    // Verify classroom belongs to teacher
    const classroom = await prisma.classroom.findFirst({
      where: { id: parseInt(classroomId), teacherId: req.user.id },
    });
    if (!classroom) {
      return res.status(404).json({ error: 'Classroom not found or you do not own it.' });
    }

    // Create quiz + questions in a transaction
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description: description || '',
        pointsRewarded: parseInt(pointsRewarded) || 100,
        timeLimit: parseInt(timeLimit) || 300,
        createdById: req.user.id,
        classroomId: parseInt(classroomId),
        questions: {
          create: questions.map((q, i) => ({
            text: q.text,
            optionA: q.optionA,
            optionB: q.optionB,
            optionC: q.optionC,
            optionD: q.optionD,
            correctOption: parseInt(q.correctOption),
            points: parseInt(q.points) || 10,
            order: i,
          })),
        },
      },
      include: { questions: true },
    });

    res.status(201).json({ message: 'Quiz created successfully!', quiz });
  } catch (err) {
    require('fs').appendFileSync('quiz_error.log', new Date().toISOString() + ' ' + err.stack + '\n');
    console.error('Create quiz error:', err);
    res.status(500).json({ error: 'DB Error: ' + err.message });
  }
};

/**
 * GET /api/quizzes/my-quizzes
 * Teacher gets all quizzes they created
 */
const getTeacherQuizzes = async (req, res) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      where: { createdById: req.user.id },
      include: {
        classroom: { select: { name: true } },
        questions: { select: { id: true } },
        attempts: { select: { userId: true, score: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ quizzes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quizzes.' });
  }
};

/**
 * GET /api/quizzes/assigned
 * Student gets all quizzes assigned to their classrooms (not yet attempted)
 */
const getAssignedQuizzes = async (req, res) => {
  try {
    const studentId = req.user.id;

    const memberships = await prisma.classroomMembership.findMany({
      where: { userId: studentId },
      select: { classroomId: true },
    });
    const classroomIds = memberships.map((m) => m.classroomId);

    const attempted = await prisma.userQuiz.findMany({
      where: { userId: studentId },
      select: { quizId: true },
    });
    const attemptedIds = attempted.map((a) => a.quizId);

    const quizzes = await prisma.quiz.findMany({
      where: {
        classroomId: { in: classroomIds },
        id: { notIn: attemptedIds.length > 0 ? attemptedIds : [-1] },
      },
      include: {
        classroom: { select: { name: true } },
        questions: { select: { id: true } },
        createdBy: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ quizzes });
  } catch (err) {
    console.error('Get assigned quizzes error:', err);
    res.status(500).json({ error: 'Failed to fetch quizzes.' });
  }
};

/**
 * GET /api/quizzes/:quizId
 * Get quiz with questions for a student to take (strips correct answers)
 */
const getQuizForStudent = async (req, res) => {
  try {
    const quizId = parseInt(req.params.quizId);
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true, text: true, points: true, order: true,
            optionA: true, optionB: true, optionC: true, optionD: true,
            // correctOption intentionally NOT included
          },
        },
        classroom: { select: { name: true } },
        createdBy: { select: { name: true } },
      },
    });

    if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });

    // Verify student is in this classroom
    const membership = await prisma.classroomMembership.findUnique({
      where: { userId_classroomId: { userId: req.user.id, classroomId: quiz.classroomId } },
    });
    if (!membership) return res.status(403).json({ error: 'You are not enrolled in this quiz\'s classroom.' });

    res.json({ quiz });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quiz.' });
  }
};

/**
 * POST /api/quizzes/:quizId/submit
 * Student submits quiz answers
 * Body: { answers: { [questionId]: selectedOption (0-3) } }
 */
const submitQuiz = async (req, res) => {
  try {
    const quizId = parseInt(req.params.quizId);
    const studentId = req.user.id;
    const { answers } = req.body; // { "questionId": selectedOption }

    if (!answers) return res.status(400).json({ error: 'answers is required.' });

    // Check not already attempted
    const existing = await prisma.userQuiz.findUnique({
      where: { userId_quizId: { userId: studentId, quizId } },
    });
    if (existing) return res.status(409).json({ error: 'Quiz already submitted.' });

    // Fetch questions with correct answers
    const questions = await prisma.question.findMany({
      where: { quizId },
    });

    // Calculate score
    let score = 0;
    let totalPossible = 0;
    const results = questions.map((q) => {
      totalPossible += q.points;
      const selected = parseInt(answers[q.id]);
      const isCorrect = selected === q.correctOption;
      if (isCorrect) score += q.points;
      return { questionId: q.id, correct: isCorrect, correctOption: q.correctOption, selected };
    });

    const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
    const pointsEarned = Math.round((score / totalPossible) * (quiz?.pointsRewarded || 100));

    await prisma.$transaction([
      prisma.userQuiz.create({ data: { userId: studentId, quizId, score, totalPoints: pointsEarned } }),
      prisma.user.update({
        where: { id: studentId },
        data: { totalPoints: { increment: pointsEarned } },
      }),
    ]);

    const updatedUser = await prisma.user.findUnique({
      where: { id: studentId }, select: { totalPoints: true },
    });

    res.json({
      message: 'Quiz submitted!',
      score,
      totalPossible,
      pointsEarned,
      totalPoints: updatedUser.totalPoints,
      results,
    });
  } catch (err) {
    console.error('Submit quiz error:', err);
    res.status(500).json({ error: 'Failed to submit quiz.' });
  }
};

module.exports = { createQuiz, getTeacherQuizzes, getAssignedQuizzes, getQuizForStudent, submitQuiz };
