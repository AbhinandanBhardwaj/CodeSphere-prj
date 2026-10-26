/* Validates the server-side session. localStorage is display cache only, not proof of login. */
(async function validateServerSession() {
  try {
    const response = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (!response.ok) throw new Error("Not authenticated");
    const result = await response.json();
    if (!result.success || !result.user) throw new Error("Not authenticated");
    localStorage.setItem("userSession", JSON.stringify({ authenticated: true, username: result.user.username, email: result.user.email }));
  } catch (error) {
    localStorage.removeItem("userSession");
    window.location.replace("login.html");
  }
})();
