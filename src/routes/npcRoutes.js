const express = require('express');
const router = express.Router();
const npcController = require('../controllers/npcController.js');
const jwtMiddleware = require('../middlewares/jwtMiddleware.js')


router.get('/', npcController.readAllNPCs) //16

router.get("/:npcId",
  jwtMiddleware.verifyToken,
  npcController.getUserStats,
  npcController.getNPCById,
  npcController.getUserNPCRelationship,
  npcController.sendCurrentDialogue
); // shows the current dialogue for NPC and whether next stage is unlocked //17

router.post(
  "/:npcId/interact",
  jwtMiddleware.verifyToken,
  npcController.getUserStats,
  npcController.getNPCById,
  npcController.calculateHighestStage,
  npcController.getUserNPCRelationship,
  npcController.checkProgress,
  npcController.saveProgressOfUserNPCRelationship,
  npcController.sendInteraction
); // interacts with the NPC and moves onto the next stage if possible, 
// if user has not interacted with NPC before, make a new relationship and start at stage 1
//18
module.exports = router