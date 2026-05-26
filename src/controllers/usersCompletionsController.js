const model = require("../models/usersCompletionsModel");
const usersModel = require("../models/usersModel.js");


module.exports.getStatRequirements = (req, res, next) =>
{
  const data = {
    challenge_id: req.params.challengeId,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error checkStatRequirements:", error);
      return res.status(500).json(error);
    } else {
      if (results.length == 0) {
        return res.status(404).json({error: "Challenge not found"});
      } 
      res.locals.required_stat = results[0].required_stat;
      res.locals.minimum_stat_level = results[0].minimum_stat_level;
      res.locals.reward_stat = results[0].reward_stat;
      res.locals.stat_increase = results[0].stat_increase;
      res.locals.points = results[0].points;
      next(); // store stats and points
    }
  };
  model.selectChallengeRequirements(data, callback);
};

module.exports.checkChallengeRequirements = (req, res, next) =>
{
  if (
    req.body.details == undefined
  ) {
    return res.status(400).json({error:"Missing Required Fields"});
  }
  const data = {
    user_id: res.locals.userId,
  };
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error checking challengeId:", error);
      return res.status(500).json(error);
    }
    if (results.length == 0){
      return res.status(404).json({error: "User does not exist"})
    }
    // challenges with null required_stat are open to everyone
    if (res.locals.required_stat == null) {
      next();
    } else {
      // access user's stat (intelligence/charm/courage) using bracket notation
      // compare against the challenge's minimum requirement
      if (results[0][res.locals.required_stat] >= res.locals.minimum_stat_level){
        next();
      } else {
        return res.status(403).json({error:`You need ${res.locals.required_stat} level ${res.locals.minimum_stat_level} to complete this challenge`}); 
        // 403 if user does not meet the stat requirement
      }
    }
  };
  usersModel.selectUserStats(data, callback);
};
module.exports.createNewCompletion = (req, res, next) =>
{
  const data = {
    user_id: res.locals.userId,
    challenge_id: req.params.challengeId,
    details: req.body.details,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error createNewCompletion:", error);
      return res.status(500).json(error);
    } else {
      res.locals.completion_id = results.insertId; // store id in params.challengeId for middleware
      next();
    }
  };

  model.insertCompletionRecord(data, callback); // call insertCompletionRecord model
};


module.exports.getCompletionById = (req, res, next) =>
{
  const data = {
    completion_id: res.locals.completion_id,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getCompletionById:", error);
      return res.status(500).json(error);
    } else {
      if (results.length == 0) {
        return res.status(404).json({error: "Completion not found"});
      } else
        res.status(201).json({
          complete_id: results[0].completion_id,
          challenge_id: results[0].challenge_id,
          user_id: results[0].user_id,
          details: results[0].details
        }); //format a response with added details
    }
  };

  model.selectById(data, callback);
};

module.exports.getAllChallengesCompleted = (req, res, next) => 
{

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getUsersByChallengeId:", error);
      return res.status(500).json(error);
    } else {
       res.status(200).json(results);
    }
  };

  model.selectAllChallengesCompleted(callback);
};
