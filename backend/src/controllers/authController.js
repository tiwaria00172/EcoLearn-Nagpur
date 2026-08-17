const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

/**
 * POST /api/auth/register
 * Body: { name, email, password, role }
 */
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    // Validate role
    const validRoles = ['STUDENT', 'TEACHER', 'ADMIN'];
    const userRole = role ? role.toUpperCase() : 'STUDENT';
    if (!validRoles.includes(userRole)) {
      return res.status(400).json({ error: 'Invalid role. Must be STUDENT, TEACHER, or ADMIN.' });
    }

    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: { name, email, passwordHash, role: userRole },
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, totalPoints: user.totalPoints },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed.' });
  }
};

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, totalPoints: user.totalPoints },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
};

/**
 * GET /api/auth/me
 * Returns current user info (token required)
 */
const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, totalPoints: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user.' });
  }
};

/**
 * PATCH /api/auth/points
 * Student adds points to their profile (for games)
 * Body: { pointsEarned }
 */
const addPoints = async (req, res) => {
  try {
    const { pointsEarned } = req.body;
    const studentId = req.user.id;

    if (!pointsEarned || isNaN(pointsEarned)) {
      return res.status(400).json({ error: 'pointsEarned must be a number.' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: studentId },
      data: { totalPoints: { increment: parseInt(pointsEarned) } },
      select: { id: true, name: true, totalPoints: true },
    });

    res.json({
      message: `Successfully added ${pointsEarned} points! 🌱`,
      totalPoints: updatedUser.totalPoints,
    });
  } catch (err) {
    console.error('Add points error:', err);
    res.status(500).json({ error: 'Failed to update points.' });
  }
};

module.exports = { register, login, getMe, addPoints };
