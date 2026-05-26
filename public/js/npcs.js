document.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("token");

  // Load all NPCs (public - no token needed)
  loadNpcs();

  // If logged in, show stats bar and load user stats
  if (token) {
    document.getElementById("userStatsBar").classList.remove("d-none");
    loadUserStats();
    setupInteractButton();
  } else {
    // Disable interact button for non-logged in users
    document.getElementById("interactBtn").addEventListener("click", function () {
      alert("Please login to interact with NPCs!");
    });
  }
});

// =====================================================
// USER STATS (for requirement checking)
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
    }
  };

  fetchMethod(currentUrl + "/api/users/profile", callback, "GET", null, token);
}

// =====================================================
// LOAD ALL NPCS
// =====================================================
let allNpcsData = []; // Store NPC data for modal use

function loadNpcs() {
  const callback = (responseStatus, responseData) => {
    const container = document.getElementById("npcGrid");
    container.innerHTML = "";

    if (responseStatus !== 200) {
      container.innerHTML = '<p class="text-red">Could not load NPCs.</p>';
      return;
    }

    if (responseData.length === 0) {
      container.innerHTML = '<p class="text-muted-custom">No NPCs available yet.</p>';
      return;
    }

    allNpcsData = responseData;
    const token = localStorage.getItem("token");

    // If logged in, fetch user's NPC relationships
    if (token) {
      loadNpcsWithRelationships(responseData);
    } else {
      // Not logged in - show NPCs without relationship data
      displayNpcGrid(responseData, null);
    }
  };

  fetchMethod(currentUrl + "/api/npcs", callback);
}

function loadNpcsWithRelationships(npcsData) {
  const token = localStorage.getItem("token");
  const callback = (responseStatus, responseData) => {

    let relationships = {};
    if (responseStatus === 200 && Array.isArray(responseData)) {
      // Convert to map: npc_name -> current_stage
      responseData.forEach(function (rel) {
        relationships[rel.npc_name] = rel.current_stage;
      });
    }

    displayNpcGrid(npcsData, relationships);
  };

  fetchMethod(currentUrl + "/api/users/profile/npcs", callback, "GET", null, token);
}

function displayNpcGrid(npcsData, relationships) {
  const container = document.getElementById("npcGrid");
  container.innerHTML = "";

  npcsData.forEach(function (npc) {
    // Get stat color
    let statColor = "var(--cyan)";
    let statClass = "text-cyan";
    if (npc.related_stat === "courage") {
      statColor = "var(--red)";
      statClass = "text-red";
    } else if (npc.related_stat === "charm") {
      statColor = "var(--yellow)";
      statClass = "text-yellow";
    }

    // Get relationship stage (default 1 if no relationship)
    const currentStage = relationships ? (relationships[npc.npc_name] || 1) : 1;

    // Create stage stars
    let stageStars = "";
    for (let i = 1; i <= 3; i++) {
      if (i <= currentStage) {
        stageStars += "★";
      } else {
        stageStars += "☆";
      }
    }

    // Get first letter for avatar
    const initial = npc.npc_name.charAt(0).toUpperCase();

    // The onclick attribute is set with this specific npc.npc_id set at card creation time.
    // When clicked, it calls openNpcModal() with that ID, starting the modal flow.
    const card = `
      <div class="col-md-6 col-lg-4 mb-4">
        <div class="card h-100 npc-card" onclick="openNpcModal(${npc.npc_id})" style="cursor: pointer;">
          <div class="card-body text-center">
            <!-- NPC Avatar -->
            <div class="npc-avatar mx-auto mb-3" style="background-color: ${statColor};">
              ${initial}
            </div>
            
            <!-- NPC Name -->
            <h5 class="card-title">${npc.npc_name}</h5>
            <p class="card-text ${statClass} small mb-2">(${npc.related_stat})</p>
            
            <!-- Stage -->
            <p class="mb-0">
              <span class="text-yellow">${stageStars}</span>
              <span class="text-muted-custom small">(${currentStage}/3)</span>
            </p>
          </div>
        </div>
      </div>
    `;

    container.innerHTML += card;
  });
}


