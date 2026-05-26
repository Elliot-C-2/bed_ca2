document.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("token");

  // Load all challenges (public - no token needed)
  loadChallenges();
  loadAllChallengesCompletedByOthers();

  // If logged in, show create button and load user stats
  if (token) {
    document.getElementById("createChallengeBtn").classList.remove("d-none");
    document.getElementById("userStatsBar").classList.remove("d-none");
    loadUserStats();

    // Setup forms
    setupCreateForm();
    setupCompleteForm();
    setupUpdateForm();
    setupDeleteButton();
    loadCompletedChallenges();
  }
});

// =====================================================
// LOAD USER STATS (for requirement checking)
// =====================================================
let currentUserStats = null;

function loadUserStats() {
  const token = localStorage.getItem("token");
  const callback = (responseStatus, responseData) => {
    if (responseStatus === 200) {
      currentUserStats = responseData;
      document.getElementById("userInt").textContent = "INT: " + responseData.intelligence;
      document.getElementById("userCou").textContent = "COU: " + responseData.courage;
      document.getElementById("userChr").textContent = "CHR: " + responseData.charm;
      document.getElementById("userPoints").textContent = "Points: " + responseData.points;
    }
  };

  fetchMethod(currentUrl + "/api/users/profile", callback, "GET", null, token);
}

// =====================================================
// LOAD ALL CHALLENGES
// =====================================================
function loadChallenges() {
  const token = localStorage.getItem("token");
  const callback = (responseStatus, responseData) => {

    const container = document.getElementById("challengesList");
    container.innerHTML = "";

    if (responseStatus !== 200) {
      container.innerHTML = '<p class="text-red">Could not load challenges.</p>';
      return;
    }

    if (responseData.length === 0) {
      container.innerHTML = '<p class="text-muted-custom">No challenges yet. Be the first to create one!</p>';
      return;
    }

    responseData.forEach(function (challenge) {
      // Determine stat colors
      let rewardStatClass = "text-cyan";
      if (challenge.reward_stat === "courage") rewardStatClass = "text-red";
      else if (challenge.reward_stat === "charm") rewardStatClass = "text-yellow";

      let requiredStatClass = "text-cyan";
      if (challenge.required_stat === "courage") requiredStatClass = "text-red";
      else if (challenge.required_stat === "charm") requiredStatClass = "text-yellow";

      // Check if user meets requirements
      let canComplete = true;
      let requirementText = "";
      if (challenge.required_stat && challenge.minimum_stat_level) {
        requirementText = `<p class="mb-1"><small class="${requiredStatClass}">Requires: ${challenge.required_stat} ${challenge.minimum_stat_level}+</small></p>`;
        
        if (currentUserStats) {
          const userStatValue = currentUserStats[challenge.required_stat];
          if (userStatValue < challenge.minimum_stat_level) {
            canComplete = false;
          }
        }
      }
      
      // Each button's onclick attribute is set with this specific challenge.challenge_id
      // When clicked, it calls the respective modal function with that ID, starting the modal flow.
      // Build action buttons (only if logged in)
      let actionButtons = "";
      if (token) {
        // Complete button - passes challenge_id to openCompleteModal
        if (canComplete) {
          actionButtons += `<button class="btn btn-secondary btn-sm me-1" onclick="openCompleteModal(${challenge.challenge_id}, '${challenge.description.replace(/'/g, "\\'")}')">Complete</button>`;
        } else {
          actionButtons += `<button class="btn btn-secondary btn-sm me-1" disabled>🔒 Locked</button>`;
        }

        // Edit/Delete buttons (only for creator)
        // check ownership on the backend when user tries to press, show buttons for all for now
        // Edit button - passes challenge_id to openUpdateModal
        // Delete button - passes challenge_id to openDeleteModal
        actionButtons += `
          <button class="btn btn-outline-primary btn-sm me-1" onclick="openUpdateModal(${challenge.challenge_id}, '${challenge.description.replace(/'/g, "\\'")}', ${challenge.points})">Edit</button>
          <button class="btn btn-primary btn-sm" onclick="openDeleteModal(${challenge.challenge_id}, '${challenge.description.replace(/'/g, "\\'")}')">Delete</button>
        `;
      }

      const card = `
        <div class="col-md-6 col-lg-4 mb-4">
          <div class="card h-100">
            <div class="card-body">
              <p class="card-text">${challenge.description}</p>
              <hr style="border-color: var(--cyan);">
              ${requirementText}
              <p class="mb-1"><small class="text-yellow">Reward: +${challenge.points} points</small></p>
              <p class="mb-2"><small class="${rewardStatClass}">+${challenge.stat_increase} ${challenge.reward_stat}</small></p>
              ${actionButtons}
            </div>
          </div>
        </div>
      `;

      container.innerHTML += card;
    });
  };

  fetchMethod(currentUrl + "/api/challenges", callback);
}

