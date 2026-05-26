const express = require("express");
const router = express.Router();
const usersController = require("../controllers/usersController.js");
const jwtMiddleware = require("../middlewares/jwtMiddleware.js");

router.get("/profile", jwtMiddleware.verifyToken, usersController.getUserByIdPrivate) //3
router.get("/:userId", usersController.getUserById); //6


router.get("/profile/npcs", jwtMiddleware.verifyToken, usersController.getUserNPCRel) //4
router.get("/profile/challenges", jwtMiddleware.verifyToken, usersController.getUserChallengesCompleted) //5
router.get("/profile/challenges/completed", jwtMiddleware.verifyToken, usersController.getCompletedChallengesByUser)


router.get("/", usersController.getAllUsers); //7
router.put(
  "/",
  jwtMiddleware.verifyToken,
  usersController.checkUsernameConflict,
  usersController.updateUserById,
  usersController.getUserByIdPrivate
); //8

router.delete("/", jwtMiddleware.verifyToken, usersController.deleteUserById) //9

module.exports = router;
