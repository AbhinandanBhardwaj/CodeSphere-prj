/* CodeSphere authentication UI. Credentials are verified by the Express backend. */
const API_BASE = "/api/auth";

const loginSection = document.getElementById("loginSection");
const signupSection = document.getElementById("signupSection");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");
const signupUsername = document.getElementById("signupUsername");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const signupError = document.getElementById("signupError");
const signupSuccess = document.getElementById("signupSuccess");

function showMessage(element, message, success = false) {
  if (!element) return;
  element.textContent = message;
  element.classList.add("show");
  element.classList.toggle("success", success);
}

function clearMessage(element) {
  if (!element) return;
  element.textContent = "";
  element.classList.remove("show", "success");
}

function setSection(section) {
  if (loginSection) loginSection.style.display = section === "login" ? "block" : "none";
  if (signupSection) signupSection.style.display = section === "signup" ? "block" : "none";
  clearMessage(loginError);
  clearMessage(signupError);
  clearMessage(signupSuccess);
}

function attachPasswordToggle(inputId, buttonId) {
  const input = document.getElementById(inputId);
  const button = document.getElementById(buttonId);
  if (!input || !button) return;
  button.addEventListener("click", () => {
    const reveal = input.type === "password";
    input.type = reveal ? "text" : "password";
    button.textContent = reveal ? "Hide" : "Show";
  });
}

attachPasswordToggle("loginPassword", "loginPasswordToggle");
attachPasswordToggle("signupPassword", "signupPasswordToggle");

document.getElementById("showSignup")?.addEventListener("click", () => setSection("signup"));
document.getElementById("showLogin")?.addEventListener("click", () => setSection("login"));

// Keep the checklist aligned with the backend's password policy.
signupPassword?.addEventListener("input", () => {
  const value = signupPassword.value;
  const checks = {
    reqLength: value.length >= 8,
    reqLetter: /[A-Za-z]/.test(value),
    reqNumber: /[0-9]/.test(value),
    reqSpecial: /[^A-Za-z0-9]/.test(value)
  };
  Object.entries(checks).forEach(([id, valid]) => {
    document.getElementById(id)?.classList.toggle("valid", valid);
  });
});

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(loginError);
    const identifier = loginUsername?.value.trim() || "";
    const password = loginPassword?.value || "";
    if (!identifier || !password) {
      showMessage(loginError, "Enter your username/email and password.");
      return;
    }
    const button = loginForm.querySelector('button[type="submit"]');
    const originalText = button?.textContent || "Sign In";
    if (button) { button.disabled = true; button.textContent = "Signing in..."; }
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ identifier, password })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.message || `Login failed (HTTP ${response.status}).`);
      localStorage.setItem("userSession", JSON.stringify({
        authenticated: true,
        username: result.user.username,
        email: result.user.email
      }));
      localStorage.setItem("codesphereCurrentUser", JSON.stringify({
        username: result.user.username,
        email: result.user.email
      }));
      window.location.assign("dashboard.html");
    } catch (error) {
      showMessage(loginError, error.message || "Could not connect to CodeSphere. Open the site through http://localhost:5000 and keep the backend running.");
    } finally {
      if (button) { button.disabled = false; button.textContent = originalText; }
    }
  });
}

if (signupForm) {
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(signupError);
    clearMessage(signupSuccess);
    const username = signupUsername?.value.trim() || "";
    const email = signupEmail?.value.trim().toLowerCase() || "";
    const password = signupPassword?.value || "";

    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
      showMessage(signupError, "Username must be 3–30 characters and use letters, numbers, _, . or -.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage(signupError, "Enter a valid email address.");
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      showMessage(signupError, "Use at least 8 characters with uppercase, lowercase, a number and a special character.");
      return;
    }

    const button = signupForm.querySelector('button[type="submit"]');
    const originalText = button?.textContent || "Create Account";
    if (button) { button.disabled = true; button.textContent = "Creating account..."; }
    try {
      const response = await fetch(`${API_BASE}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username, email, password })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.message || `Signup failed (HTTP ${response.status}).`);
      showMessage(signupSuccess, "Account created successfully. Sign in with your new username/email and password.", true);
      signupForm.reset();
      setTimeout(() => {
        setSection("login");
        if (loginUsername) loginUsername.value = username;
        loginPassword?.focus();
      }, 700);
    } catch (error) {
      showMessage(signupError, error.message || "Could not connect to CodeSphere. Keep the backend running and try again.");
    } finally {
      if (button) { button.disabled = false; button.textContent = originalText; }
    }
  });
}