// =====================================================
// CREATE CHALLENGE
// =====================================================
function setupCreateForm() {
  const createForm = document.getElementById("createForm");
  const warningCard = document.getElementById("createWarningCard");
  const warningText = document.getElementById("createWarningText");

  createForm.addEventListener("submit", function (event) {
    event.preventDefault();
    warningCard.classList.add("d-none");

    const description = document.getElementById("challengeDescription").value;
    const points = parseInt(document.getElementById("challengePoints").value);
    const requiredStat = document.getElementById("requiredStat").value || null;
    const minimumStatLevel = requiredStat ? parseInt(document.getElementById("minimumStatLevel").value) : null;
    const rewardStat = document.getElementById("rewardStat").value;
    const statIncrease = parseInt(document.getElementById("statIncrease").value);

    const data = {
      description: description,
      points: points,
      required_stat: requiredStat,
      minimum_stat_level: minimumStatLevel,
      reward_stat: rewardStat,
      stat_increase: statIncrease
    };

    const token = localStorage.getItem("token");

    const callback = (responseStatus, responseData) => {

      // Token invalid/expired - redirect to login
      if (responseStatus === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        alert("Session expired, please log in again")
        return;
      }

      if (responseStatus === 201) {
        createForm.reset();
        bootstrap.Modal.getInstance(document.getElementById("createModal")).hide();
        loadChallenges();
      } else {
        warningCard.classList.remove("d-none");
        warningText.innerText = responseData.error || "Failed to create challenge";
      }
    };

    fetchMethod(currentUrl + "/api/challenges", callback, "POST", data, token);
  });
}

// =====================================================
// COMPLETE CHALLENGE
// =====================================================
// Store ID in Hidden Input
// function receives the challengeId from the card's onclick handler.
// It stores the ID in a hidden <input id="completeChallengeId"> inside the modal,
// so the form submit handler can later retrieve which challenge to complete.
function openCompleteModal(challengeId, description) {
  // Store challengeId in hidden input for later retrieval by form submit
  document.getElementById("completeChallengeId").value = challengeId;
  document.getElementById("completeChallengeName").textContent = description;
  document.getElementById("completeWarningCard").classList.add("d-none");
  document.getElementById("completionDetails").value = "";
  
  const modal = new bootstrap.Modal(document.getElementById("completeModal"));
  modal.show();
}

