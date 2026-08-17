const express = require('express');
const router = express.Router();
const { register, login, getMe, addPoints } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getMe);
router.patch('/points', verifyToken, addPoints);

module.exports = router;
