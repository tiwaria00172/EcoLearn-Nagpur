const express = require('express');
const router = express.Router();
const { createTask, getMyTasks, getTeacherTasks, completeTask } = require('../controllers/taskController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Student routes
router.get('/my-tasks', verifyToken, requireRole('STUDENT'), getMyTasks);
router.post('/:taskId/complete', verifyToken, requireRole('STUDENT'), completeTask);

// Teacher routes
router.post('/', verifyToken, requireRole('TEACHER'), createTask);
router.get('/all-tasks', verifyToken, requireRole('TEACHER', 'ADMIN'), getTeacherTasks);

module.exports = router;
