const express = require('express');
const router = express.Router();
const controller = require('../controllers/leaderboardController.js');

router.get('/challenges', controller.getLeaderboardByChallenges) //19
router.get('/stats', controller.getLeaderboardByStats) //20

module.exports = router;