function setupCompleteForm() {
  const completeForm = document.getElementById("completeForm");
  const warningCard = document.getElementById("completeWarningCard");
  const warningText = document.getElementById("completeWarningText");

  completeForm.addEventListener("submit", function (event) {
    event.preventDefault();
    warningCard.classList.add("d-none");

    // Retrieve ID from Hidden Input
    // Get the challengeId that was stored by openCompleteModal() when the modal opened.
    // This ID was originally passed from the card's onclick handler.
    const challengeId = document.getElementById("completeChallengeId").value;
    const details = document.getElementById("completionDetails").value;

    const data = {
      details: details
    };

    const token = localStorage.getItem("token");

    const callback = (responseStatus, responseData) => {

      // Token invalid/expired - redirect to login
      if (responseStatus === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        alert("Session expired, please log in again")
        return;
      }

      if (responseStatus === 201 || responseStatus === 200) {
        completeForm.reset();
        bootstrap.Modal.getInstance(document.getElementById("completeModal")).hide();
        
        // Reload challenges and user stats
        loadChallenges();
        loadUserStats();
        loadCompletedChallenges();

        // Show success message
        alert("Challenge completed! You earned rewards!");
      } else {
        warningCard.classList.remove("d-none");
        warningText.innerText = responseData.error || "Failed to complete challenge";
      }
    };

    fetchMethod(currentUrl + "/api/challenges/" + challengeId, callback, "POST", data, token);
  });
}

// =====================================================
// UPDATE CHALLENGE
// =====================================================
// Store ID in Hidden Input
// Same pattern as openCompleteModal - stores challengeId in hidden input
// so the update form knows which challenge to modify.
function openUpdateModal(challengeId, description, points) {
  // Store challengeId in hidden input for later retrieval by form submit
  document.getElementById("updateChallengeId").value = challengeId;
  document.getElementById("updateDescription").value = description;
  document.getElementById("updatePoints").value = points;
  document.getElementById("updateWarningCard").classList.add("d-none");
  
  const modal = new bootstrap.Modal(document.getElementById("updateModal"));
  modal.show();
}

function setupUpdateForm() {
  const updateForm = document.getElementById("updateForm");
  const warningCard = document.getElementById("updateWarningCard");
  const warningText = document.getElementById("updateWarningText");

  updateForm.addEventListener("submit", function (event) {
    event.preventDefault();
    warningCard.classList.add("d-none");

    // Retrieve ID from Hidden Input
    // Get the challengeId stored by openUpdateModal() when the modal opened.
    const challengeId = document.getElementById("updateChallengeId").value;
    const description = document.getElementById("updateDescription").value;
    const points = parseInt(document.getElementById("updatePoints").value);

    const data = {
      description: description,
      points: points
    };

    const token = localStorage.getItem("token");

    const callback = (responseStatus, responseData) => {

      // Token invalid/expired - redirect to login
      if (responseStatus === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        alert("Session expired, please log in again")
        return;
      }

      if (responseStatus === 403) {
        warningCard.classList.remove("d-none");
        warningText.innerText = "You can only edit your own challenges";
        return;
      }

      if (responseStatus === 200) {
        updateForm.reset();
        bootstrap.Modal.getInstance(document.getElementById("updateModal")).hide();
        loadChallenges();
      } else {
        warningCard.classList.remove("d-none");
        warningText.innerText = responseData.error || "Failed to update challenge";
      }
    };

    fetchMethod(currentUrl + "/api/challenges/" + challengeId, callback, "PUT", data, token);
  });
}

// =====================================================
// DELETE CHALLENGE
// =====================================================
// Store ID in Hidden Input
// Same pattern as other modals - stores challengeId in hidden input
// so the delete button handler knows which challenge to delete.
function openDeleteModal(challengeId, description) {
  // Store challengeId in hidden input for later retrieval by delete button
  document.getElementById("deleteChallengeId").value = challengeId;
  document.getElementById("deleteChallengeName").textContent = description;
  
  const modal = new bootstrap.Modal(document.getElementById("deleteModal"));
  modal.show();
}

function setupDeleteButton() {
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

  confirmDeleteBtn.addEventListener("click", function () {
    const token = localStorage.getItem("token");
    // Retrieve ID from Hidden Input
    // Get the challengeId stored by openDeleteModal() when the modal opened.
    const challengeId = document.getElementById("deleteChallengeId").value;

    const callback = (responseStatus, responseData) => {

      // Token invalid/expired - redirect to login
      if (responseStatus === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        alert("Session expired, please log in again")
        return;
      }

      if (responseStatus === 403) {
        alert("You can only delete your own challenges");
        bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
        return;
      }

      if (responseStatus === 204) {
        bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
        loadChallenges();
      } else {
        alert(responseData.error || "Failed to delete challenge");
      }
    };

    fetchMethod(currentUrl + "/api/challenges/" + challengeId, callback, "DELETE", null, token);
  });
}

