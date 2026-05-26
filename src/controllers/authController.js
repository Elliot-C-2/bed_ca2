const usersModel = require('../models/usersModel.js');

//////////////////////////////////////////////////////
// CONTROLLER FOR LOGIN
//////////////////////////////////////////////////////
module.exports.login = (req, res, next)=>
{
  if (req.body.password == undefined || req.body.username == undefined) {
    res.status(400).json({ error: "Missing required data" });
    return;
  }
  const data = {
    username: req.body.username
 };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error login:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        return res.status(404).json({ error: "User not found" });
      } else {
        res.locals.userId = results[0].user_id
        res.locals.hash = results[0].password
        next();
      }
    }
  };
  usersModel.selectByUsername(data, callback);
}

//////////////////////////////////////////////////////
// CONTROLLER FOR REGISTER
//////////////////////////////////////////////////////
module.exports.register = (req, res, next) =>
{
  if (
    req.body.password == undefined ||
    req.body.username == undefined ||
    req.body.email == undefined
  ) {
    res.status(400).json({error: "Missing required data" });
    return;
  }
  const data = {
    username: req.body.username,
    email: req.body.email,
    password: res.locals.hash,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error register:", error);
      res.status(500).json(error);
    } else {
      res.locals.userId = results.insertId;
      res.locals.message = `User ${data.username} created successfully.`
      next();
    }
  };

  usersModel.insertSingle(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE FOR CHECK IF USERNAME OR EMAIL EXISTS
//////////////////////////////////////////////////////
module.exports.checkUsernameOrEmailExist = (req, res, next)=>
{
    const data = {
        username: req.body.username,
        email: req.body.email
    }
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checkUsernameOrEmailExist:", error);
            res.status(500).json(error);
        } else {
            if (results.length > 0){
                res.status(409).json({error:"Username or email already exists"})
            }
            else next();
        }
    };
    usersModel.selectByUsernameOrEmail(data, callback)
}

