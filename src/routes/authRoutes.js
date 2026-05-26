const express = require("express");
const router = express.Router();
const bcryptMiddleware = require('../middlewares/bcryptMiddleware')
const jwtMiddleware = require('../middlewares/jwtMiddleware')
const authController = require('../controllers/authController')

router.post("/login", authController.login, bcryptMiddleware.comparePassword, jwtMiddleware.generateToken, jwtMiddleware.sendToken); //1
router.post("/register", authController.checkUsernameOrEmailExist, bcryptMiddleware.hashPassword, authController.register, jwtMiddleware.generateToken, jwtMiddleware.sendToken);//2

module.exports = router;