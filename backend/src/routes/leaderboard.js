const express = require('express');
const router = express.Router();
const { getLeaderboard, getAdminStats } = require('../controllers/leaderboardController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, getLeaderboard);
router.get('/admin-stats', verifyToken, requireRole('ADMIN'), getAdminStats);

module.exports = router;
