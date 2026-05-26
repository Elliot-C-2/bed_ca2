// index.js
// Handles homepage functionality - leaderboard teaser

document.addEventListener("DOMContentLoaded", function () {
  loadLeaderboard();
});

function loadLeaderboard() {
  const callback = (responseStatus, responseData) => {

    const container = document.getElementById("leaderboardTeaser");
    container.innerHTML = "";

    if (responseStatus !== 200) {
      container.innerHTML = '<p class="text-muted-custom">Could not load leaderboard.</p>';
      return;
    }

    // Only show top 3
    const top3 = responseData.slice(0, 3);

    if (top3.length === 0) {
      container.innerHTML = '<p class="text-muted-custom">No players yet. Be the first!</p>';
      return;
    }

    top3.forEach(function (user, index) {
      let rankClass = "";
      if (index === 0) rankClass = "rank-1";
      else if (index === 1) rankClass = "rank-2";
      else if (index === 2) rankClass = "rank-3";

      const html =
        '<div class="d-flex align-items-center py-2 border-bottom border-secondary">' +
        '<span class="' + rankClass + ' me-3" style="font-size: 1.3em; width: 25px;">' + (index + 1) + "</span>" +
        '<span class="flex-grow-1">' + user.username + "</span>" +
        '<span class="badge badge-int me-1">INT ' + (user.intelligence || 0) + "</span>" +
        '<span class="badge badge-cou me-1">COU ' + (user.courage || 0) + "</span>" +
        '<span class="badge badge-chr">CHR ' + (user.charm || 0) + "</span>" +
        "</div>";

      container.innerHTML += html;
    });
  };

  fetchMethod(currentUrl + "/api/leaderboards/stats", callback);
}