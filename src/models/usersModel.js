const pool = require('../services/db');

module.exports.insertSingle = (data, callback) =>
{
const SQLSTATEMENT = `
    INSERT INTO User (username, email, password)
    VALUES (?, ?, ?);
    `;
const VALUES = [data.username, data.email, data.password];

pool.query(SQLSTATEMENT, VALUES, callback)
}

// Public - no email
module.exports.selectByIdPublic = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT user_id, username, points, intelligence, charm, courage
    FROM User
    WHERE user_id = ?;
  `;
  const VALUES = [data.user_id]
  pool.query(SQLSTATEMENT, VALUES , callback);
}

// Private - includes email
module.exports.selectByIdPrivate = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT user_id, username, email, points, intelligence, charm, courage, created_at
    FROM User 
    WHERE user_id = ?;
  `;
  const VALUES = [data.user_id]
  pool.query(SQLSTATEMENT, VALUES , callback);}

module.exports.selectAll = (callback) =>
{
const SQLSTATEMENT = `
    SELECT user_id, username, points 
    FROM User;
    `
pool.query(SQLSTATEMENT, callback)
};

module.exports.updateById = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE User
    SET username = ?
    WHERE user_id = ?;
  `;
  const VALUES = [data.username, data.user_id];

  pool.query(SQLSTATEMENT, VALUES, callback);
}
module.exports.deleteById = (data, callback) =>
{
    const SQLSTATEMENT = `
    DELETE FROM User
    WHERE user_id = ?;
    `
const VALUES = [data.user_id]
pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.updatePoints= (data, callback) =>
{
const SQLSTATEMENT =`
    UPDATE User
    SET points = points + ?
    WHERE user_id = ?
    `
const VALUES = [data.points, data.user_id];

pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.selectUserStats = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT intelligence, charm, courage, points
    FROM User
    WHERE user_id = ?
    `
const VALUES = [data.user_id]

pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.updatePointsAndStats = (data, callback) =>
{
// Whitelist validation - prevent SQL injection on column names
const validStats = ['intelligence', 'charm', 'courage'];
if (!validStats.includes(data.reward_stat)) {
    return callback(new Error('Invalid stat type'));
}

const SQLSTATEMENT =`
    UPDATE User
    SET points = points + ?, ${data.reward_stat} = ${data.reward_stat} + ?
    WHERE user_id = ?
    `
const VALUES = [data.points, data.stat_increase, data.user_id];

pool.query(SQLSTATEMENT, VALUES, callback)
}

//////////////////////////////////////////////////////
// SELECT USER BY USERNAME
//////////////////////////////////////////////////////
module.exports.selectByUsername = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT user_id, password
    FROM User
    WHERE username = ?
    `;
const VALUES = [data.username];

pool.query(SQLSTATEMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// SELECT USER BY USERNAME OR EMAIL
//////////////////////////////////////////////////////

module.exports.selectByUsernameOrEmail = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT username, email
    FROM User
    WHERE username = ? OR email = ?;
    `;
const VALUES = [data.username, data.email];

pool.query(SQLSTATEMENT, VALUES, callback);
}

module.exports.selectUserNPCRel = (data, callback) =>
{
const SQLSTATEMENT =`
    SELECT 
        UserNPCRelationship.current_stage,
        NPC.npc_name,
        NPC.related_stat
    From UserNPCRelationship
    INNER JOIN NPC ON UserNPCRelationship.npc_id = NPC.npc_id
    WHERE user_id = ?
    `
const VALUES = [data.user_id]
pool.query(SQLSTATEMENT, VALUES, callback);
}

module.exports.selectNumberOfChallengesByUser = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT COUNT(*) as count
    FROM UserCompletion
    WHERE user_id = ?
`;
const VALUES = [data.user_id]
pool.query(SQLSTATEMENT, VALUES, callback);
}

module.exports.selectCompletedChallengesByUser = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT uc.completion_id, uc.challenge_id, uc.details, uc.completed_at,
           wc.description, wc.points, wc.reward_stat, wc.stat_increase
    FROM UserCompletion uc
    INNER JOIN WellnessChallenge wc ON uc.challenge_id = wc.challenge_id
    WHERE uc.user_id = ?
    ORDER BY uc.completed_at DESC
`;
const VALUES = [data.user_id]
pool.query(SQLSTATEMENT, VALUES, callback);
}