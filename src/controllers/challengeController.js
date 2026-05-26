const model = require("../models/challengeModel.js");

module.exports.createNewChallenge = (req, res, next) =>
{
  if (
    req.body.user_id == undefined ||
    req.body.description == undefined ||
    req.body.points == undefined
  ) {
    return res.status(400).json({error: "Missing Required Fields"});
  }
  const data = {
    user_id: req.body.user_id,
    description: req.body.description,
    points: req.body.points
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error createNewChallenge:", error);
      return res.status(500).json(error);
    } else {
      req.params.challengeId = results.insertId; // store id in params.challengeId for middleware
      res.locals.method = "post"
      next(); // next for middleware
    }
  };

  model.insertSingle(data, callback); // call insert single model
};

module.exports.getChallengeById = (req, res, next) =>
{
  const data = {
    challenge_id: req.params.challengeId,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getChallengeById:", error);
      return res.status(500).json(error);
    } else {
      if (results.length == 0) {
        return res.status(404).json({error: "Challenge not found"});
      } 
      if (res.locals.method == "post"){
        res.status(201).json(results[0])
      }
      if (res.locals.method == "put"){
        res.status(200).json(results[0])
      }
    }
  };

  model.selectById(data, callback); // call select by id model
};

module.exports.getAllChallenges = (req, res, next) =>
{
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getAllChallenges:", error);
      return res.status(500).json(error);
    } else res.status(200).json(results);
  };

  model.selectAll(callback); // call select all model
};

module.exports.deleteChallengeById = (req, res, next) =>
{
  const data = {
    challenge_id: req.params.challengeId,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error deleteChallengeById:", error);
      return res.status(500).json(error);
    } else {
      if (results.affectedRows == 0) {
        return res.status(404).json({error: "Challenge not found"});
      } else res.status(204).send(); // 204 No Content
    }
  };
  model.deleteById(data, callback); // call delete by id model
};

module.exports.updateChallengeById = (req, res, next) =>
{
  const data = {
    challenge_id: req.params.challengeId,
    description: req.body.description,
    user_id: res.locals.userId,
    points: req.body.points
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error updateChallengeById:", error);
      return res.status(500).json(error);
    } else {
      if (results.affectedRows == 0) {
        return res.status(404).json({error: "Challenge not found"});
      } else {
        res.locals.method = "put";
        next();
      }
    }
  };
  model.updateById(data, callback);
};
module.exports.checkChallengePermissions = (req, res, next) =>
{
  if (
    req.body.description == undefined ||
    req.body.points == undefined
  ) {
    return res.status(400).json({error: "Missing Required Fields"});
  }
  const data = {
    challenge_id: req.params.challengeId
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error checking challengeId:", error);
      return res.status(500).json(error);
    }
    if (results.length > 0 && results[0].creator_id != res.locals.userId) {
      return res.status(403).json({error: "You are not the creator"});
    }
    else next();
  };
  model.checkPermission(data, callback);
};


module.exports.createNewChallengeWithStats = (req, res, next) =>
{
  if (
    req.body.description == undefined ||
    req.body.points == undefined ||
    req.body.reward_stat == undefined ||
    req.body.stat_increase == undefined
  ) {
    return res.status(400).json({error: "Missing Required Fields"});
  }

  // Validate that required_stat and minimum_stat_level are both null or both non-null
  if ((req.body.required_stat == null && req.body.minimum_stat_level != null) ||
      (req.body.required_stat != null && req.body.minimum_stat_level == null)) {
    return res.status(400).json({error: "required_stat and minimum_stat_level must both be null or both be non-null"});
  }

  const data = {
    user_id: res.locals.userId,
    description: req.body.description,
    points: req.body.points,
    required_stat: req.body.required_stat,
    minimum_stat_level: req.body.minimum_stat_level,
    reward_stat: req.body.reward_stat,
    stat_increase: req.body.stat_increase,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error createNewChallenge:", error);
      return res.status(500).json(error);
    } else {
      req.params.challengeId = results.insertId; // store id in params.challengeId for middleware
      res.locals.method = "post"
      next(); // next for middleware
    }
  };

  model.insertSingle(data, callback); // call insert single model
};

module.exports.getChallengeByIdWithStats = (req, res, next) =>
{
  const data = {
    challenge_id: req.params.challengeId,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getChallengeById:", error);
      return res.status(500).json(error);
    } else {
      if (results.length == 0) {
        return res.status(404).json({error: "Challenge not found"});
      } 
      if (res.locals.method == "post"){
        res.status(201).json(results[0])
      }
    }
  };

  model.selectByIdWithStats(data, callback); // call select by id model
};

module.exports.getAllChallengesWithStats = (req, res, next) =>
{
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error readAllChallengesWithStats:", error);
      return res.status(500).json(error);
    } else res.status(200).json(results);
  };

  model.selectAllWithStats(callback); // call select all model
};

module.exports.checkChallengePermissionsForDelete = (req, res, next) =>
{
  const data = {
    challenge_id: req.params.challengeId
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error checking challengeId:", error);
      return res.status(500).json(error);
    }
    if (results.length > 0 && results[0].creator_id != res.locals.userId) {
      return res.status(403).json({error: "You are not the creator"});
    }
    next();
  };
  model.checkPermission(data, callback);
};