const pool = require("../services/db");

const bcrypt = require('bcrypt');
const saltRounds = 10;

const callback = (error, results, fields) => {
  if (error) {
    console.error("Error creating tables:", error);
  } else {
    console.log("Tables created successfully");
  }
  process.exit();
}


bcrypt.hash('1234', saltRounds, (error, hash) => {
  if (error) {
    console.error("Error hashing password:", error);
  } else {
    console.log("Hashed password:", hash);

    const SQLSTATEMENT = `
      DROP TABLE IF EXISTS UserNPCRelationship;
      DROP TABLE IF EXISTS UserCompletion;
      DROP TABLE IF EXISTS NPC;
      DROP TABLE IF EXISTS WellnessChallenge;
      DROP TABLE IF EXISTS User;

      CREATE TABLE User (
        user_id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        points INT DEFAULT 0,
        intelligence INT DEFAULT 1,
        charm INT DEFAULT 1,
        courage INT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE WellnessChallenge (
        challenge_id INT AUTO_INCREMENT PRIMARY KEY,
        creator_id INT NOT NULL,
        description TEXT NOT NULL,
        points INT NOT NULL,
        required_stat VARCHAR(50),
        minimum_stat_level INT,
        reward_stat VARCHAR(50),
        stat_increase INT
      );

      CREATE TABLE UserCompletion (
        completion_id INT AUTO_INCREMENT PRIMARY KEY,
        challenge_id INT NOT NULL,
        user_id INT NOT NULL,
        details TEXT,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE NPC (
        npc_id INT AUTO_INCREMENT PRIMARY KEY,
        npc_name VARCHAR(255) NOT NULL,
        description TEXT,
        related_stat VARCHAR(50) NOT NULL,
        dialogue_stage_1 TEXT NOT NULL,
        dialogue_stage_2 TEXT NOT NULL,
        dialogue_stage_2_requirement INT,
        dialogue_stage_3 TEXT NOT NULL,
        dialogue_stage_3_requirement INT
      );

      CREATE TABLE UserNPCRelationship (
        relationship_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        npc_id INT NOT NULL,
        current_stage INT DEFAULT 1,
        last_interaction TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Users (password: 1234 for all)
      INSERT INTO User (username, email, password, points, intelligence, charm, courage) VALUES
      ('admin', 'admin@example.com', '${hash}', 0, 1, 1, 1),
      ('ren', 'ren@example.com', '${hash}', 150, 3, 2, 5),
      ('yukari_fan', 'hi@example.com', '${hash}', 200, 5, 3, 2),
      ('junpei', 'junpei@example.com', '${hash}', 100, 2, 5, 3),
      ('aigis', 'aigis@example.com', '${hash}', 0, 1, 1, 1);

      -- NPCs
      INSERT INTO NPC (npc_name, description, related_stat, dialogue_stage_1, dialogue_stage_2, dialogue_stage_2_requirement, dialogue_stage_3, dialogue_stage_3_requirement) VALUES
      ('Professor Maruki', 'A wise scholar who values knowledge', 'intelligence', 
       'Ah, a new face. Knowledge is the greatest treasure, young one.', 
       'I see you have been studying. Let me share some wisdom with you...', 3,
       'You have become a true scholar! I have much to teach you now.', 5),
      ('Captain Ryuji', 'A brave adventurer who respects courage', 'courage',
       'Hmph. You look timid. Come back when you have proven yourself.',
       'Not bad, rookie. You are starting to show some backbone.', 3,
       'Ha! You have the heart of a true warrior. Let us face challenges together!', 5),
      ('Yukari', 'A charismatic diplomat skilled in persuasion', 'charm',
       'Oh, hello there. Manners are important, you know.',
       'My my, you are quite the charmer now. Shall we talk?', 3,
       'Darling! Your presence lights up the room. We must collaborate!', 5);

      -- Wellness Challenges
      INSERT INTO WellnessChallenge (creator_id, description, points, required_stat, minimum_stat_level, reward_stat, stat_increase) VALUES
      (1, 'Read a book for 30 minutes', 20, NULL, NULL, 'intelligence', 1),
      (1, 'Meditate for 15 minutes', 10, NULL, NULL, 'intelligence', 1),
      (1, 'Give a compliment to a stranger', 15, 'charm', 2, 'charm', 1),
      (2, 'Try a new food you have never eaten', 25, 'courage', 3, 'courage', 1),
      (2, 'Solve 5 logic puzzles', 30, 'intelligence', 3, 'intelligence', 2),
      (3, 'Lead a group activity', 35, 'courage', 4, 'charm', 2),
      (3, 'Start a conversation with someone new', 20, 'charm', 2, 'courage', 1);

      -- User Completions
      INSERT INTO UserCompletion (challenge_id, user_id, details) VALUES
      (1, 2, 'Read "The Art of War" - very insightful'),
      (1, 3, 'Finished chapter 3 of my textbook'),
      (4, 2, 'Tried durian for the first time'),
      (2, 4, 'Morning meditation session'),
      (3, 4, 'Told the barista their coffee was amazing');

      -- User-NPC Relationships
      INSERT INTO UserNPCRelationship (user_id, npc_id, current_stage) VALUES
      (2, 2, 2),
      (3, 1, 3),
      (4, 3, 2),
      (5, 1, 1),
      (2, 1, 1);
    `;

    pool.query(SQLSTATEMENT, callback);
  }
});