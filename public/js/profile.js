document.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("token");

  // Check if user is logged in
  if (!token) {
    window.location.href = "login.html";
    alert("Please Login")
    return;
  }

  // Fetch user profile info
  loadUserProfile();

  // Fetch NPC relationships
  loadNpcRelationships();

  // Fetch challenges completed
  loadChallengesCompleted();

  // Fetch leaderboard rank
  loadLeaderboardRank();

  // Setup update form
  setupUpdateForm();

  // Setup delete button
  setupDeleteButton();
});

// =====================================================
// LOAD USER PROFILE
// =====================================================
function loadUserProfile() {
  const token = localStorage.getItem("token")
  const callbackUserInfo = (responseStatus, responseData) => {

    const userInfo = document.getElementById("userInfo");
    const userStats = document.getElementById("userStats");

    if (responseStatus === 401) {
      // Token invalid/expired - redirect to login
      localStorage.removeItem("token");
      window.location.href = "login.html";
      alert("Session expired, please log in again")
      return;
    }

    if (responseStatus !== 200) {
      userInfo.innerHTML = '<p class="text-red">Could not load profile.</p>';
      userStats.innerHTML = '<p class="text-red">Could not load stats.</p>';
      return;
    }

    // Store username for leaderboard comparison
    window.currentUsername = responseData.username;

    // Display user info
    userInfo.innerHTML = `
      <p><strong class="text-cyan">Username:</strong> ${responseData.username}</p>
      <p><strong class="text-cyan">Email:</strong> ${responseData.email}</p>
      <p><strong class="text-cyan">Points:</strong> <span class="text-yellow">💰 ${responseData.points}</span></p>
      <p><strong class="text-cyan">Member since:</strong> ${new Date(responseData.created_at).toLocaleDateString()}</p>
    `;

    // Display stats
    const totalStats =
      responseData.intelligence + responseData.courage + responseData.charm;
    userStats.innerHTML = `
      <div class="row text-center">
        <div class="col-4">
          <div class="p-3">
            <h2 class="text-cyan mb-0">${responseData.intelligence}</h2>
            <small class="text-muted-custom">Intelligence</small>
          </div>
        </div>
        <div class="col-4">
          <div class="p-3">
            <h2 class="text-red mb-0">${responseData.courage}</h2>
            <small class="text-muted-custom">Courage</small>
          </div>
        </div>
        <div class="col-4">
          <div class="p-3">
            <h2 class="text-yellow mb-0">${responseData.charm}</h2>
            <small class="text-muted-custom">Charm</small>
          </div>
        </div>
      </div>
      <hr style="border-color: var(--cyan);">
      <p class="text-center mb-0">
        <strong class="text-cyan">Total Stats:</strong> 
        <span class="text-yellow">${totalStats}</span>
      </p>
      <p class="text-center mb-0" id="leaderboardRank">
        <small class="text-muted-custom">Loading rank...</small>
      </p>
    `;
  };

  fetchMethod(
    currentUrl + "/api/users/profile",
    callbackUserInfo,
    "GET",
    null,
    token,
  );
}

// =====================================================
// LOAD LEADERBOARD RANK
// =====================================================
function loadLeaderboardRank() {
  const token = localStorage.getItem("token")
  const callback = (responseStatus, responseData) => {

    const rankElement = document.getElementById("leaderboardRank");

    if (responseStatus !== 200 || !window.currentUsername) {
      rankElement.innerHTML =
        '<small class="text-muted-custom">Could not load rank</small>';
      return;
    }

    // Find current user's position
    let rank = -1;
    for (let i = 0; i < responseData.length; i++) {
      if (responseData[i].username === window.currentUsername) {
        rank = i + 1;
        break;
      }
    }

    if (rank === -1) {
      rankElement.innerHTML =
        '<small class="text-muted-custom">Not ranked yet</small>';
    } else if (rank === 1) {
      rankElement.innerHTML =
        '<small class="rank-1">🏆 #1 on Leaderboard!</small>';
    } else if (rank === 2) {
      rankElement.innerHTML =
        '<small class="rank-2">🥈 #2 on Leaderboard</small>';
    } else if (rank === 3) {
      rankElement.innerHTML =
        '<small class="rank-3">🥉 #3 on Leaderboard</small>';
    } else {
      rankElement.innerHTML = `<small class="text-muted-custom">📊 #${rank} on Leaderboard</small>`;
    }
  };

  fetchMethod(
    currentUrl + "/api/leaderboards/stats",
    callback,
    "GET",
    null,
    token,
  );
}

