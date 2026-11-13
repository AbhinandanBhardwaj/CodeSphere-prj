/* =====================================================
   CodeSphere - Shared Sidebar Navigation
   Unified navigation for Dashboard, Problems,
   Coding Platforms (LC, CF, GFG) and Profile.
   Features:
     - Jet Black, Cerulean Blue, Neon Rose palette
     - Collapsible desktop sidebar (in-flow sticky flex)
     - Responsive mobile drawer with backdrop overlay
     - Group collapse/expand for Platforms & Profile
     - Session sync (userSession & codesphereCurrentUser)
   ===================================================== */

(function () {
    const platformPages = ["leetcode.html", "codeforces.html", "gfg.html"];

    function getPageInfo() {
        const pathSegments = window.location.pathname.split("/");
        const current = (pathSegments.pop() || "dashboard.html").toLowerCase();
        const hash = (window.location.hash || "").toLowerCase();

        return {
            current,
            hash,
            isProfile: current === "profile.html",
            activePlatform: platformPages.includes(current)
                ? current.replace(".html", "")
                : null
        };
    }

    function getSession() {
        try {
            const session = JSON.parse(localStorage.getItem("userSession"));
            if (session && (session.username || session.email)) return session;
        } catch (e) { /* ignore */ }

        try {
            const legacyUser = JSON.parse(localStorage.getItem("codesphereCurrentUser"));
            if (legacyUser && (legacyUser.username || legacyUser.email)) return legacyUser;
        } catch (e) { /* ignore */ }

        return null;
    }

    function isCollapsed() {
        if (window.innerWidth <= 900) return false;
        return localStorage.getItem("codeSphereSidebarCollapsed") === "true";
    }

    function setCollapsed(state) {
        localStorage.setItem("codeSphereSidebarCollapsed", state ? "true" : "false");
        const sidebar = document.querySelector(".sidebar");
        if (sidebar) sidebar.classList.toggle("collapsed", state);
    }

    function renderSidebar() {
        const sidebar = document.querySelector(".sidebar");
        if (!sidebar) return;

        const { current, hash, isProfile, activePlatform } = getPageInfo();
        const session = getSession();
        const rawUsername = session?.username || session?.email || "Developer";
        let displayUsername = rawUsername;
        if (displayUsername.includes("@")) {
            displayUsername = displayUsername.split("@")[0];
        }
        const initial = rawUsername.charAt(0).toUpperCase();

        const profileOverviewActive = isProfile && !["#progress", "#contributions", "#solved"].includes(hash);
        const profileProgressActive = isProfile && hash === "#progress";
        const profileContributionsActive = isProfile && (hash === "#contributions" || hash === "#solved");

        const collapsed = isCollapsed();
        if (collapsed) {
            sidebar.classList.add("collapsed");
        } else {
            sidebar.classList.remove("collapsed");
        }

        sidebar.innerHTML = `
            <div class="cs-sidebar-inner">

                <!-- BRAND HEADER -->
                <div class="cs-brand-wrapper">
                    <a class="cs-brand" href="dashboard.html" aria-label="CodeSphere Dashboard" title="CodeSphere Dashboard">
                        <span class="cs-brand-icon">
                            <span class="cs-brand-glyph">&lt;/&gt;</span>
                            <span class="cs-brand-pulse"></span>
                        </span>
                        <span class="cs-brand-copy">
                            <strong>CodeSphere</strong>
                            <small>DEV DASHBOARD</small>
                        </span>
                    </a>
                    <button type="button" class="cs-collapse-toggle" id="sidebarCollapseBtn" title="Toggle Sidebar (Ctrl+B)" aria-label="Toggle Sidebar">
                        <svg class="cs-toggle-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>
                </div>

                <!-- NAV MENU -->
                <nav class="cs-sidebar-nav" aria-label="Main navigation">

                    <div class="cs-nav-section-title">MAIN</div>

                    <a href="dashboard.html"
                       class="cs-nav-link ${current === "dashboard.html" ? "active" : ""}"
                       title="Dashboard">
                        <span class="cs-nav-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
                                <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
                                <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
                                <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
                            </svg>
                        </span>
                        <span class="cs-nav-text">Dashboard</span>
                    </a>

                    <a href="problems.html"
                       class="cs-nav-link ${current === "problems.html" ? "active" : ""}"
                       title="Problems">
                        <span class="cs-nav-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                                <line x1="9" y1="7" x2="15" y2="7"></line>
                                <line x1="9" y1="11" x2="15" y2="11"></line>
                            </svg>
                        </span>
                        <span class="cs-nav-text">Problems</span>
                        <span class="cs-nav-badge-pill">Practice</span>
                    </a>

                    <!-- CODING PLATFORMS GROUP -->
                    <div class="cs-nav-section-title" style="margin-top: 18px;">PLATFORMS</div>

                    <div class="cs-nav-group open">
                        <button type="button"
                                class="cs-nav-group-toggle"
                                aria-expanded="true"
                                title="Coding Platforms">
                            <span class="cs-nav-icon">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <path d="M8 12h8"></path>
                                    <path d="M12 8v8"></path>
                                </svg>
                            </span>
                            <span class="cs-nav-text">Coding Platforms</span>
                            <span class="cs-chevron">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                    <polyline points="6 9 12 15 18 9"></polyline>
                                </svg>
                            </span>
                        </button>

                        <div class="cs-nav-submenu">
                            <a href="leetcode.html"
                               class="cs-nav-sub-link ${activePlatform === "leetcode" ? "active" : ""}"
                               title="LeetCode Integration">
                                <span class="cs-platform-badge leetcode">LC</span>
                                <span class="cs-sub-text">LeetCode</span>
                                <span class="cs-badge-dot leetcode-dot"></span>
                            </a>

                            <a href="codeforces.html"
                               class="cs-nav-sub-link ${activePlatform === "codeforces" ? "active" : ""}"
                               title="Codeforces Integration">
                                <span class="cs-platform-badge codeforces">CF</span>
                                <span class="cs-sub-text">Codeforces</span>
                                <span class="cs-badge-dot codeforces-dot"></span>
                            </a>

                            <a href="gfg.html"
                               class="cs-nav-sub-link ${activePlatform === "gfg" ? "active" : ""}"
                               title="GeeksforGeeks Integration">
                                <span class="cs-platform-badge gfg">GFG</span>
                                <span class="cs-sub-text">GeeksforGeeks</span>
                                <span class="cs-badge-dot gfg-dot"></span>
                            </a>
                        </div>
                    </div>

                    <!-- PROFILE GROUP -->
                    <div class="cs-nav-section-title" style="margin-top: 18px;">USER</div>

                    <div class="cs-nav-group ${isProfile ? "open" : ""}">
                        <button type="button"
                                class="cs-nav-group-toggle"
                                aria-expanded="${isProfile}"
                                title="User Profile">
                            <span class="cs-nav-icon">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="12" cy="7" r="4"></circle>
                                </svg>
                            </span>
                            <span class="cs-nav-text">Profile</span>
                            <span class="cs-chevron">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                    <polyline points="6 9 12 15 18 9"></polyline>
                                </svg>
                            </span>
                        </button>

                        <div class="cs-nav-submenu">
                            <a href="profile.html"
                               class="cs-nav-sub-link ${profileOverviewActive ? "active" : ""}"
                               title="Profile Overview">
                                <span class="cs-sub-bullet">●</span>
                                <span class="cs-sub-text">Overview</span>
                            </a>

                            <a href="profile.html#progress"
                               class="cs-nav-sub-link ${profileProgressActive ? "active" : ""}"
                               title="Progress Metrics">
                                <span class="cs-sub-bullet">●</span>
                                <span class="cs-sub-text">Progress</span>
                            </a>

                            <a href="profile.html#contributions"
                               class="cs-nav-sub-link ${profileContributionsActive ? "active" : ""}"
                               title="Contributions Calendar">
                                <span class="cs-sub-bullet">●</span>
                                <span class="cs-sub-text">Contributions</span>
                            </a>
                        </div>
                    </div>

                </nav>

                <!-- SIDEBAR BOTTOM -->
                <div class="cs-sidebar-bottom">

                    <a href="javascript:void(0)"
                       class="cs-nav-link cs-settings-link"
                       title="Platform Settings">
                        <span class="cs-nav-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="3"></circle>
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                            </svg>
                        </span>
                        <span class="cs-nav-text">Settings</span>
                    </a>

                    <button type="button" class="cs-logout-button" id="logoutButton" title="Sign out of CodeSphere">
                        <span class="cs-nav-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                <polyline points="16 17 21 12 16 7"></polyline>
                                <line x1="21" y1="12" x2="9" y2="12"></line>
                            </svg>
                        </span>
                        <span class="cs-nav-text">Logout</span>
                    </button>

                    <div class="cs-user-mini" title="${rawUsername}">
                        <span class="cs-user-avatar">${initial}</span>
                        <div class="cs-user-copy">
                            <strong id="sidebarUsername">${displayUsername}</strong>
                            <span class="cs-online-status">
                                <span class="cs-status-dot"></span>
                                <span>ONLINE</span>
                            </span>
                        </div>
                    </div>

                </div>

            </div>
        `;

        setupBackdrop();
        bindSidebarInteractions();
        bindLogout();
        bindSettings();
        bindCollapseToggle();
        bindMobileMenu();
    }

    function setupBackdrop() {
        let backdrop = document.querySelector(".cs-sidebar-backdrop");
        if (!backdrop) {
            backdrop = document.createElement("div");
            backdrop.className = "cs-sidebar-backdrop";
            document.body.appendChild(backdrop);
            backdrop.addEventListener("click", function () {
                const sidebar = document.querySelector(".sidebar");
                if (sidebar) sidebar.classList.remove("mobile-open");
                backdrop.classList.remove("active");
            });
        }
    }

    function bindCollapseToggle() {
        const btn = document.getElementById("sidebarCollapseBtn");
        if (btn) {
            btn.addEventListener("click", function () {
                const sidebar = document.querySelector(".sidebar");
                const willCollapse = !sidebar.classList.contains("collapsed");
                setCollapsed(willCollapse);
            });
        }

        // Clicking brand logo icon also expands the sidebar if collapsed
        const brand = document.querySelector(".cs-brand");
        if (brand) {
            brand.addEventListener("click", function (e) {
                const sidebar = document.querySelector(".sidebar");
                if (sidebar && sidebar.classList.contains("collapsed")) {
                    e.preventDefault();
                    setCollapsed(false);
                }
            });
        }

        // Keyboard shortcut: Ctrl + B or Cmd + B
        window.addEventListener("keydown", function (e) {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
                const target = e.target;
                if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
                e.preventDefault();
                const sidebar = document.querySelector(".sidebar");
                if (sidebar) {
                    const willCollapse = !sidebar.classList.contains("collapsed");
                    setCollapsed(willCollapse);
                }
            }
        });
    }

    function bindMobileMenu() {
        document.querySelectorAll(".mobile-menu, #mobileMenuToggle, .topbar-mobile-btn").forEach(function (btn) {
            btn.addEventListener("click", function (e) {
                e.preventDefault();
                const sidebar = document.querySelector(".sidebar");
                const backdrop = document.querySelector(".cs-sidebar-backdrop");
                if (sidebar) {
                    const isOpen = sidebar.classList.toggle("mobile-open");
                    if (backdrop) backdrop.classList.toggle("active", isOpen);
                }
            });
        });
    }

    function bindSidebarInteractions() {
        document.querySelectorAll(".cs-nav-group-toggle").forEach(function (button) {
            button.addEventListener("click", function () {
                const group = button.closest(".cs-nav-group");
                const shouldOpen = !group.classList.contains("open");

                group.classList.toggle("open", shouldOpen);
                button.setAttribute("aria-expanded", String(shouldOpen));
            });
        });
    }

    function bindLogout() {
        const logoutButton = document.getElementById("logoutButton");
        if (!logoutButton) return;

        logoutButton.addEventListener("click", async function () {
            logoutButton.disabled = true;
            try {
                await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
            } catch (error) {
                console.warn("Server logout request failed:", error.message);
            } finally {
                localStorage.removeItem("userSession");
                localStorage.removeItem("codesphereCurrentUser");
                window.location.href = "login.html";
            }
        });
    }

    function bindSettings() {
        const settings = document.querySelector(".cs-settings-link");
        if (!settings) return;

        settings.addEventListener("click", function (event) {
            event.preventDefault();
            showToast("Settings panel will sync with backend preferences in the next release.", "info");
        });
    }

    function showToast(message, type = "info") {
        let toast = document.getElementById("csGlobalToast");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "csGlobalToast";
            toast.className = "cs-toast";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.className = `cs-toast cs-toast-${type} active`;

        setTimeout(function () {
            toast.classList.remove("active");
        }, 3200);
    }

    function init() {
        renderSidebar();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
