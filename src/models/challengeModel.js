const pool = require('../services/db');

module.exports.insertSingle = (data, callback) =>
{
const SQLSTATEMENT = `
    INSERT INTO WellnessChallenge (description, creator_id, points, required_stat, minimum_stat_level, reward_stat, stat_increase)
    VALUES (?, ?, ?, ?, ?, ?, ?);
    `
const VALUES = [data.description, data.user_id, data.points, data.required_stat, data.minimum_stat_level, data.reward_stat, data.stat_increase]

pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.selectById = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT challenge_id, description, creator_id, points
    FROM WellnessChallenge
    WHERE challenge_id = ?;
    `
const VALUES = [data.challenge_id]

pool.query(SQLSTATEMENT, VALUES, callback)
};

module.exports.selectAll = (callback) =>
{
const SQLSTATEMENT = `
    SELECT challenge_id, description, creator_id, points
    FROM WellnessChallenge;
    `
pool.query(SQLSTATEMENT, callback)
};

module.exports.deleteById = (data, callback) =>
{
const SQLSTATEMENT = `
    DELETE FROM WellnessChallenge
    WHERE challenge_id = ?;
    `
const VALUES = [data.challenge_id]

pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.checkPermission = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT creator_id FROM WellnessChallenge
    WHERE challenge_id = ?
    `
const VALUES = [data.challenge_id]
pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.updateById = (data, callback) =>
{
const SQLSTATEMENT =`
    UPDATE WellnessChallenge
    SET description = ?, creator_id = ?, points = ?
    WHERE challenge_id = ?;
    `
const VALUES = [data.description, data.user_id, data.points, data.challenge_id];

pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.selectByIdWithStats = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT * FROM WellnessChallenge
    WHERE challenge_id = ?;
    `
const VALUES = [data.challenge_id]

pool.query(SQLSTATEMENT, VALUES, callback)
};

module.exports.selectAllWithStats = (callback) =>
{
const SQLSTATEMENT = `
    SELECT * FROM WellnessChallenge;
    `
pool.query(SQLSTATEMENT, callback)
};