// =====================================================
// LOAD CHALLENGES COMPLETED
// =====================================================
function loadChallengesCompleted() {
  const token = localStorage.getItem("token")
  const callback = (responseStatus, responseData) => {

    const container = document.getElementById("challengesCompleted");

    if (responseStatus !== 200) {
      container.innerHTML =
        '<p class="text-muted-custom">Could not load challenges.</p>';
      return;
    }

    const count = responseData.count || 0;

    if (count === 0) {
      container.innerHTML = `
        <p class="text-muted-custom mb-2">You haven't completed any challenges yet.</p>
        <a href="challenges.html" class="btn btn-outline-primary btn-sm">Browse Challenges</a>
      `;
    } else {
      container.innerHTML = `
        <h3 class="text-cyan mb-1">${count}</h3>
        <p class="text-muted-custom mb-2">challenge${count === 1 ? "" : "s"} completed</p>
        <a href="challenges.html" class="btn btn-outline-primary btn-sm">View Challenges</a>
      `;
    }
  };

  fetchMethod(
    currentUrl + "/api/users/profile/challenges",
    callback,
    "GET",
    null,
    token,
  );
}

// =====================================================
// LOAD NPC RELATIONSHIPS
// =====================================================
function loadNpcRelationships() {
  const token = localStorage.getItem("token")
  const callbackNpcRelationships = (responseStatus, responseData) => {

    const npcRelationships = document.getElementById("npcRelationships");

    if (responseStatus !== 200) {
      npcRelationships.innerHTML =
        '<p class="text-muted-custom">Could not load NPC relationships.</p>';
      return;
    }

    if (responseData.length === 0) {
      npcRelationships.innerHTML = `
        <p class="text-muted-custom mb-2">No NPC relationships yet.</p>
        <a href="npcs.html" class="btn btn-outline-primary btn-sm">Meet the NPCs</a>
      `;
      return;
    }

    let html = "";

    responseData.forEach(function (npc) {
      // Determine stat color
      let statClass = "text-cyan";
      if (npc.related_stat === "courage") statClass = "text-red";
      else if (npc.related_stat === "charm") statClass = "text-yellow";

      // Create stage indicators
      let stageIndicators = "";
      for (let i = 1; i <= 3; i++) {
        if (i <= npc.current_stage) {
          stageIndicators += '<span class="badge badge-int me-1">★</span>';
        } else {
          stageIndicators += '<span class="badge bg-secondary me-1">☆</span>';
        }
      }

      html += `
        <div class="d-flex align-items-center py-2 border-bottom border-secondary">
          <div class="flex-grow-1">
            <strong>${npc.npc_name}</strong>
            <small class="${statClass}"> (${npc.related_stat})</small>
            <br>
            <small class="text-muted-custom">Stage: ${npc.current_stage} / 3</small>
          </div>
          <div>
            ${stageIndicators}
          </div>
        </div>
      `;
    });

    html += `
      <div class="mt-3">
        <a href="npcs.html" class="btn btn-outline-primary btn-sm">Talk to NPCs</a>
      </div>
    `;

    npcRelationships.innerHTML = html;
  };

  fetchMethod(
    currentUrl + "/api/users/profile/npcs",
    callbackNpcRelationships,
    "GET",
    null,
    token,
  );
}

// =====================================================
// UPDATE USERNAME
// =====================================================
function setupUpdateForm() {
  
  const updateForm = document.getElementById("updateForm");
  const updateWarningCard = document.getElementById("updateWarningCard");
  const updateWarningText = document.getElementById("updateWarningText");
  const updateSuccessCard = document.getElementById("updateSuccessCard");

  updateForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Hide previous alerts
    updateWarningCard.classList.add("d-none");
    updateSuccessCard.classList.add("d-none");

    const newUsername = document.getElementById("newUsername").value;

    const data = {
      username: newUsername,
    };
    const token = localStorage.getItem("token")

    if (!token) {
      window.location.href = "login.html";
      alert("Seesion expired, please log in again")
      return;
    }

    const callback = (responseStatus, responseData) => {

      // if token expired, redirect to login
      if (responseStatus == 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        alert("Session expired, please log in again")
        return;
      }

      if (responseStatus === 200) {
        updateSuccessCard.classList.remove("d-none");
        updateForm.reset();

        // Reload user profile to show new username
        setTimeout(function () {
          loadUserProfile();
          loadLeaderboardRank();
          bootstrap.Modal.getInstance(
            document.getElementById("updateModal"),
          ).hide();
          updateSuccessCard.classList.add("d-none");
        }, 1500);
      } else {
        updateWarningCard.classList.remove("d-none");
        updateWarningText.innerText = responseData.error;
      }
    };

    fetchMethod(currentUrl + "/api/users", callback, "PUT", data, token);
  });
}

// =====================================================
// DELETE ACCOUNT
// =====================================================
function setupDeleteButton() {
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

  confirmDeleteBtn.addEventListener("click", function () {
    const token = localStorage.getItem("token");
    
    if (!token) {
      window.location.href = "login.html";
      alert("Session expired, please log in again")
      return;
    }

    const callback = (responseStatus, responseData) => {

      // if token expired, redirect to login
      if (responseStatus == 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        alert("Session expired, please log in again")
        return;
      }
      if (responseStatus === 204) {
        // Account deleted, clear token and redirect
        localStorage.removeItem("token");
        window.location.href = "index.html";
      } else {
        alert(responseData.error);
      }
    };

    fetchMethod(currentUrl + "/api/users", callback, "DELETE", null, token);
  });
}