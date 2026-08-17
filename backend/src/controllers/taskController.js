const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * POST /api/tasks
 * Teacher creates a task and assigns it to a classroom
 * Body: { title, description, pointsRewarded, classroomId }
 */
const createTask = async (req, res) => {
  try {
    const { title, description, pointsRewarded, classroomId } = req.body;

    if (!title || !description || !pointsRewarded || !classroomId) {
      return res.status(400).json({ error: 'title, description, pointsRewarded, and classroomId are required.' });
    }

    // Verify the classroom belongs to this teacher
    const classroom = await prisma.classroom.findFirst({
      where: { id: parseInt(classroomId), teacherId: req.user.id },
    });

    if (!classroom) {
      return res.status(404).json({ error: 'Classroom not found or you do not own it.' });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        pointsRewarded: parseInt(pointsRewarded),
        createdById: req.user.id,
        classroomId: parseInt(classroomId),
      },
    });

    res.status(201).json({ message: 'Task created successfully.', task });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Failed to create task.' });
  }
};

/**
 * GET /api/tasks/my-tasks
 * Student fetches all tasks assigned to their classrooms (that they haven't completed yet)
 */
const getMyTasks = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Get all classrooms the student is a member of
    const memberships = await prisma.classroomMembership.findMany({
      where: { userId: studentId },
      select: { classroomId: true },
    });
    const classroomIds = memberships.map((m) => m.classroomId);

    // Get already completed task IDs
    const completed = await prisma.userTask.findMany({
      where: { userId: studentId },
      select: { taskId: true },
    });
    const completedTaskIds = completed.map((c) => c.taskId);

    // Fetch pending tasks in those classrooms
    const tasks = await prisma.task.findMany({
      where: {
        classroomId: { in: classroomIds },
        id: { notIn: completedTaskIds.length > 0 ? completedTaskIds : [-1] },
      },
      include: {
        classroom: { select: { name: true } },
        createdBy: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ tasks });
  } catch (err) {
    console.error('Get my tasks error:', err);
    res.status(500).json({ error: 'Failed to fetch tasks.' });
  }
};

/**
 * GET /api/tasks/all-tasks
 * Teacher fetches all tasks they created (across all classrooms)
 */
const getTeacherTasks = async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { createdById: req.user.id },
      include: {
        classroom: { select: { name: true } },
        completions: { select: { userId: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tasks.' });
  }
};

/**
 * POST /api/tasks/:taskId/complete
 * Student completes a task — creates UserTask record, adds points to user
 */
const completeTask = async (req, res) => {
  try {
    const studentId = req.user.id;
    const taskId = parseInt(req.params.taskId);

    if (isNaN(taskId)) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    // Check task exists
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    // Check student is in the task's classroom
    const membership = await prisma.classroomMembership.findUnique({
      where: { userId_classroomId: { userId: studentId, classroomId: task.classroomId } },
    });
    if (!membership) {
      return res.status(403).json({ error: 'You are not enrolled in this task\'s classroom.' });
    }

    // Check not already completed
    const alreadyDone = await prisma.userTask.findUnique({
      where: { userId_taskId: { userId: studentId, taskId } },
    });
    if (alreadyDone) {
      return res.status(409).json({ error: 'Task already completed.' });
    }

    // Use a transaction: create UserTask + increment user points
    const [userTask, updatedUser] = await prisma.$transaction([
      prisma.userTask.create({ data: { userId: studentId, taskId } }),
      prisma.user.update({
        where: { id: studentId },
        data: { totalPoints: { increment: task.pointsRewarded } },
        select: { id: true, name: true, totalPoints: true },
      }),
    ]);

    res.json({
      message: `Task completed! You earned ${task.pointsRewarded} points. 🌱`,
      pointsEarned: task.pointsRewarded,
      totalPoints: updatedUser.totalPoints,
    });
  } catch (err) {
    console.error('Complete task error:', err);
    res.status(500).json({ error: 'Failed to complete task.' });
  }
};

module.exports = { createTask, getMyTasks, getTeacherTasks, completeTask };
