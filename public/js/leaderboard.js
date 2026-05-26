document.addEventListener("DOMContentLoaded", function () {
  // Load both leaderboards (public - no token needed)
  loadStatsLeaderboard();
  loadChallengesLeaderboard();
});

// =====================================================
// LOAD STATS LEADERBOARD
// =====================================================
function loadStatsLeaderboard() {
  const callback = (responseStatus, responseData) => {

    const tbody = document.getElementById("statsLeaderboard");
    tbody.innerHTML = "";

    if (responseStatus !== 200) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-red">Could not load leaderboard.</td></tr>';
      return;
    }

    if (responseData.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-muted-custom">No players yet. Be the first!</td></tr>';
      return;
    }

    responseData.forEach(function (user, index) {
      const rank = index + 1;
      let rankClass = "";
      let rankDisplay = rank;

      if (rank === 1) {
        rankClass = "rank-1";
        rankDisplay = "🥇";
      } else if (rank === 2) {
        rankClass = "rank-2";
        rankDisplay = "🥈";
      } else if (rank === 3) {
        rankClass = "rank-3";
        rankDisplay = "🥉";
      }

      // Handle both old format (total_stats only) and new format (individual stats)
      const intelligence = user.intelligence || 0;
      const courage = user.courage || 0;
      const charm = user.charm || 0;
      const totalStats = user.total_stats || (intelligence + courage + charm);

      const row = `
        <tr>
          <td class="${rankClass}">${rankDisplay}</td>
          <td>${user.username}</td>
          <td class="text-cyan">${intelligence}</td>
          <td class="text-red">${courage}</td>
          <td class="text-yellow">${charm}</td>
          <td><strong>${totalStats}</strong></td>
        </tr>
      `;

      tbody.innerHTML += row;
    });
  };

  fetchMethod(currentUrl + "/api/leaderboards/stats", callback);
}

// =====================================================
// LOAD CHALLENGES LEADERBOARD
// =====================================================
function loadChallengesLeaderboard() {
  const callback = (responseStatus, responseData) => {

    const tbody = document.getElementById("challengesLeaderboard");
    tbody.innerHTML = "";

    if (responseStatus !== 200) {
      tbody.innerHTML = '<tr><td colspan="3" class="text-red">Could not load leaderboard.</td></tr>';
      return;
    }

    if (responseData.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="text-muted-custom">No completions yet. Be the first!</td></tr>';
      return;
    }

    responseData.forEach(function (user, index) {
      const rank = index + 1;
      let rankClass = "";
      let rankDisplay = rank;

      if (rank === 1) {
        rankClass = "rank-1";
        rankDisplay = "🥇";
      } else if (rank === 2) {
        rankClass = "rank-2";
        rankDisplay = "🥈";
      } else if (rank === 3) {
        rankClass = "rank-3";
        rankDisplay = "🥉";
      }

      // Handle different possible field names
      const completedCount = user.challenges_completed || 0;

      const row = `
        <tr>
          <td class="${rankClass}">${rankDisplay}</td>
          <td>${user.username}</td>
          <td><strong class="text-cyan">${completedCount}</strong></td>
        </tr>
      `;

      tbody.innerHTML += row;
    });
  };

  fetchMethod(currentUrl + "/api/leaderboards/challenges", callback);
}