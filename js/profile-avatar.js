/* Profile picture upload (uses multer on the backend: POST /api/users/me/avatar) */
document.addEventListener("DOMContentLoaded", function () {
  const fileInput = document.getElementById("avatarInput");
  const uploadBtn = document.getElementById("avatarUploadBtn");
  const removeBtn = document.getElementById("avatarRemoveBtn");
  const message = document.getElementById("avatarMessage");

  if (!fileInput || !uploadBtn) return;

  function show(text, isError) {
    message.textContent = text;
    message.style.color = isError ? "#ff4d6d" : "#4ade80";
  }

  uploadBtn.addEventListener("click", function () {
    fileInput.click();
  });

  fileInput.addEventListener("change", async function () {
    const file = fileInput.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      show("Only JPG, PNG or WEBP images are allowed.", true);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      show("Image must be 2 MB or smaller.", true);
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file); // field name must match multer's .single("avatar")

    try {
      uploadBtn.disabled = true;
      show("Uploading...", false);
      const response = await fetch("/api/users/me/avatar", {
        method: "POST",
        credentials: "same-origin",
        body: formData // do NOT set Content-Type; the browser sets it
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Upload failed.");
      applyAvatar(result.user);
      show("Profile picture updated.", false);
    } catch (error) {
      show(error.message, true);
    } finally {
      uploadBtn.disabled = false;
      fileInput.value = "";
    }
  });

  removeBtn?.addEventListener("click", async function () {
    try {
      const response = await fetch("/api/users/me/avatar", { method: "DELETE", credentials: "same-origin" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not remove picture.");
      applyAvatar(result.user);
      show("Profile picture removed.", false);
    } catch (error) {
      show(error.message, true);
    }
  });
});
