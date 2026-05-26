const pool = require('../services/db');

module.exports.selectAllNPCs = (callback) =>
{
const SQLSTATEMENT = `
    SELECT npc_id, npc_name, description, related_stat
    FROM NPC
    ORDER BY npc_id
    `;
pool.query(SQLSTATEMENT, callback)
};

module.exports.selectNPCById = (data, callback) =>
{
const SQLSTATEMENT =`
    SELECT * FROM NPC
    WHERE npc_id = ?
    `;
const VALUES = [data.npc_id];
pool.query(SQLSTATEMENT, VALUES, callback);
}

module.exports.selectNPCRelationship = (data, callback) =>
{
const SQLSTATEMENT = `
    SELECT current_stage
    FROM UserNPCRelationship 
    WHERE user_id = ? AND npc_id = ?
    `;
const VALUES = [data.user_id, data.npc_id];
pool.query(SQLSTATEMENT, VALUES, callback);
}

module.exports.insertNewRelationship = (data, callback) =>
{
const SQLSTATEMENT = `
    INSERT INTO UserNPCRelationship (user_id, npc_id)
    VALUES (?, ?)
    `
const VALUES = [data.user_id, data.npc_id];

pool.query(SQLSTATEMENT, VALUES, callback)
}

module.exports.updateUserNPCRelationship = (data, callback) =>
{
const SQLSTATEMENT = `
    UPDATE UserNPCRelationship
    SET current_stage = ?, last_interaction = NOW()
    WHERE user_id = ? AND npc_id = ?
    `
const VALUES = [data.next_stage, data.user_id, data.npc_id]

pool.query(SQLSTATEMENT, VALUES, callback)
}