// Store ID in Hidden Input
// This function receives the npcId from the card's onclick handler.
// It stores the ID in a hidden <input id="modalNpcId"> inside the modal,
// so the Interact button handler can later retrieve which NPC to interact with.
function openNpcModal(npcId) {
  const npc = allNpcsData.find(n => n.npc_id === npcId);
  if (!npc) return;

  const token = localStorage.getItem("token");

  // Set basic info - store npcId in hidden input for later retrieval
  document.getElementById("modalNpcId").value = npcId;
  document.getElementById("modalNpcName").textContent = npc.npc_name;
  document.getElementById("modalNpcDescription").textContent = npc.description || "A mysterious character...";

  // Set avatar
  const initial = npc.npc_name.charAt(0).toUpperCase();
  let statColor = "var(--cyan)";
  if (npc.related_stat === "courage") statColor = "var(--red)";
  else if (npc.related_stat === "charm") statColor = "var(--yellow)";

  document.getElementById("modalNpcAvatar").style.backgroundColor = statColor;
  document.getElementById("modalNpcAvatar").textContent = initial;

  // Hide alerts
  document.getElementById("modalWarningCard").classList.add("d-none");
  document.getElementById("modalSuccessCard").classList.add("d-none");

  // Fetch current dialogue and stage
  if (token) {
    fetchNpcDialogue(npcId, npc);
  } else {
    // Not logged in - show stage 1 dialogue
    document.getElementById("modalNpcDialogue").textContent = npc.dialogue_stage_1;
    document.getElementById("modalNpcStage").textContent = "☆☆☆";
    document.getElementById("modalNpcStageText").textContent = "(Login to track progress)";
    document.getElementById("modalNpcRequirement").textContent = "";
    document.getElementById("interactBtn").disabled = true;
  }

  // Show modal
  const modal = new bootstrap.Modal(document.getElementById("npcModal"));
  modal.show();
}

function fetchNpcDialogue(npcId, npc) {
  const token = localStorage.getItem("token");
  const callback = (responseStatus, responseData) => {
    if (responseStatus !== 200) {
      document.getElementById("modalNpcDialogue").textContent = npc.dialogue_stage_1;
      document.getElementById("modalNpcStage").textContent = "★☆☆";
      document.getElementById("modalNpcStageText").textContent = "(1/3)";
      return;
    }

    // Display current dialogue
    const currentDialogue = responseData.current_dialogue || npc.dialogue_stage_1;
    document.getElementById("modalNpcDialogue").textContent = currentDialogue;

    // Display stage
    const currentStage = responseData.current_stage || 1;
    let stageStars = "";
    for (let i = 1; i <= 3; i++) {
      stageStars += (i <= currentStage) ? "★" : "☆";
    }
    document.getElementById("modalNpcStage").textContent = stageStars;
    document.getElementById("modalNpcStageText").textContent = `(${currentStage}/3)`;

    // Display requirement for next stage
    let requirementText = "";
    if (currentStage === 1 && npc.dialogue_stage_2_requirement) {
      requirementText = `Next stage requires: ${npc.related_stat} ${npc.dialogue_stage_2_requirement}`;
    } else if (currentStage === 2 && npc.dialogue_stage_3_requirement) {
      requirementText = `Next stage requires: ${npc.related_stat} ${npc.dialogue_stage_3_requirement}`;
    } else if (currentStage === 3) {
      requirementText = "✨ Max relationship reached!";
    }
    document.getElementById("modalNpcRequirement").textContent = requirementText;

    // Enable/disable interact button
    const interactBtn = document.getElementById("interactBtn");
    if (currentStage >= 3) {
      interactBtn.disabled = true;
      interactBtn.textContent = "Max Stage";
    } else {
      interactBtn.disabled = false;
      interactBtn.textContent = "Interact";
    }
  };

  fetchMethod(currentUrl + "/api/npcs/" + npcId, callback, "GET", null, token);
}

// =====================================================
// INTERACT WITH NPC
// =====================================================
function setupInteractButton() {
  const token = localStorage.getItem("token");
  const interactBtn = document.getElementById("interactBtn");

  interactBtn.addEventListener("click", function () {
    // Retrieve ID from Hidden Input
    // Get the npcId that was stored by openNpcModal() when the modal opened.
    // This ID was originally passed from the card's onclick handler.
    const npcId = document.getElementById("modalNpcId").value;
    if (!npcId) return;

    const warningCard = document.getElementById("modalWarningCard");
    const warningText = document.getElementById("modalWarningText");
    const successCard = document.getElementById("modalSuccessCard");
    const successText = document.getElementById("modalSuccessText");

    // Hide previous alerts
    warningCard.classList.add("d-none");
    successCard.classList.add("d-none");

    const callback = (responseStatus, responseData) => {

      // Token invalid/expired - redirect to login
      if (responseStatus === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        alert("Session expired, please log in again")
        return;
      }

      if (responseStatus === 200 || responseStatus === 201) {
        // Success - show new dialogue
        successCard.classList.remove("d-none");
        successText.textContent = "Relationship progressed! 🎉";

        // Refresh NPC dialogue
        const npc = allNpcsData.find(n => n.npc_id == npcId);
        if (npc) {
          fetchNpcDialogue(npcId, npc, token);
        }

        // Reload NPC grid to update stage stars
        loadNpcs();

        // Update user stats (in case they changed)
        loadUserStats();
      } else {
        // Error - show warning
        warningCard.classList.remove("d-none");
        warningText.textContent = responseData.error + '. ' +responseData.hint|| "Cannot interact with this NPC yet.";
      }
    };

    fetchMethod(currentUrl + "/api/npcs/" + npcId + "/interact", callback, "POST", {}, token);
  });
}