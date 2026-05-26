# Starter Repository for Assignment
You are required to build your folder structures for your project.

## Gamified Wellness Challenge System
A backend API for a gamified wellness platform where users complete health challenges
to earn points and stats (intelligence, charm, courage). Features include:
- User registration with JWT authentication
- User stat progression through challenges
- Wellness challenge creation with optional stat requirements
- NPC dialogue system with stat-gated progression
- Dual leaderboards (challenges completed & total stats)

## Folder structure
BED-CA2-ELLIOT-C-2
    src:
        - configs
            -createSchema.js
            -initTables.js
        -controllers
            -authController.js
            -challengeController.js
            -usersCompletionsController.js
            -usersController.js
            -npcController.js
            -leaderboardController.js
        -middlewares
            -bcryptMiddleware.js
            -jwtMiddleware.js
        -models
            -challengeModel.js
            -usersCompletionsModel.js
            -usersModel.js
            -npcModel.js
            -leaderboardModel.js
        -routes
            -authRoutes.js
            -challengeRoutes.js
            -mainRoutes.js
            -usersRoutes.js
            -npcRoutes.js
            -leaderboardRoutes.js
        -services
            -db.js
        app.js
    public:
        -css
            -style.css
        -js
            -challenges.js
            -getCurrentURL.js
            -index.js
            -leaderboard.js
            -loginUser.js
            -npcs.js
            -profile.js
            -queryCmds.js
            -registerUser.js
            -userNavbarToggle.js
        -challenges.html
        -index.html
        -leaderboard.html
        -login.html
        -npcs.html
        -profile.html
        -register.html
    index.js
    package.json
    package-lock.json
    README.md
    .env
    .gitignore 


## scripts

npm run dev #runs nodemon
npm start # runs index.js to start the server
npm run init_tables # runs init_tables to initate tables

## installed modules

mysql2
express
nodemon
dotenv
jsonwebtoken
bcrypt

## Installation & Setup

1. Clone the repository
2. Run 'npm install' to install dependencies
3. Create a .env file with your database credentials:
   DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=put password
    DB_DATABASE=ca2_database
    JWT_SECRET_KEY=secret key
    JWT_EXPIRES_IN= xm
    JWT_ALGORITHM=HS256

4. Run 'npm run init_tables' to create database schema
5. Run 'npm run dev' to start the development server

## Pre-Inserted Data
Running 'npm run init_tables' populates the database with the following test data:

### Test Users (password for all: 1234)
| Username | Points | Intelligence | Charm | Courage |
|---|---|---|---|---|
| admin | 0 | 1 | 1 | 1 |
| ren | 150 | 3 | 2 | 5 |
| yukari_fan | 200 | 5 | 3 | 2 |
| junpei | 100 | 2 | 5 | 3 |
| aigis | 0 | 1 | 1 | 1 |

New users start with 0 points and 1 in each stat (intelligence, charm, courage).

### Pre-Inserted NPCs
- Professor Maruki (intelligence)
- Captain Ryuji (courage)
- Yukari (charm)

### Other data
- 7 wellness challenges with various stat requirements
- 5 user completions
- 5 user-NPC relationships

## Database Schema

User - Stores User data, points and RPG stats of a User

UserCompletion - Junction Table Storing which challenges have been completed by a user

WellnessChallenge - Task created by Users. Can include requirements to complete OR can have no requirements (required_stat and minimum_stat_level == null). Has a points and Stats reward

NPC - Has 3 stages of dialogue that need higher stats in order to access further dialogue.

UserNPCRelationship - Tracks what dialogue stage a User is with a NPC

## Column meanings
WellnessChallenge:
    required_stat --> type of stat needed(intelligence/courage/charm)
    minimum_stat_level --> the level needed in the required_stat
    reward_stat --> type of stat awarded(intelligence/courage/charm)
    stat_increase --> amount of stats awarded of the reward_stat

NPC:
    related_stat --> AN NPC has one type of stat needed (intelligence/charm/courage)
    dialogue_stage_X --> the output at dialogue level
    dialogue_stage_X_requirement --> the level of stat needed in related_stat to unlock the stage
    Thresholds: Stage 1 = no requirement (unlocked on first interact), Stage 2 = 3+ in related_stat, Stage 3 = 5+ in related_stat

## API Overview

