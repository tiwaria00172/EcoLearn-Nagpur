const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * GET /api/leaderboard
 * Returns top 10 students by totalPoints
 */
const getLeaderboard = async (req, res) => {
  try {
    const topStudents = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      orderBy: { totalPoints: 'desc' },
      take: 10,
      select: { id: true, name: true, totalPoints: true },
    });

    const leaderboard = topStudents.map((u, index) => ({
      rank: index + 1,
      id: u.id,
      name: u.name,
      totalPoints: u.totalPoints,
    }));

    res.json({ leaderboard });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Failed to fetch leaderboard.' });
  }
};

/**
 * GET /api/leaderboard/admin
 * Admin: Full analytics — total users, tasks completed, points distributed
 */
const getAdminStats = async (req, res) => {
  try {
    const [totalStudents, totalTeachers, totalTasks, completedTasksCount, topStudents] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'TEACHER' } }),
      prisma.task.count(),
      prisma.userTask.count(),
      prisma.user.findMany({
        where: { role: 'STUDENT' },
        orderBy: { totalPoints: 'desc' },
        take: 5,
        select: { id: true, name: true, totalPoints: true },
      }),
    ]);

    const totalPointsResult = await prisma.user.aggregate({
      _sum: { totalPoints: true },
      where: { role: 'STUDENT' },
    });

    res.json({
      stats: {
        totalStudents,
        totalTeachers,
        totalTasks,
        completedTasksCount,
        totalPointsDistributed: totalPointsResult._sum.totalPoints || 0,
      },
      topStudents: topStudents.map((u, i) => ({ rank: i + 1, ...u })),
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ error: 'Failed to fetch admin stats.' });
  }
};

module.exports = { getLeaderboard, getAdminStats };
