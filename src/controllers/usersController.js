const model = require("../models/usersModel.js");

module.exports.checkUsernameConflict = (req, res, next) => 
{
  if (req.body.username == undefined) {
    return res.status(400).json({error: "username is undefined"});
  }
  const data = {
    username: req.body.username,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error checking username:", error);
      return res.status(500).json(error);
    }

    if (results.length > 0) {
      return res.status(409).json({error: "Username already exists"});
    }
    next();
  };

  model.selectByUsername(data, callback);
};

module.exports.createNewUser = (req, res, next ) => //create new user func
{
  const data = {
    username: req.body.username,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error createNewUser:", error);
      return res.status(500).json(error);
    } else {
      req.params.userId = results.insertId; // store id in params.userId for middleware
      res.locals.method = "post"
      next(); // next for middleware
    }
  };

  model.insertSingle(data, callback); // call the model
};

module.exports.getUserById = (req, res, next ) => //get user by id func
{
  const data = {
    user_id: req.params.userId
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error readUserById:", error);
      return res.status(500).json(error);
    } else {
      if (results.length == 0) {
        return res.status(404).json({error: "User not found"});
      } 
      else {
        if (res.locals.method == "put" || res.locals.method == undefined){
          res.status(200).json(results[0]); // for endpoint 3/4, get/put
        }
        if(res.locals.method == "post"){
          res.status(201).json(results[0]) // for endpoint 1, post
        } 
      }
    }
  };

  model.selectByIdPublic(data, callback);
};

module.exports.getAllUsers = (req, res, next) =>  // get all users func
{
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error readAllPlayer:", error);
      return res.status(500).json(error);
    } else res.status(200).json(results);
  };
  model.selectAll(callback);
};

module.exports.updateUserById = (req, res, next ) => // update user by id func
{
  if (req.body.username == undefined){
    return res.status(400).json({error: "username is undefined"});
  }
  const data = {
    user_id: res.locals.userId,
    username: req.body.username,
    points: req.body.points
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error updatePlayerById:", error);
      return res.status(500).json(error);
    } else {
      if (results.affectedRows == 0) {
        return res.status(404).json({error: "User not found"});
      } 
      else {
        res.locals.method = "put"
        next();
      }
    }
  };
  model.updateById(data, callback);  
}


module.exports.updatePointsAndStatsByUserId = (req, res, next ) => // update user by id func
{
  const data = {
    points: res.locals.points,
    reward_stat: res.locals.reward_stat,
    stat_increase: res.locals.stat_increase,
    user_id: res.locals.userId,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error updatePointsAndStatsByUserId:", error);
      return res.status(500).json(error);
    } else {
      if (results.affectedRows == 0) {
        return res.status(404).json({ error: "User not found" });
      } else next(); // 204 No Content
    }
  };

  if (data.stat_increase == null) {
    model.updatePoints(data, callback);
  } else {
    model.updatePointsAndStats(data, callback);
  }
}

module.exports.getUserUpdatedStats = (req, res, next) =>
{
  const data = {
    user_id: res.locals.userId,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getting new stat value:", error);
      return res.status(500).json(error);
    }
    res.locals.new_stat_value = results[0][res.locals.reward_stat];
    next();
  };

  model.selectUserStats(data, callback);
};


module.exports.readUserByIdWithStats = (req, res, next) =>
{
  const data = {
    user_id: req.params.userId,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error readUserById:", error);
      return res.status(500).json(error);
    } else {
      if (results.length == 0) {
        return res.status(404).json({ error: "User not found" });
      } else {
        res.status(200).json(results[0]);
      }
    }
  };

  model.selectByIdPublic(data, callback);
}

module.exports.deleteUserById = (req, res, next) =>
{
  const data = {
    user_id: res.locals.userId
  }
  const callback = (error, results, fields) => {
      if (error) {
        console.error("Error deleteUserById:", error);
        return res.status(500).json(error);
      } else {
        if (results.affectedRows == 0) {
          return res.status(404).json({error: "User not found"});
        } else res.status(204).send(); // 204 No Content
      }
    };
  model.deleteById(data, callback); // call delete by id model
}

module.exports.getUserNPCRel = (req, res, next) =>
{
  const data = {
    user_id: res.locals.userId
  }
  const callback = (error, results, fields) => {
      if (error) {
        console.error("Error getUserNPCRel:", error);
        return res.status(500).json(error);
      } else {
        if (results.length == 0) {
          return res.status(404).json({error: "User not found"});
        } else res.status(200).json(results);
      }
    };
  model.selectUserNPCRel(data, callback); // call delete by id model
}

module.exports.getUserByIdPrivate = (req, res, next ) => //get user by id func
{
  const data = {
    user_id: res.locals.userId
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getUserByIdPrivate:", error);
      return res.status(500).json(error);
    } else {
      if (results.length == 0) {
        return res.status(404).json({error: "User not found"});
      } 
      else res.status(200).json(results[0])
    }
  };

  model.selectByIdPrivate(data, callback);
};

module.exports.getUserChallengesCompleted = (req, res, next) =>
{
  const data = {
    user_id: res.locals.userId
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getUserByIdPrivate:", error);
      return res.status(500).json(error);
    } else {
      if (results.length == 0) {
        return res.status(404).json({error: "User not found"});
      } 
      else res.status(200).json(results[0])
    }
  };

  model.selectNumberOfChallengesByUser(data, callback);
};

module.exports.getCompletedChallengesByUser = (req, res, next) =>
{
  const data = {
    user_id: res.locals.userId
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getCompletedChallengesByUser:", error);
      return res.status(500).json(error);
    } else {
      res.status(200).json(results);
    }
  };

  model.selectCompletedChallengesByUser(data, callback);
};