| Route | Endpoints | Description |
| Authentication | 2 | User login and registration with JWT |
| Users | 7 | User profile management and viewing |
| Challenges | 5 | Create, read, update, delete wellness challenges |
| Completions | 2 | Record and view challenge completions |
| NPCs | 3 | View NPCs and progress through dialogue |
| Leaderboard | 2 | Rankings by challenges and stats |

### Authentication Endpoints
    1. Login user
        Method : post
        Url : http://localhost:3000/api/login
        Requires : body with username and password
                   eg. {
                      "username": "hehehehehaw",
                      "password": "password123"
                   }
        Success Response : status code 200, JWT token
                           eg. {
                              "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                           }
        Errors : 400 if email or password not defined, 404 if user not found, 401 if password incorrect

    2. Register new user
        Method : post
        Url : http://localhost:3000/api/register
        Requires : body with username, email, and password
                   eg. {
                      "username": "socuser321",
                      "email": "user@example.com",
                      "password": "password123"
                   }
        Success Response : status code 201, JWT token
                           eg. {
                              "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                           }
        Errors : 400 if username, email, or password not defined, 409 if username or email already exists

### User Endpoints
    3. Get user profile (authenticated)
        Method : get
        Url : http://localhost:3000/api/users/profile
        Requires : JWT token in Authorization header (Bearer token)
        Success Response : status code 200, user profile with user_id, username, email, points, intelligence, charm, courage
                           eg. {
                              "user_id": 1,
                              "username": "socuser321",
                              "email": "user@example.com",
                              "points": 100,
                              "intelligence": 3,
                              "charm": 2,
                              "courage": 4
                           }
        Errors : 401 if token invalid or missing, 404 if user not found

    4. Get user's NPC relationships (authenticated)
        Method : get
        Url : http://localhost:3000/api/users/profile/npcs
        Requires : JWT token in Authorization header (Bearer token)
        Success Response : status code 200, array of NPC relationships with npc_id, npc_name, current_dialogue_stage
                           eg. [
                              {"npc_id": 1, "npc_name": "Coach Steel", "current_dialogue_stage": 2},
                              {"npc_id": 2, "npc_name": "Professor Luna", "current_dialogue_stage": 1},...
                           ]
        Errors : 401 if token invalid or missing

    5. Get user's completed challenges count (authenticated)
        Method : get
        Url : http://localhost:3000/api/users/profile/challenges
        Requires : JWT token in Authorization header (Bearer token)
        Success Response : status code 200, number of challenges completed
                           eg. {"challenges_completed": 5}
        Errors : 401 if token invalid or missing

    6. Get user's completed challenges with details (authenticated)
        Method : get
        Url : http://localhost:3000/api/users/profile/challenges/completed
        Requires : JWT token in Authorization header (Bearer token)
        Success Response : status code 200, array of completed challenges with challenge details and completion info
                           eg. [
                              {"completion_id": 1, "challenge_id": 1, "details": "Slept 8 hours, feeling great!", "completed_at": "2025-01-15", "description": "Sleep like a boss – Get 7+ hours of sleep", "points": 50, "reward_stat": "courage", "stat_increase": 1},
                              {"completion_id": 2, "challenge_id": 3, "details": "Read for 45 minutes", "completed_at": "2025-01-14", "description": "Read a book for 30 minutes", "points": 20, "reward_stat": "intelligence", "stat_increase": 1},...
                           ]
        Errors : 401 if token invalid or missing

    7. Get user by Id
        Method : get
        Url : http://localhost:3000/api/users/:userId eg. http://localhost:3000/api/users/1
        Requires : None
        Success Response : status code 200, user by Id, which has user_id, username, points, intelligence, charm, courage
                           eg. {
                              "user_id": 1,
                              "username": "socuser321",
                              "points": 100,
                              "intelligence": 3,
                              "charm": 2,
                              "courage": 4
                           }
        Errors : 404 if userId does not exist

    8. Get all users
        Method : get
        Url : http://localhost:3000/api/users
        Requires : None
        Success Response : status code 200, All users, which has user_id, username, points
                           eg. [
                              {"user_id": 1, "username": "socuser321", "points": 100},
                              {"user_id": 2, "username": "wellnessKing", "points": 150},...
                           ]
        Errors : None

    9. Update user profile (authenticated)
        Method : put
        Url : http://localhost:3000/api/users
        Requires : JWT token in Authorization header (Bearer token), body with username
                   eg. {"username": "superSOC"}
        Success Response : status code 200, Updated user profile
                           eg. {
                              "user_id": 1,
                              "username": "superSOC",
                              "email": "user@example.com",
                              "points": 100,
                              "intelligence": 3,
                              "charm": 2,
                              "courage": 4
                           }
        Errors : 401 if token invalid or missing, 409 if username already exists

    10. Delete user account (authenticated)
        Method : delete
        Url : http://localhost:3000/api/users
        Requires : JWT token in Authorization header (Bearer token)
        Success Response : status code 204
        Errors : 401 if token invalid or missing, 404 if user not found

### Wellness Challenge Endpoints
    11. Post new WellnessChallenge with stats (authenticated)
        Method : post
        Url : http://localhost:3000/api/challenges
        Requires : JWT token in Authorization header (Bearer token), body with description, points, required_stat, minimum_stat_level, reward_stat, stat_increase
                   eg. {
                      "description": "Sleep like a boss – Get 7+ hours of sleep",
                      "points": 50,
                      "required_stat": null,
                      "minimum_stat_level": null,
                      "reward_stat": "courage",
                      "stat_increase": 1
                   }
        Success Response : status code 201, challenge_id, description, creator_id, points, required_stat, minimum_stat_level, reward_stat, stat_increase
                           eg. {
                              "challenge_id": 1,
                              "description": "Sleep like a boss – Get 7+ hours of sleep",
                              "creator_id": 1,
                              "points": 50,
                              "required_stat": null,
                              "minimum_stat_level": null,
                              "reward_stat": "courage",
                              "stat_increase": 1
                           }
        Errors : 401 if token invalid or missing, 400 if description, points, reward_stat, or stat_increase is undefined,
                 400 if reward_stat is not one of 'intelligence', 'charm', or 'courage',
                 400 if required_stat is not one of 'intelligence', 'charm', or 'courage' (when not null)
        Notes : required_stat and minimum_stat_level can be null, if either one is null the other one must be null

    12. Get all WellnessChallenges with stats
        Method : get
        Url : http://localhost:3000/api/challenges
        Requires : None
        Success Response : status code 200, All challenges with challenge_id, description, creator_id, points, required_stat, minimum_stat_level, reward_stat, stat_increase
                           eg. [
                              {"challenge_id": 1, "description": "Sleep like a boss. Get 7+ hours of sleep", "creator_id": 1, "points": 10, "required_stat": null, "minimum_stat_level": null, "reward_stat": "courage", "stat_increase": 1},
                              {"challenge_id": 2, "description": "Strike up a conversation with a stranger", "creator_id": 1, "points": 30, "required_stat": "charm", "minimum_stat_level": 2, "reward_stat": "charm", "stat_increase": 2},...
                           ]
        Errors : None

    13. Delete WellnessChallenge by Id (authenticated)
        Method : delete
        Url : http://localhost:3000/api/challenges/:challengeId
              eg. http://localhost:3000/api/challenges/1
        Requires : JWT token in Authorization header (Bearer token)
        Success Response : status code 204
        Errors : 401 if token invalid or missing, 404 if challengeId does not exist, 403 if user is not the creator

    14. Update challenge by Id (authenticated)
        Method : put
        Url : http://localhost:3000/api/challenges/:challengeId
              eg. http://localhost:3000/api/challenges/1
        Requires : JWT token in Authorization header (Bearer token), body with description, points
                   eg. {
                      "description": "Sleep like a boss – Get 8+ hours of sleep",
                      "points": 60
                   }
        Success Response : status code 200, Updated Challenge with challenge_id, description, creator_id, points
                           eg. {
                              "challenge_id": 1,
                              "description": "Sleep like a boss – Get 8+ hours of sleep",
                              "creator_id": 1,
                              "points": 60
                           }
        Errors : 401 if token invalid or missing, 404 if challengeId does not exist, 403 if user is not the creator,
                 400 if description or points not defined

### Users Completion Endpoints
    15. Complete a challenge (authenticated)
        Method : post
        Url : http://localhost:3000/api/challenges/:challengeId
              eg. http://localhost:3000/api/challenges/1
        Requires : JWT token in Authorization header (Bearer token), body with details
                   eg. {
                      "details": "Sleep is your brain's way of saying 'BRB, upgrading.' Don't skip the update!"
                   }
        Success Response : status code 201, complete_id, challenge_id, user_id, details
                           eg. {
                              "complete_id": 16,
                              "challenge_id": 1,
                              "user_id": 1,
                              "details": "Sleep is your brain's way of saying 'BRB, upgrading.' Don't skip the update!"
                           }
        Errors : 401 if token invalid or missing, 404 if challenge not found, 403 if the user does not meet the required stats for the challenge,
                 400 if details is undefined
    16. Get completions for a challenge
         Method : get
         Url : http://localhost:3000/api/challenges/:challengeId
               eg. http://localhost:3000/api/challenges/1
         Requires : None
         Success Response : status code 200, Array of completions with user_id and details
                            eg. [
                               {"user_id": 2, "details": "Slept 8 hours, feeling great!"},
                               {"user_id": 3, "details": "Got 7.5 hours, pretty good"},...
                            ]
         Errors : 404 if challenge does not exist OR no completions for this challenge

### NPC Endpoints
    17. Get all NPCs
         Method : get
         Url : http://localhost:3000/api/npcs
         Requires : None
         Success Response : status code 200, All NPCs with only the npc_id, npc_name, description and related_stat
                            eg. [
                               {"npc_id": 1, "npc_name": "Coach Steel", "description": "A tough fitness mentor who values courage and physical wellness", "related_stat": "courage"},
                               {"npc_id": 2, "npc_name": "Professor Luna", "description": "An academic advisor who appreciates intelligence and curiosity", "related_stat": "intelligence"},...
                            ]
         Errors : 500
    18. Get NPC by ID, show current dialogue stage and if next stage is available (authenticated)
         Method : get
         Url : http://localhost:3000/api/npcs/:npcId
               eg. http://localhost:3000/api/npcs/1
         Requires : JWT token in Authorization header (Bearer token)
         Success Response : status code 200, npc_id, npc_name, current_stage (INT), current_dialogue (TEXT), can_unlock_next (BOOLEAN)
                            eg. {
                               "npc_id": 1,
                               "npc_name": "Coach Steel",
                               "current_stage": 2,
                               "current_dialogue": "You have got some guts now. How about we try advanced training?",
                               "can_unlock_next": true
                            }
         Errors : 401 if token invalid or missing, 404 if npc is not found by Id, 400 if no relationship is formed yet with NPC and User
         Notes : 1. Need to have a relationship already formed with NPC to get current dialogue
                 2. can_unlock_next is true if stats high enough, false if stats not high enough
    19. Interact with NPC and unlock next dialogue stage (authenticated)
         Method : post
         Url : http://localhost:3000/api/npcs/:npcId/interact
               eg. http://localhost:3000/api/npcs/1/interact
         Requires : JWT token in Authorization header (Bearer token)
         Success Response : status code 201/200, npc_id, npc_name, new_stage, dialogue for new stage
                            eg. {
                               "npc_id": 1,
                               "npc_name": "Coach Steel",
                               "new_stage": 3,
                               "dialogue": "You are a warrior now. I will teach you my secret techniques."
                            }
         Errors : 401 if token invalid or missing, 404 if npc is not found by Id, 400 if user is not able to unlock a new stage OR if user and NPC relationship is max(level 3)
         Notes :
         1. If User and NPC do not have a relationship yet, it will make a new relationship. If User and NPC already have relationship, it will update the stage in UserNpcRelationship
         2. If new relationship is made, status code 201, if already have relationship, status code 200

### Leaderboard Endpoints
    20. Get Leaderboard ordered by amount of challenges completed
         Method : get
         Url : http://localhost:3000/api/leaderboards/challenges
         Requires : None
         Success Response : status code 200, Top 10 Users with most challenges completed, with user_id, username, challenges_completed
                            eg. [
                               {"user_id": 4, "username": "fitnessFanatic", "challenges_completed": 6},
                               {"user_id": 2, "username": "wellnessKing", "challenges_completed": 4},
                               {"user_id": 3, "username": "healthyHero", "challenges_completed": 3},...
                            ]
         Errors : 500
    21. Get Leaderboard ordered by total amount of stats
         Method : get
         Url : http://localhost:3000/api/leaderboards/stats
         Requires : None
         Success Response : status code 200, Top 10 Users with highest stats, with user_id, username, total_stats (intelligence + courage + charm)
                            eg. [
                               {"user_id": 4, "username": "fitnessFanatic", "total_stats": 12},
                               {"user_id": 2, "username": "wellnessKing", "total_stats": 9},
                               {"user_id": 3, "username": "healthyHero", "total_stats": 8},...
                            ]
         Errors : 500

# FRONTEND PAGES FETCH METHODS

## index.html
    1.  Function: loadLeaderboard()
        Endpoint: /api/leaderboards/stats
        Method: GET
        Auth: NO
        Description: Gets top 3 in the leaderboard

## register.html
    1.  Function: None
        Endpoint: /api/register
        Method: POST
        Auth: NO
        Description: Creates new user and store token in local storage, redirects to profile.html

## login.html
    1.  Function: None
        Endpoint: /api/login
        Method: POST
        Auth: NO
        Description: Authenticates user, stores token in local storage, redirects to profile, option for Remember me button which stores token for 7 days

## profile.html
    Must pass in token for all functions
    1.  Function: loadUserProfile()
        Endpoint: /api/users/profile
        Method: GET
        Auth: YES
        Description: gets Users Info and Stats

    2.  Function: loadNpcRelationships()
        Endpoint: /api/users/profile/npcs
        Method: GET
        Auth: YES
        Description: gets User's Relationship with all NPCs that have been interacted with at least once, tldr: Has formed Rel

    3.  Function: loadChallengesCompleted()
        Endpoint: /api/users/profile/challenges
        Method: GET
        Auth: YES
        Description: gets amount of User completions

    4.  Function: loadLeaderboardRank()
        Endpoint: /api/leaderboards/stats
        Method: GET
        Auth: YES
        Description: gets User's rank on leaderboard

    5.  Function: setupUpdateForm()
        Endpoint: /api/users
        Method: PUT
        Auth: YES
        Description: Updates Username
    
    6.  Function: setupDeleteForm()
        Endpoint: /api/users
        Method: DELETE
        Auth: YES
        Description: Deletes Users account with confirm button

## challenges.html
    View challenges, can view without token, can only complete/update/delete if token is in local storage
    1.  Function: loadChallenges()
        Endpoint: /api/challenges
        Method: GET
        Auth: NO
        Description: gets all challenges
    
    2.  Function: loadUserStats()
        Endpoint: /api/users/profile
        Method: GET
        Auth: YES
        Description: gets users stats
    
    3.  Function: setupCreateForm()
        Endpoint: /api/challenges
        Method: POST
        Auth: YES
        Description: creates a new challenge for user

    4.  Function: setupCompleteForm()
        Endpoint: /api/challenges/:id
        Method: POST
        Auth: YES
        Description: Completes a challenge for the user and increases Stats
    
    5.  Function: setupUpdateForm()
        Endpoint: /api/challenges/:id
        Method: PUT
        Auth: YES
        Description: Updates a challenge, only the creator of the challenge can their own

    6.  Function: setupDeleteButton()
        Endpoint: /api/challenges/:id
        Method: DELETE
        Auth: YES
        Description: Deletes a challenge, only the creator of the challenge can delete their own

    7.  Function: loadCompletedChallenges()
        Endpoint: /api/users/profile/challenges/completed
        Method: GET
        Auth: YES
        Description: gets all challenges completed by the logged in user with full details, displayed at the bottom of the page

## npcs.html
    1.  Function: loadNpcs()
        Endpoint: /api/npcs
        Method: GET
        Auth: NO
        Description: gets all NPCs
        
    2.  Function: loadNpcsWithRelationships()
        Endpoint: /api/users/profile/npcs
        Method: GET
        Auth: YES
        Description: gets user's relationship levels with all NPCs

    3.  Function: loadUserStats()
        Endpoint: /api/users/profile
        Method: GET
        Auth: YES
        Description: gets users current stats for NPC requirements
    4.  Function: fetchNpcDialogue()
        Endpoint: /api/npcs/:id
        Method: GET
        Auth: YES
        Description: gets npc dialogue for user's current stage

    5.  Function: setUpInteractButton()
        Endpoint: /api/npcs/:id/interact
        Method: POST
        Auth: YES
        Description: Advances User to current NPC next stage if stats high enough

## leaderboard.html
    1.  Function: loadStatsLeaderboard()
        Endpoint: /api/leaderboards/stats
        Method: GET
        Auth: NO
        Description: ranks users by their total amount of stats

    2.  Function: loadChallengesLeaderboard()
        Endpoint: /api/leaderboards/challenges
        Method: GET
        Auth: NO
        Description: ranks users by the amount of challenges they have completed