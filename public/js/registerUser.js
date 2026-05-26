// registerUser.js
// Handles registration form submission

document.addEventListener("DOMContentLoaded", function () {
  // if user already has token, no need to go to register page
  if (localStorage.getItem("token")) {
    window.location.href = "index.html";
  }
  const registerForm = document.getElementById("registerForm");
  const warningCard = document.getElementById("warningCard");
  const warningText = document.getElementById("warningText");
  const successCard = document.getElementById("successCard");

  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Hide any previous alerts
    warningCard.classList.add("d-none");
    if (successCard) successCard.classList.add("d-none");

    // Check passwords match
    if (password === confirmPassword) {
      const data = {
        username: username,
        email: email,
        password: password,
      };

      const callback = (responseStatus, responseData) => {

        if (responseStatus == 200 || responseStatus == 201) {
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

      // Perform registration request
      fetchMethod(currentUrl + "/api/register", callback, "POST", data);

      // Reset the form fields
      registerForm.reset();
    } else {
      // Passwords do not match
      warningCard.classList.remove("d-none");
      warningText.innerText = "Passwords do not match";
    }
  });
});