const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

const DEMO_PHONE = "2207007";
const DEMO_PIN = "3769";

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const phone = document
    .getElementById("phone_number")
    .value.trim()
    .replace(/\s/g, "");

  const pin = document.getElementById("pin_number").value.trim();

  loginError.textContent = "";

  if (!phone || !pin) {
    loginError.textContent = "Please enter your phone number and PIN.";
    return;
  }

  if (phone !== DEMO_PHONE || pin !== DEMO_PIN) {
    loginError.textContent = "Incorrect phone number or PIN. Please try again.";
    return;
  }

  sessionStorage.setItem("payooDemoLoggedIn", "true");

  window.location.href = "homepage.html";
});
