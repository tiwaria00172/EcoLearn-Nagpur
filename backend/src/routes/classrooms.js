const express = require('express');
const router = express.Router();
const {
  createClassroom,
  getMyClassrooms,
  enrollInClassroom,
  getClassroomProgress,
  getAllClassrooms,
} = require('../controllers/classroomController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Student routes
router.get('/available', verifyToken, requireRole('STUDENT'), getAllClassrooms);
router.post('/:id/enroll', verifyToken, requireRole('STUDENT'), enrollInClassroom);

// Teacher routes
router.post('/', verifyToken, requireRole('TEACHER'), createClassroom);
router.get('/my-classrooms', verifyToken, requireRole('TEACHER', 'ADMIN'), getMyClassrooms);
router.get('/:id/progress', verifyToken, requireRole('TEACHER', 'ADMIN'), getClassroomProgress);

module.exports = router;
