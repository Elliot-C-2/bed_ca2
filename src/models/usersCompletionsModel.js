const pool = require('../services/db');

module.exports.insertCompletionRecord = (data, callback) =>
{
const SQLSTATEMENT = `
    INSERT INTO UserCompletion (challenge_id, user_id, details)
    VALUES(?,?,?);
    `;
const VALUES = [data.challenge_id, data.user_id, data.details]
pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.selectById = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT * FROM UserCompletion
    WHERE completion_id = ?;
    `
const VALUES = [data.completion_id]

pool.query(SQLSTATEMENT, VALUES, callback)
};

module.exports.selectChallengeRequirements = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT required_stat, minimum_stat_level, reward_stat, stat_increase, points
    FROM WellnessChallenge
    WHERE challenge_id = ?;
    `
const VALUES = [data.challenge_id]

pool.query(SQLSTATEMENT, VALUES, callback)
}


module.exports.selectUsersByChallengeId = (data, callback) =>
{
const SQLSTATEMENT =`
    SELECT UserCompletion.user_id, UserCompletion.details
    FROM UserCompletion
    WHERE challenge_id = ?
    `
const VALUES = [data.challenge_id]

pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.selectAllChallengesCompleted = (callback) =>
{
    const SQLSTATEMENT = `
    SELECT * FROM UserCompletion
    INNER JOIN WellnessChallenge ON WellnessChallenge.challenge_id = UserCompletion.challenge_id
    `
    pool.query(SQLSTATEMENT, callback)
}
