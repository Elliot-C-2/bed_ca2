const model = require("../models/npcModel");
const usersModel = require("../models/usersModel.js");

module.exports.readAllNPCs = (req, res, next) =>
{
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getting NPCs:", error);
      return res.status(500).json(error);
    }
    res.status(200).json(results);
  };
  model.selectAllNPCs(callback);
};

module.exports.getUserStats = (req, res, next) =>
{
  const data = {
    user_id: res.locals.userId
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getting new stat value:", error);
      return res.status(500).json(error);
    }
    if (results.length == 0) {
      return res.status(404).json({
        error: "User not found",
      });
    }
    res.locals.userStats = results[0];
    next();
  };

  usersModel.selectUserStats(data, callback);
};

module.exports.getNPCById = (req, res, next) =>
{
  const data = {
    npc_id: req.params.npcId,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getting new stat value:", error);
      return res.status(500).json(error);
    }
    if (results.length == 0) {
      return res.status(404).json({
        error: "No NPCs found",
      });
    }
    res.locals.npc = results[0]; // store in res.locals as an object
    next();
  };
  model.selectNPCById(data, callback);
};

module.exports.getUserNPCRelationship = (req, res, next) =>
{
  /**
 * Checks the user-NPC relationship status
 * - If no relationship exists and user is interacting (POST), creates new relationship at stage 1
 * - If relationship exists, stores current stage for progression check
 * - If no relationship and just viewing (GET), returns error
 */
  const data = {
    npc_id: req.params.npcId,
    user_id: res.locals.userId,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getting UserNPCrelationship:", error);
      return res.status(500).json(error);
    }
    // Case 1: No existing relationship, but user is trying to interact (POST endpoint)
    // nextStage is only set by calculateHighestStage middleware (POST route only)
    if (results.length == 0 && res.locals.nextStage != undefined) {
      res.locals.nextStage = 1; // no relationship between User and NPC yet, so stage = 1, first dialogue
      res.locals.relationshipExist = false;
      next();
    } else if (results.length > 0) { // Case 2: Relationship already exists (both GET and POST)
      res.locals.currentStage = results[0].current_stage;
      res.locals.relationshipExist = true;
      next();
    } else {
      // Case 3: No relationship and trying to GET current dialogue (can't view without interacting first)
      res.status(400).json({
        error: "No relationship formed with this NPC, Interact with them first",
      });
    }
  };
  model.selectNPCRelationship(data, callback);
};

module.exports.sendCurrentDialogue = (req, res, next) =>
{
  const npc = res.locals.npc;
  const userStats = res.locals.userStats;
  const currentStage = res.locals.currentStage;

  const userStatValue = userStats[npc.related_stat]; // get the specific stat of the user for the NPC (intel/charm/courage)

  let highestAvailable;
  let canUnlockNext;
  let currentDialogue;

  // see if the user's stats meet the next requirements for future stages
  if (userStatValue >= npc.dialogue_stage_3_requirement) {
    // meets lvl 3 requirements so highestAvailable = 3
    highestAvailable = 3;
  } else if (userStatValue >= npc.dialogue_stage_2_requirement) {
    // meets lvl 2 requirements so highestAvailable = 2
    highestAvailable = 2;
  } else {
    highestAvailable = 1;
  }

  //get the dialogue for current stage
  if (currentStage === 1) {
    currentDialogue = npc.dialogue_stage_1;
  } else if (currentStage === 2) {
    currentDialogue = npc.dialogue_stage_2;
  } else if (currentStage === 3) {
    currentDialogue = npc.dialogue_stage_3;
  }

  // check if highest stage available is higher than current stage
  if (highestAvailable > currentStage) {
    canUnlockNext = true;
  } else {
    canUnlockNext = false;
  }

  // send a response with dialogue for current stage and bool for if next stage is unlocked
  res.status(200).json({
    npc_id: npc.npc_id,
    npc_name: npc.npc_name,
    current_stage: currentStage,
    current_dialogue: currentDialogue,
    can_unlock_next: canUnlockNext,
  });
};

module.exports.calculateHighestStage = (req, res, next) =>
{
  const npc = res.locals.npc;
  const userStats = res.locals.userStats;

  const userStatValue = userStats[npc.related_stat];

  let highestAvailable;

  // see if the user's stats meet the next requirements for future stages
  if (userStatValue >= npc.dialogue_stage_3_requirement) {
    highestAvailable = 3;
  } else if (userStatValue >= npc.dialogue_stage_2_requirement) {
    highestAvailable = 2;
  } else {
    highestAvailable = 1;
  }

  res.locals.nextStage = highestAvailable;
  next();
};

module.exports.checkProgress = (req, res, next) =>
{
  const nextStage = res.locals.nextStage;
  const currentStage = res.locals.currentStage;

  // if current stage is 3, highest stage for NPCs, cannot go further
  if (currentStage == 3) {
    return res.status(400).json({
      error: "There are no more stages left",
    });
  }
  // if already at highest stage for current stats, cant progress
  if (nextStage === currentStage && res.locals.relationshipExist == true) {
    return res.status(400).json({
      error: "You are already at the highest available stage",
      current_stage: currentStage,
      hint: "Complete more challenges to increase your stats to unlock next stage",
    });
  }

  next();
};

module.exports.saveProgressOfUserNPCRelationship = (req, res, next) => 
{
  const data = {
    user_id: res.locals.userId,
    npc_id: req.params.npcId,
    next_stage: res.locals.nextStage,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error savingProgressRelationship", error);
      return res.status(500).json(error);
    }
    next();
  };

  // if relationship already exist, update the current_stage and last interacted
  if (res.locals.relationshipExist == true) {
    model.updateUserNPCRelationship(data, callback);
  } else {
    // if relationship does not exist, make a new one, with current_stage default to one
    model.insertNewRelationship(data, callback);
  }
};

module.exports.sendInteraction = (req, res, next) => 
{
  const npc = res.locals.npc;
  const nextStage = res.locals.nextStage;

  let dialogueText;
  let statusCode;

  // get the dialogue of NPC for the next stage
  if (nextStage === 1) {
    dialogueText = npc.dialogue_stage_1;
  } else if (nextStage === 2) {
    dialogueText = npc.dialogue_stage_2;
  } else if (nextStage === 3) {
    dialogueText = npc.dialogue_stage_3;
  }

  if (res.locals.relationshipExist == true){
    statusCode = 200;
  }
  else{
    statusCode = 201;
  }
  // send response with dialogue and the new stage unlocked
  res.status(statusCode).json({
    npc_id: req.params.npcId,
    npc_name: npc.npc_name,
    new_stage: nextStage,
    dialogue: dialogueText,
  });
};
