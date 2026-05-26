const model = require("../models/leaderboardModel.js");

module.exports.getLeaderboardByChallenges = (req, res, next) =>
{
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getLeaderboardByChallenges:", error);
      return res.status(500).json(error);
    } else res.status(200).json(results);
  };

  model.selectLeaderboardbyChallenges(callback);
}

module.exports.getLeaderboardByStats = (req, res, next) =>
{
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getLeaderboardByStats:", error);
      return res.status(500).json(error);
    } else res.status(200).json(results);
  };

  model.selectLeaderboardByStats(callback);
}