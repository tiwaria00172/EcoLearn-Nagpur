const express = require('express');
const router = express.Router();
const {
  createQuiz,
  getTeacherQuizzes,
  getAssignedQuizzes,
  getQuizForStudent,
  submitQuiz,
} = require('../controllers/quizController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Teacher routes
router.post('/', verifyToken, requireRole('TEACHER'), createQuiz);
router.get('/my-quizzes', verifyToken, requireRole('TEACHER', 'ADMIN'), getTeacherQuizzes);

// Student routes
router.get('/assigned', verifyToken, requireRole('STUDENT'), getAssignedQuizzes);
router.get('/:quizId', verifyToken, requireRole('STUDENT'), getQuizForStudent);
router.post('/:quizId/submit', verifyToken, requireRole('STUDENT'), submitQuiz);

module.exports = router;
