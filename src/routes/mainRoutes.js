const express = require('express');
const router = express.Router();

const usersRoutes = require('./usersRoutes.js');
const challengeRoutes = require('./challengeRoutes.js');
const npcRoutes = require('./npcRoutes.js')
const leaderboardRoutes = require('./leaderboardRoutes.js')
const authRoutes = require('./authRoutes.js')

router.use('/users', usersRoutes);
router.use('/challenges', challengeRoutes);
router.use('/npcs', npcRoutes)
router.use('/leaderboards', leaderboardRoutes)
router.use('/', authRoutes);


module.exports = router;