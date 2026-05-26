const express = require("express");
const router = express.Router();
const challengeController = require("../controllers/challengeController.js");
const usersController = require("../controllers/usersController.js");
const usersCompletionsController = require("../controllers/usersCompletionsController.js");
const jwtMiddleware = require("../middlewares/jwtMiddleware.js");

router.post(
  "/", jwtMiddleware.verifyToken, challengeController.createNewChallengeWithStats, challengeController.getChallengeByIdWithStats
); //10

router.get("/", challengeController.getAllChallengesWithStats); //11

router.delete("/:challengeId", jwtMiddleware.verifyToken, challengeController.checkChallengePermissionsForDelete, challengeController.deleteChallengeById); //12

router.put(
  "/:challengeId",
  jwtMiddleware.verifyToken,
  challengeController.checkChallengePermissions,
  challengeController.updateChallengeById,
  challengeController.getChallengeById
); //13
router.post(
  "/:challengeId",
  jwtMiddleware.verifyToken,
  usersCompletionsController.getStatRequirements,
  usersCompletionsController.checkChallengeRequirements,
  usersCompletionsController.createNewCompletion,
  usersController.updatePointsAndStatsByUserId,
  usersController.getUserUpdatedStats,
  usersCompletionsController.getCompletionById
);//14

router.get("/completed", usersCompletionsController.getAllChallengesCompleted); //15

module.exports = router;
