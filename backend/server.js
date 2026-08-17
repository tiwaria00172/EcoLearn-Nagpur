require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./src/routes/auth');
const taskRoutes = require('./src/routes/tasks');
const classroomRoutes = require('./src/routes/classrooms');
const leaderboardRoutes = require('./src/routes/leaderboard');
const quizRoutes = require('./src/routes/quizzes');

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/classrooms', classroomRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/quizzes', quizRoutes);


// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'EcoLearn API running 🌱' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🌱 EcoLearn server running on port ${PORT}`);
});
