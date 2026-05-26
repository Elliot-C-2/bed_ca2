const pool = require('../services/db');

module.exports.selectLeaderboardbyChallenges = (callback) =>
{
const SQLSTATEMENT =`
    SELECT 
        User.user_id,
        User.username,
        COUNT(UserCompletion.completion_id) as challenges_completed
    FROM User
    JOIN UserCompletion ON User.user_id = UserCompletion.user_id
    GROUP BY User.user_id, User.username
    ORDER BY challenges_completed DESC
    LIMIT 10
    `
pool.query(SQLSTATEMENT, callback)
}

module.exports.selectLeaderboardByStats = (callback) => {
  const SQLSTATEMENT = `
    SELECT
        User.user_id,
        User.username,
        User.intelligence,
        User.charm,
        User.courage,
        (User.intelligence + User.charm + User.courage) as total_stats
    FROM User
    ORDER BY total_stats DESC
    LIMIT 10
  `;
  pool.query(SQLSTATEMENT, callback);
}