// =====================================================
// CodeSphere - Dashboard Controller
// Synchronized with localStorage (userSession, codesphereCurrentUser,
// solvedQuestions, solvedProblems, platform handles)
// =====================================================

(function checkAuth() {
    try {
        const session = JSON.parse(localStorage.getItem("userSession")) ||
                        JSON.parse(localStorage.getItem("codesphereCurrentUser"));

        if (!session) {
            window.location.href = "login.html";
        }
    } catch (error) {
        console.error("Authentication error:", error);
        window.location.href = "login.html";
    }
})();

document.addEventListener("DOMContentLoaded", function () {
    renderDashboard();
});

function getSession() {
    try {
        return JSON.parse(localStorage.getItem("userSession")) ||
               JSON.parse(localStorage.getItem("codesphereCurrentUser")) ||
               null;
    } catch (error) {
        return null;
    }
}

function getSolvedProblems() {
    let list = [];
    try {
        const q = JSON.parse(localStorage.getItem("solvedQuestions"));
        if (Array.isArray(q)) list = list.concat(q);
    } catch (e) { /* ignore */ }

    try {
        const p = JSON.parse(localStorage.getItem("solvedProblems"));
        if (Array.isArray(p)) {
            p.forEach(item => {
                if (!list.some(existing => (existing.id || existing.title) === (item.id || item.title))) {
                    list.push(item);
                }
            });
        }
    } catch (e) { /* ignore */ }

    return list;
}

function getPlatformHandles() {
    return {
        leetcode: localStorage.getItem("codeSphereLeetCodeUsername") || null,
        codeforces: localStorage.getItem("codeSphereCodeforcesHandle") || localStorage.getItem("codeSphereCodeforcesUsername") || null,
        gfg: localStorage.getItem("codeSphereGfgUsername") || null
    };
}

function getDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getSolvedDates() {
    const solved = getSolvedProblems();
    const dates = {};

    solved.forEach(function (problem) {
        const date = problem.date || problem.solvedDate;
        if (date) {
            dates[date] = (dates[date] || 0) + 1;
        }
    });

    return dates;
}

