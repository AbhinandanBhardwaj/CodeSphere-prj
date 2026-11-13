/* Validates the server-side session. localStorage is display cache only, not proof of login. */
(async function validateServerSession() {
  try {
    const response = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (!response.ok) throw new Error("Not authenticated");
    const result = await response.json();
    if (!result.success || !result.user) throw new Error("Not authenticated");

    const user = result.user;
    localStorage.setItem("userSession", JSON.stringify({
      authenticated: true,
      username: user.username,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl || ""
    }));

    applyAvatar(user);
  } catch (error) {
    localStorage.removeItem("userSession");
    window.location.replace("login.html");
  }
})();

/* Shows the uploaded profile picture in the top bar and on the profile page. */
function applyAvatar(user) {
  ["topbarAvatar", "profileAvatar"].forEach(function (id) {
    const element = document.getElementById(id);
    if (!element) return;
    if (user.avatarUrl) {
      element.textContent = "";
      element.style.backgroundImage = "url('" + user.avatarUrl + "')";
      element.style.backgroundSize = "cover";
      element.style.backgroundPosition = "center";
    } else {
      element.style.backgroundImage = "";
      element.textContent = (user.username || "D").charAt(0).toUpperCase();
    }
  });

  const topbarName = document.getElementById("topbarUsername");
  const profileName = document.getElementById("profileUsername");
  if (topbarName) topbarName.textContent = user.username;
  if (profileName) profileName.textContent = user.username;
}
