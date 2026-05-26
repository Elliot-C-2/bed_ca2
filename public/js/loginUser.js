// loginUser.js
// Handles login form submission

document.addEventListener("DOMContentLoaded", function () {
  // if user already has token, no need to go to register page
  if (localStorage.getItem("token")) {
    window.location.href = "index.html";
  }
  const loginForm = document.getElementById("loginForm");
  const warningCard = document.getElementById("warningCard");
  const warningText = document.getElementById("warningText");

  const callback = (responseStatus, responseData) => {
    if (responseStatus == 200) {
      if (responseData.token) {
        // Store the token and userId in local storage
        localStorage.setItem("token", responseData.token);
        // Redirect to profile page
        window.location.href = "profile.html";
      }
    } else {
      warningCard.classList.remove("d-none");
      warningText.innerText = responseData.error;
    }
  };

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Hide any previous warning
    warningCard.classList.add("d-none");

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const rememberMe = document.getElementById("rememberMe").checked;

    const data = {
      username: username,
      password: password,
      rememberMe: rememberMe,
    };

    // Perform login request
    fetchMethod(currentUrl + "/api/login", callback, "POST", data);

    // Reset the form fields
    loginForm.reset();
  });
});