function calculateCurrentStreak() {
    const dateMap = getSolvedDates();
    const dateKeys = Object.keys(dateMap).sort().reverse();

    if (dateKeys.length === 0) {
        return 0;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayString = getDateString(today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = getDateString(yesterday);

    if (dateKeys[0] !== todayString && dateKeys[0] !== yesterdayString) {
        return 0;
    }

    let streak = 0;
    let cursor = dateKeys[0] === todayString ? today : yesterday;

    while (true) {
        const current = getDateString(cursor);
        if (!dateMap[current]) {
            break;
        }

        streak++;
        cursor = new Date(cursor);
        cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
}

function renderDashboard() {
    const session = getSession();
    const solved = getSolvedProblems();
    const handles = getPlatformHandles();

    const rawUsername = session?.username || session?.email || "Developer";
    let displayGreeting = rawUsername;
    if (displayGreeting.includes("@")) {
        displayGreeting = displayGreeting.split("@")[0];
    }
    const initial = rawUsername.charAt(0).toUpperCase();

    // Set greeting and usernames
    const sidebarUsername = document.getElementById("sidebarUsername");
    const topbarUsername = document.getElementById("topbarUsername");
    const welcomeUser = document.getElementById("welcomeUsername");
    const topbarAvatar = document.querySelector(".topbar-avatar, #topbarAvatar");

    if (sidebarUsername) sidebarUsername.textContent = displayGreeting;
    if (topbarUsername) topbarUsername.textContent = rawUsername;
    if (welcomeUser) welcomeUser.textContent = displayGreeting;
    if (topbarAvatar) topbarAvatar.textContent = initial;

    // Aggregate counts
    const total = solved.length;
    const streak = calculateCurrentStreak();

    const totalSolvedEl = document.getElementById("totalSolved");
    const currentStreakEl = document.getElementById("currentStreak");
    const rankEl = document.getElementById("userRank");

    if (totalSolvedEl) totalSolvedEl.textContent = total;
    if (currentStreakEl) currentStreakEl.textContent = streak;

    // Calculate user rank from registered users
    let rankText = "#1";
    try {
        const users = JSON.parse(localStorage.getItem("codeSphereUsers")) || [];
        if (users.length > 0) {
            const sorted = [...users].sort((a, b) => Number(b.solvedCount || 0) - Number(a.solvedCount || 0));
            const idx = sorted.findIndex(u => (u.username || "").toLowerCase() === username.toLowerCase());
            if (idx >= 0) rankText = `#${idx + 1}`;
        }
    } catch (e) { /* ignore */ }
    if (rankEl) rankEl.textContent = rankText;

    // Difficulty Breakdown
    const difficulty = { Easy: 0, Medium: 0, Hard: 0 };
    solved.forEach(function (problem) {
        const diff = problem.difficulty || "Easy";
        if (Object.prototype.hasOwnProperty.call(difficulty, diff)) {
            difficulty[diff]++;
        } else {
            difficulty.Easy++;
        }
    });

    const easyEl = document.getElementById("easySolved");
    const mediumEl = document.getElementById("mediumSolved");
    const hardEl = document.getElementById("hardSolved");

    if (easyEl) easyEl.textContent = difficulty.Easy;
    if (mediumEl) mediumEl.textContent = difficulty.Medium;
    if (hardEl) hardEl.textContent = difficulty.Hard;

    // Progress Ring (Daily / General Goal of 50 or 100 questions)
    const goal = 50;
    const percentage = Math.min(100, Math.round((total / goal) * 100));
    const progressEl = document.getElementById("progressPercent");
    if (progressEl) progressEl.textContent = `${percentage}%`;

    const progressRing = document.querySelector(".progress-circle");
    if (progressRing) {
        progressRing.style.background = `radial-gradient(circle, var(--color-surface, #111318) 58%, transparent 59%), conic-gradient(var(--color-primary, #007BA7) 0% ${percentage}%, var(--color-surface-elevated, #181B22) ${percentage}% 100%)`;
    }

    // Connected Platforms Stat & Pills
    let connectedCount = 0;
    if (handles.leetcode) connectedCount++;
    if (handles.codeforces) connectedCount++;
    if (handles.gfg) connectedCount++;

    const connectedCountEl = document.getElementById("connectedPlatformCount");
    if (connectedCountEl) connectedCountEl.textContent = connectedCount;

    // Platform status pills
    updatePlatformStatusPill("leetcodeStatusPill", handles.leetcode);
    updatePlatformStatusPill("codeforcesStatusPill", handles.codeforces);
    updatePlatformStatusPill("gfgStatusPill", handles.gfg);

    // Platform Handles display
    setElementText("leetcodeHandleDisplay", handles.leetcode ? `@${handles.leetcode}` : "Not connected");
    setElementText("codeforcesHandleDisplay", handles.codeforces ? `@${handles.codeforces}` : "Not connected");
    setElementText("gfgHandleDisplay", handles.gfg ? `@${handles.gfg}` : "Not connected");

    // Render Mini Activity Heatmap
    renderMiniHeatmap();

    // Render Weekly Summary
    renderWeeklySummary();

    // Render Recent Solved Activity
    renderRecentActivity(solved);
}

function updatePlatformStatusPill(elementId, handle) {
    const el = document.getElementById(elementId);
    if (!el) return;

    if (handle) {
        el.textContent = "CONNECTED";
        el.className = "platform-status-pill status-connected";
    } else {
        el.textContent = "DISCONNECTED";
        el.className = "platform-status-pill status-disconnected";
    }
}

function setElementText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function renderMiniHeatmap() {
    const container = document.getElementById("dashboardHeatmap");
    if (!container) return;

    container.innerHTML = "";
    const dateMap = getSolvedDates();

    // Render the past 35 days (5 weeks)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const cells = [];
    for (let i = 34; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = getDateString(d);
        const count = dateMap[dateStr] || 0;

        let levelClass = "heat-0";
        if (count >= 4) levelClass = "heat-4";
        else if (count === 3) levelClass = "heat-3";
        else if (count === 2) levelClass = "heat-2";
        else if (count === 1) levelClass = "heat-1";

        const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
        const cell = document.createElement("div");
        cell.className = `heat-cell ${levelClass}`;
        cell.title = `${dateStr} (${dayName}): ${count} problem(s) solved`;
        cells.push(cell);
    }

    cells.forEach(c => container.appendChild(c));
}

function renderWeeklySummary() {
    const container = document.getElementById("weeklySummaryBars");
    if (!container) return;

    container.innerHTML = "";
    const dateMap = getSolvedDates();
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Last 7 days
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = getDateString(d);
        const dayName = days[d.getDay()];
        const count = dateMap[dateStr] || 0;
        const barHeight = Math.min(100, count * 25 + 6);

        const col = document.createElement("div");
        col.className = "weekly-col";
        col.innerHTML = `
            <div class="weekly-bar-track">
                <div class="weekly-bar-fill ${count > 0 ? "has-activity" : ""}" style="height: ${barHeight}%;"></div>
            </div>
            <span class="weekly-day">${dayName}</span>
        `;
        container.appendChild(col);
    }
}

function renderRecentActivity(solvedList) {
    const container = document.getElementById("dashboardRecentActivity");
    if (!container) return;

    if (!solvedList || solvedList.length === 0) {
        container.innerHTML = `
            <div class="activity-item">
                <div class="activity-dot">✓</div>
                <div>
                    <strong>Start solving problems</strong>
                    <span>Go to the Problems tab to record your solved questions.</span>
                </div>
            </div>
            <div class="activity-item">
                <div class="activity-dot" style="color: var(--color-accent); border-color: rgba(255,45,149,0.3);">+</div>
                <div>
                    <strong>Connect your platforms</strong>
                    <span>Link LeetCode, Codeforces, and GeeksforGeeks to unify your stats.</span>
                </div>
            </div>
        `;
        return;
    }

    const recent = [...solvedList].reverse().slice(0, 4);
    container.innerHTML = "";

    recent.forEach((item, idx) => {
        const diffColor = item.difficulty === "Hard"
            ? "var(--color-accent, #FF2D95)"
            : item.difficulty === "Medium"
                ? "var(--color-primary, #007BA7)"
                : "var(--color-success, #35D07F)";

        const itemEl = document.createElement("div");
        itemEl.className = "activity-item";
        itemEl.innerHTML = `
            <div class="activity-dot" style="color: ${diffColor}; border-color: ${diffColor}40;">
                ✓
            </div>
            <div style="flex: 1; min-width: 0;">
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                    <strong style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${item.title || `Problem #${item.id || idx + 1}`}
                    </strong>
                    <span class="activity-diff-badge" style="color: ${diffColor}; font-size: 0.65rem; font-weight: 700;">
                        ${item.difficulty || "Easy"}
                    </span>
                </div>
                <span>${item.date ? `Solved on ${item.date}` : "Recently solved"}</span>
            </div>
        `;
        container.appendChild(itemEl);
    });
}
