// userNavbarToggle.js
// Handles showing/hiding navbar items based on login status

document.addEventListener("DOMContentLoaded", function () {
  updateNavbar();
});

function updateNavbar() {
  const token = localStorage.getItem("token");

  const loginLink = document.getElementById("loginLink");
  const registerLink = document.getElementById("registerLink");
  const profileLink = document.getElementById("profileLink");
  const logoutLink = document.getElementById("logoutLink");

  // Check if elements exist (some pages might not have all navbar items)
  if (!loginLink || !registerLink || !profileLink || !logoutLink) {
    return;
  }

  if (token) {
    // User is logged in - show profile/logout, hide login/register
    loginLink.classList.add("d-none");
    registerLink.classList.add("d-none");
    profileLink.classList.remove("d-none");
    logoutLink.classList.remove("d-none");
  } else {
    // User is logged out - show login/register, hide profile/logout
    loginLink.classList.remove("d-none");
    registerLink.classList.remove("d-none");
    profileLink.classList.add("d-none");
    logoutLink.classList.add("d-none");
  }
}

function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}