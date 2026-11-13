// =====================================================
// CodeSphere - LeetCode public profile integration
// =====================================================

const LEETCODE_STORAGE_KEY = "codeSphereLeetCodeUsername";
const BACKEND_URL = "http://localhost:5000";
const LEETCODE_API_URL = `${BACKEND_URL}/api/platforms/leetcode/`;

const usernameInput = document.getElementById("leetcodeUsername");
const connectButton = document.getElementById("connectLeetcodeButton");
const messageElement = document.getElementById("leetcodeMessage");
const profileCard = document.getElementById("leetcodeProfileCard");
const connectedUsername = document.getElementById("connectedUsername");
const disconnectButton = document.getElementById("disconnectLeetcodeButton");
const profileLink = document.getElementById("leetcodeProfileLink");

const statElements = {
    total: document.getElementById("leetcodeTotalSolved"),
    easy: document.getElementById("leetcodeEasySolved"),
    medium: document.getElementById("leetcodeMediumSolved"),
    hard: document.getElementById("leetcodeHardSolved")
};

document.addEventListener("DOMContentLoaded", () => {
    setupEvents();
    loadSavedUsername();
    updateDashboardUsername();
});

function setupEvents() {
    connectButton?.addEventListener("click", connectLeetCode);
    usernameInput?.addEventListener("keydown", event => {
        if (event.key === "Enter") connectLeetCode();
    });
    disconnectButton?.addEventListener("click", disconnectLeetCode);
}

async function fetchLeetCodeStats(username) {
    let response;
    try {
        response = await fetch(`${LEETCODE_API_URL}${encodeURIComponent(username)}`);
    } catch {
        throw new Error("Could not reach the CodeSphere backend. Make sure it is running on port 5000.");
    }

    let data;
    try {
        data = await response.json();
    } catch {
        throw new Error("The backend returned an invalid response. Restart the CodeSphere backend.");
    }

    if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to fetch LeetCode profile statistics.");
    }

    return data;
}

async function connectLeetCode() {
    const username = usernameInput?.value.trim();

    if (!username) {
        showMessage("Please enter your LeetCode username.", "error");
        usernameInput?.focus();
        return;
    }

    if (/[\s/]/.test(username)) {
        showMessage("Please enter only your LeetCode username.", "error");
        return;
    }

    setLoading(true);
    showMessage("Fetching live LeetCode statistics...", "loading");

    try {
        const data = await fetchLeetCodeStats(username);
        localStorage.setItem(LEETCODE_STORAGE_KEY, data.username || username);
        displayLeetCodeProfile(data);
        showMessage("LeetCode profile connected successfully.", "success");
    } catch (error) {
        console.error("LeetCode connection error:", error);
        showMessage(error.message || "Could not connect to this LeetCode profile.", "error");
        if (!profileCard || profileCard.classList.contains("hidden")) return;
    } finally {
        setLoading(false);
    }
}

function displayLeetCodeProfile(data) {
    const username = data.username || usernameInput?.value.trim() || "";

    if (connectedUsername) connectedUsername.textContent = username || "-";
    if (statElements.total) statElements.total.textContent = formatCount(data.totalSolved);
    if (statElements.easy) statElements.easy.textContent = formatCount(data.easy);
    if (statElements.medium) statElements.medium.textContent = formatCount(data.medium);
    if (statElements.hard) statElements.hard.textContent = formatCount(data.hard);

    if (profileLink) {
        profileLink.href = data.profileUrl || `https://leetcode.com/u/${encodeURIComponent(username)}/`;
    }

    const statusElement = document.getElementById("profileStatus");
    if (statusElement) statusElement.textContent = "Live public profile statistics";
    profileCard?.classList.remove("hidden");
}

function formatCount(value) {
    const count = Number(value);
    return Number.isFinite(count) && count >= 0 ? count.toLocaleString() : "—";
}

async function loadSavedUsername() {
    const savedUsername = localStorage.getItem(LEETCODE_STORAGE_KEY);
    if (!savedUsername) return;

    if (usernameInput) usernameInput.value = savedUsername;
    setLoading(true);
    showMessage("Refreshing saved LeetCode profile...", "loading");

    try {
        const data = await fetchLeetCodeStats(savedUsername);
        displayLeetCodeProfile(data);
        showMessage("LeetCode profile refreshed.", "success");
    } catch (error) {
        console.warn("Could not refresh saved LeetCode profile:", error.message);
        showMessage(error.message || "Could not refresh saved profile.", "error");
        if (connectedUsername) connectedUsername.textContent = savedUsername;
        if (profileLink) profileLink.href = `https://leetcode.com/u/${encodeURIComponent(savedUsername)}/`;
        profileCard?.classList.remove("hidden");
    } finally {
        setLoading(false);
    }
}

function disconnectLeetCode() {
    localStorage.removeItem(LEETCODE_STORAGE_KEY);
    if (usernameInput) usernameInput.value = "";
    if (connectedUsername) connectedUsername.textContent = "-";
    Object.values(statElements).forEach(element => {
        if (element) element.textContent = "0";
    });
    if (profileLink) profileLink.href = "#";
    profileCard?.classList.add("hidden");
    showMessage("LeetCode profile disconnected.", "success");
}

function setLoading(loading) {
    if (!connectButton) return;
    connectButton.disabled = loading;
    connectButton.textContent = loading ? "Connecting..." : "Connect";
}

function showMessage(message, type) {
    if (!messageElement) return;
    messageElement.textContent = message;
    messageElement.className = `leetcode-message ${type}`;
}

function updateDashboardUsername() {
    const usernameElement = document.getElementById("leetcodeDashboardUsername");
    if (!usernameElement) return;

    try {
        const session = JSON.parse(localStorage.getItem("userSession")) || JSON.parse(localStorage.getItem("codesphereCurrentUser"));
        usernameElement.textContent = session?.username || "Developer";
    } catch {
        usernameElement.textContent = "Developer";
    }
}