// =====================================================
// LOAD COMPLETED CHALLENGES
// =====================================================
function loadCompletedChallenges() {
  const token = localStorage.getItem("token");
  const callback = (responseStatus, responseData) => {

    const section = document.getElementById("completedSection");
    const container = document.getElementById("completedChallengesList");
    container.innerHTML = "";

    if (responseStatus === 401) {
      localStorage.removeItem("token");
      window.location.href = "login.html";
      alert("Session expired, please log in again");
      return;
    }

    if (responseStatus !== 200 || responseData.length === 0) {
      section.classList.add("d-none");
      return;
    }

    section.classList.remove("d-none");

    responseData.forEach(function (challenge) {
      let rewardStatClass = "text-cyan";
      if (challenge.reward_stat === "courage") rewardStatClass = "text-red";
      else if (challenge.reward_stat === "charm") rewardStatClass = "text-yellow";

      const completedDate = new Date(challenge.completed_at).toLocaleDateString();

      let detailsHtml = "";
      if (challenge.details) {
        detailsHtml = `<p class="mb-1"><small class="text-muted-custom"><em>"${challenge.details}"</em></small></p>`;
      }

      const card = `
        <div class="col-md-6 col-lg-4 mb-4">
          <div class="card h-100">
            <div class="card-body">
              <p class="card-text">${challenge.description}</p>
              <hr style="border-color: var(--cyan);">
              ${detailsHtml}
              <p class="mb-1"><small class="text-yellow">Reward: +${challenge.points} points</small></p>
              <p class="mb-1"><small class="${rewardStatClass}">+${challenge.stat_increase} ${challenge.reward_stat}</small></p>
              <p class="mb-0"><small class="text-muted-custom">Completed: ${completedDate}</small></p>
            </div>
          </div>
        </div>
      `;

      container.innerHTML += card;
    });
  };

  fetchMethod(currentUrl + "/api/users/profile/challenges/completed", callback, "GET", null, token);
}

function loadAllChallengesCompletedByOthers() {
  const callback = (responseStatus, responseData) => {

    const section = document.getElementById("allCompletedSection");
    const container = document.getElementById("allCompletedChallengesList");
    container.innerHTML = "";

    section.classList.remove("d-none");

    responseData.forEach(function (challenge) {
      let rewardStatClass = "text-cyan";
      if (challenge.reward_stat === "courage") rewardStatClass = "text-red";
      else if (challenge.reward_stat === "charm") rewardStatClass = "text-yellow";

      const completedDate = new Date(challenge.completed_at).toLocaleDateString();

      let detailsHtml = "";
      if (challenge.details) {
        detailsHtml = `<p class="mb-1"><small class="text-muted-custom"><em>"${challenge.details}"</em></small></p>`;
      }

      const card = `
        <div class="col-md-6 col-lg-4 mb-4">
          <div class="card h-100">
            <div class="card-body">
              <p class="card-text">${challenge.description}</p>
              <hr style="border-color: var(--cyan);">
              ${detailsHtml}
              <p class="mb-1"><small class="text-yellow">Reward: +${challenge.points} points</small></p>
              <p class="mb-1"><small class="${rewardStatClass}">+${challenge.stat_increase} ${challenge.reward_stat}</small></p>
              <p class="mb-0"><small class="text-muted-custom">Completed: ${completedDate}</small></p>
            </div>
          </div>
        </div>
      `;

      container.innerHTML += card;
    });
  };

  fetchMethod(currentUrl + "/api/challenges/completed" , callback, "GET", null, null)
}