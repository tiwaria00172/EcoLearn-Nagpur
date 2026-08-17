const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * POST /api/classrooms
 * Teacher creates a new classroom
 * Body: { name }
 */
const createClassroom = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Classroom name is required.' });

    const classroom = await prisma.classroom.create({
      data: { name, teacherId: req.user.id },
    });

    res.status(201).json({ message: 'Classroom created.', classroom });
  } catch (err) {
    console.error('Create classroom error:', err);
    res.status(500).json({ error: 'Failed to create classroom.' });
  }
};

/**
 * GET /api/classrooms
 * Teacher fetches their own classrooms
 */
const getMyClassrooms = async (req, res) => {
  try {
    const classrooms = await prisma.classroom.findMany({
      where: { teacherId: req.user.id },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, totalPoints: true } },
          },
        },
        tasks: { select: { id: true, title: true, pointsRewarded: true } },
      },
    });
    res.json({ classrooms });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch classrooms.' });
  }
};

/**
 * POST /api/classrooms/:id/enroll
 * Student joins a classroom
 */
const enrollInClassroom = async (req, res) => {
  try {
    const classroomId = parseInt(req.params.id);
    const studentId = req.user.id;

    const classroom = await prisma.classroom.findUnique({ where: { id: classroomId } });
    if (!classroom) return res.status(404).json({ error: 'Classroom not found.' });

    // Check not already enrolled
    const existing = await prisma.classroomMembership.findUnique({
      where: { userId_classroomId: { userId: studentId, classroomId } },
    });
    if (existing) return res.status(409).json({ error: 'Already enrolled in this classroom.' });

    await prisma.classroomMembership.create({
      data: { userId: studentId, classroomId },
    });

    res.json({ message: `Successfully enrolled in "${classroom.name}".` });
  } catch (err) {
    console.error('Enroll error:', err);
    res.status(500).json({ error: 'Failed to enroll.' });
  }
};

/**
 * GET /api/classrooms/:id/progress
 * Teacher views student progress in a classroom
 */
const getClassroomProgress = async (req, res) => {
  try {
    const classroomId = parseInt(req.params.id);

    // Verify ownership
    const classroom = await prisma.classroom.findFirst({
      where: { id: classroomId, teacherId: req.user.id },
    });
    if (!classroom) {
      return res.status(404).json({ error: 'Classroom not found or access denied.' });
    }

    const members = await prisma.classroomMembership.findMany({
      where: { classroomId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            totalPoints: true,
            completedTasks: {
              where: { task: { classroomId } },
              include: { task: { select: { id: true, title: true, pointsRewarded: true } } },
            },
          },
        },
      },
    });

    const totalTasks = await prisma.task.count({ where: { classroomId } });

    const progress = members.map((m) => ({
      student: {
        id: m.user.id,
        name: m.user.name,
        email: m.user.email,
        totalPoints: m.user.totalPoints,
      },
      completedCount: m.user.completedTasks.length,
      totalTasks,
      completedTasks: m.user.completedTasks.map((ct) => ct.task),
    }));

    res.json({ classroom: { id: classroom.id, name: classroom.name }, progress });
  } catch (err) {
    console.error('Progress error:', err);
    res.status(500).json({ error: 'Failed to fetch progress.' });
  }
};

/**
 * GET /api/classrooms/available
 * Student sees all available classrooms to join
 */
const getAllClassrooms = async (req, res) => {
  try {
    const classrooms = await prisma.classroom.findMany({
      include: { teacher: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ classrooms });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch classrooms.' });
  }
};

module.exports = { createClassroom, getMyClassrooms, enrollInClassroom, getClassroomProgress, getAllClassrooms };
