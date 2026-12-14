# CodeSphere

CodeSphere is a unified competitive-programming dashboard for **LeetCode**, **GeeksforGeeks**, and **Codeforces**. It combines an Express authentication & platform-aggregation API with a React 18 single-page application.

---

## Architecture Overview

- **Frontend (`frontend/`):** React 18, Vite 6, React Router v6, Axios, and Lucide icons.
- **Backend (`Backend/`):** Node.js, Express, `express-session`, `bcryptjs`, `jsonwebtoken`, and Axios.
- **Authentication:** Session-cookie authentication (`codesphere.sid`) backed by `bcryptjs` password hashing and local JSON storage (`Backend/data/users.json`), plus an optional short-lived JWT flow (`/api/auth/token`).
- **Platform Integrations:** Live public stats fetched from LeetCode GraphQL, GeeksforGeeks stats API, and the official Codeforces API through `/api/platforms/*`.
- **Browser-Local Demo State:** Connected platform handles, solved problem checkboxes, monthly goals, logged coding days, and revision bookmarks are stored in `localStorage`.

---

## Project Structure

```text
CodeSphere-prj/
├── Backend/
│   ├── routes/
│   │   ├── authRoutes.js          # Signup, login, session check, logout, optional JWT
│   │   └── platformRoutes.js      # /api/platforms/{codeforces,gfg,leetcode} endpoints
│   ├── services/
│   │   ├── codeforcesService.js   # Codeforces user.info & user.status API calls
│   │   ├── gfgService.js          # GeeksforGeeks stats API client
│   │   ├── leetcodeService.js     # LeetCode GraphQL client
│   │   └── userStore.js           # Atomic JSON-file user persistence
│   ├── data/                      # Local users.json created at runtime (gitignored)
│   ├── .env.example               # Sample environment variables
│   ├── package.json               # Backend dependencies & start/dev scripts
│   └── server.js                  # Express app, session middleware, API & static serving
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppLayout.jsx      # Sidebar, top breadcrumb bar, footer, <Outlet />
│   │   │   └── ProtectedRoute.jsx # Redirects unauthenticated users to /login
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Global user session state & login/signup/logout actions
│   │   ├── data/
│   │   │   └── problems.js        # Shared curated DSA problem list & localStorage keys
│   │   ├── pages/
│   │   │   ├── Analytics.jsx      # Combined solved stats, difficulty & topic categories
│   │   │   ├── AuthPages.jsx      # LoginPage, SignupPage, and shared AuthShell layout
│   │   │   ├── Bookmarks.jsx      # Saved revision problems & notes (localStorage)
│   │   │   ├── Dashboard.jsx      # Overview metrics & parallel platform stats sync
│   │   │   ├── Platforms.jsx      # Connect & verify LeetCode, GFG, Codeforces handles
│   │   │   ├── Problems.jsx       # Curated problem tracker with search & filters
│   │   │   ├── Profile.jsx        # Session account details & saved platform handles
│   │   │   └── Progress.jsx       # Platform comparison, monthly goal, 28-day streak
│   │   ├── services/
│   │   │   └── api.js             # Configured Axios instance & error helper
│   │   ├── utils/
│   │   │   ├── analytics.js       # Combined difficulty, category merging & study insights
│   │   │   └── platforms.js       # Shared platform config, handle loader, JSON helpers
│   │   ├── App.jsx                # Route definitions (public vs. protected)
│   │   ├── main.jsx               # React entry point (BrowserRouter + AuthProvider)
│   │   └── styles.css             # Global theme, layout, and component styles
│   ├── index.html                 # HTML root mounting #root and loading /src/main.jsx
│   ├── package.json               # Frontend dependencies & Vite scripts
│   └── vite.config.js             # Dev server port (5173) and /api -> :5000 proxy
├── LICENSE
└── README.md
```

---

## File-by-File Code Guide (Main Lines & Purpose)

Use this section to quickly understand and explain what each file does and which lines drive its core behavior.

### Backend (`Backend/`)

| File | Purpose | Main Line(s) / Core Mechanism |
|---|---|---|
| `Backend/server.js` | Main Express server entry point. Configures CORS, JSON parsing, session cookies, API routes, and optional production React serving. | `dotenv.config();` loads secrets first; `app.use(session({ name: 'codesphere.sid', ... }))` enables cookie sessions; `app.use('/api/auth', authRoutes)` & `app.use('/api/platforms', platformRoutes)` mount APIs; `if (hasReactBuild) app.use(express.static(reactBuildPath))` serves `frontend/dist`. |
| `Backend/routes/authRoutes.js` | Handles user registration, login, session verification, logout, and optional JWT tokens. | `/signup` validates input and hashes passwords with `await bcrypt.hash(password, 12)`; `/login` verifies via `bcrypt.compare(...)` and calls `req.session.regenerate(...)` to store `req.session.user`; `/me` is protected by `requireSession`; `/logout` calls `req.session.destroy(...)` and `res.clearCookie('codesphere.sid')`. |
| `Backend/routes/platformRoutes.js` | Exposes REST endpoints that validate handles and map service errors to HTTP status codes (`400`, `404`, `429`, `502`, `504`). | `router.get('/codeforces/:handle', ...)`, `router.get('/gfg/:username', ...)`, and `router.get('/leetcode/:username', ...)` return totals plus `byDifficulty` / `topTags` metadata for analytics. |
| `Backend/services/userStore.js` | File-based user repository storing accounts in `Backend/data/users.json`. | `writeUsers(users)` writes to a `.tmp` file (`mode: 0o600`) and atomically swaps it with `fs.renameSync(temporaryFile, databaseFile)` to prevent partial/corrupted writes. |
| `Backend/services/leetcodeService.js` | Fetches public LeetCode solved counts by difficulty (`All`, `Easy`, `Medium`, `Hard`) and best-effort topic tag counts. | `axios.post(LEETCODE_GRAPHQL_URL, ...)` sends `userProblemsSolved`, while `getLeetCodeTopicCounts` fetches `tagProblemCounts` (`fundamental`, `intermediate`, `advanced`) into `topTags`. |
| `Backend/services/gfgService.js` | Fetches public GeeksforGeeks statistics, difficulty breakdowns, and normalized topic counts. | `axios.get(\`${GFG_API_BASE}/${encodeURIComponent(cleanUsername)}/stats\`)` queries `https://gfg-stats.tashif.codes` and `normalizeGfgTopicTags` builds `topTags` from `topicAnalysis`. |
| `Backend/services/codeforcesService.js` | Fetches Codeforces profile rating/rank and unique accepted problem counts by difficulty and tag. | `getCodeforcesUser` calls `user.info`; `getCodeforcesSolvedSummary` calls `user.status`, deduplicates `verdict === "OK"` via a `Map`, buckets ratings (`<=1100` Easy, `<=1700` Medium, `>1700` Hard), and aggregates `topTags`. |
| `Backend/package.json` | Defines backend dependencies (`express`, `express-session`, `bcryptjs`, `jsonwebtoken`, `axios`, `cors`, `dotenv`) and npm scripts. | `"start": "node server.js"` and `"dev": "nodemon server.js"`. |
| `Backend/.env.example` | Template listing required/optional environment variables. | `PORT`, `NODE_ENV`, `SESSION_SECRET`, `JWT_SECRET`. |

### Frontend Core & Configuration (`frontend/`)

| File | Purpose | Main Line(s) / Core Mechanism |
|---|---|---|
| `frontend/index.html` | Single HTML shell served by Vite / Express in production. | `<div id="root"></div>` and `<script type="module" src="/src/main.jsx"></script>` bootstrap the React app. |
| `frontend/vite.config.js` | Configures Vite dev server and API proxy so frontend calls to `/api` reach Express without CORS issues. | `proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } }`. |
| `frontend/package.json` | Lists React, React Router, Axios, Lucide icons, and Vite build tooling. | `"dev": "vite"`, `"build": "vite build"`, `"preview": "vite preview"`. |
| `frontend/src/main.jsx` | Application bootstrap file. | `ReactDOM.createRoot(document.getElementById('root')).render(...)` wraps `<App />` inside `<BrowserRouter>` and `<AuthProvider>`. |
| `frontend/src/App.jsx` | Central route table separating public pages from authenticated workspace pages. | `<Route element={<ProtectedRoute />}>` wraps `<Route element={<AppLayout />}>`, ensuring `/dashboard`, `/analytics`, `/platforms`, `/problems`, `/progress`, `/bookmarks`, and `/profile` all require login and share the sidebar shell. |
| `frontend/src/data/problems.js` | Shared curated DSA problem catalog and `localStorage` key constants. | Exports `CURATED_PROBLEMS`, `SOLVED_PROBLEMS_KEY`, and `BOOKMARKS_STORAGE_KEY` for `Problems.jsx`, `Bookmarks.jsx`, and `analytics.js`. |
| `frontend/src/services/api.js` | Shared HTTP client for all backend requests. | `axios.create({ baseURL: import.meta.env.VITE_API_URL || '', withCredentials: true })` ensures the `codesphere.sid` session cookie is sent automatically; `getApiError` extracts readable server error messages. |
| `frontend/src/utils/analytics.js` | Pure analytics aggregation and recommendation helpers. | `normalizeTopicName` unifies tag names across platforms; `buildCombinedAnalytics` computes combined totals, difficulty breakdowns, and merged categories; `buildStudyInsights` generates actionable tips. |
| `frontend/src/utils/platforms.js` | Single source of truth for platform metadata, localStorage handle loading, and solved-count parsing. | `PLATFORMS` defines keys/colors/API paths; `loadPlatformHandles()` reads all 3 handles from `localStorage`; `extractSolvedCount(platformKey, data)` normalizes differing backend fields (`totalSolved`, `totalProblemsSolved`, `problemsSolved`). |
| `frontend/src/context/AuthContext.jsx` | Provides authentication state (`user`, `loading`) and actions (`login`, `signup`, `logout`, `refreshUser`) app-wide. | `useEffect(() => { api.get('/api/auth/me')... }, [])` restores the session on refresh; `useAuth()` exposes the context value to any component. |
| `frontend/src/components/ProtectedRoute.jsx` | Route guard component for authenticated pages. | `return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;` redirects guests to `/login` while remembering where they came from. |
| `frontend/src/components/AppLayout.jsx` | Persistent dashboard frame (sidebar, topbar breadcrumb, footer). | `useLocation()` matches `NAV_LINKS` for the header breadcrumb, and `<Outlet />` renders whichever child page route is active. |
| `frontend/src/styles.css` | Dark-theme design system, responsive grids, cards, forms, and animations used across all pages. | Defines CSS custom properties in `:root` and layout classes (`.app-shell`, `.sidebar`, `.auth-screen`, `.stats-grid`, `.problem-table`, `.comparison-grid`). |

### Frontend Pages (`frontend/src/pages/`)

| File | Purpose | Main Line(s) / Core Mechanism |
|---|---|---|
| `Analytics.jsx` | Combined analytics dashboard merging all 3 platforms, difficulty levels, topic categories, and local practice data. | `PlatformDonut` renders an SVG ring chart; `buildCombinedAnalytics` merges difficulty & normalized topic tags; `buildStudyInsights` surfaces next-step recommendations. |
| `AuthPages.jsx` | Renders both `LoginPage` and `SignupPage` inside a shared `AuthShell` split layout. | `LoginPage` calls `await login(identifier, password)` and navigates to `location.state?.from?.pathname \|\| '/dashboard'`; `SignupPage` calls `await signup(...)` and redirects to `/login`. |
| `Dashboard.jsx` | Main overview page showing total solved problems, linked platform count, and per-platform snapshot cards. | `refreshStats()` runs `await Promise.all(PLATFORMS.map(...))` to fetch all connected platforms concurrently and sums counts using `extractSolvedCount`. |
| `Platforms.jsx` | Lets users enter, verify, and save their LeetCode, GFG, and Codeforces usernames. | `verifyAndConnect(platform)` calls `api.get(platform.apiPath + encodeURIComponent(value))` first and only writes `localStorage.setItem(platform.storageKey, value)` if the backend verifies the profile. |
| `Problems.jsx` | Interactive curated DSA problem tracker with search, difficulty/platform/status filters, and a progress bar. | `filteredProblems` uses `useMemo(...)` to filter `CURATED_PROBLEMS`; `toggleSolved(id)` updates React state and persists solved IDs in `localStorage` (`codeSphereSolvedProblems`). |
| `Progress.jsx` | Compares platform totals side-by-side, tracks a monthly goal, and logs daily coding streaks on a 28-day grid. | `refreshPlatformStats()` loads live platform totals; `computeStreak(activeDays)` walks backward day-by-day using `formatDateKey()`; `buildLast28Days()` generates the 4-week calendar. |
| `Bookmarks.jsx` | Personal revision list for saving problem URLs, difficulty tags, topics, and notes. | `handleAddBookmark` prepends new entries with a generated ID and timestamp to `cs-bookmarks-v1`; `visibleItems` filters by search text and difficulty via `useMemo`. |
| `Profile.jsx` | Displays the signed-in user's session info (`username`, `email`) and locally stored platform handles. | Reads `user` from `useAuth()` and `handles` from `loadPlatformHandles()`. |

---

## How the App Works End-to-End

1. **Startup & Session Check:** `main.jsx` mounts `AuthProvider`, which calls `GET /api/auth/me`. Express checks the `codesphere.sid` cookie and returns `{ user }` if logged in, or `401` if not.
2. **Sign Up & Sign In:** `SignupPage` posts to `POST /api/auth/signup` (`authRoutes.js` hashes the password with `bcrypt` and saves to `Backend/data/users.json`). `LoginPage` posts to `POST /api/auth/login`, which creates an Express session cookie and updates `user` in `AuthContext`.
3. **Protected Navigation:** `ProtectedRoute` allows access to `AppLayout` and its child routes only when `user` is truthy; otherwise it redirects to `/login`.
4. **Platform Stats Sync:** On `Platforms.jsx`, verifying a handle calls `GET /api/platforms/<platform>/<handle>`, which queries the external platform service (`leetcodeService.js`, `gfgService.js`, or `codeforcesService.js`) and saves the handle in `localStorage`. `Dashboard.jsx` and `Progress.jsx` read those saved handles and sync live counts in parallel.

---

## Run Locally (Two Terminals)

### 1. Backend

```powershell
cd Backend
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

### 2. React Frontend

Open a second terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Vite runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`. Axios sends the Express session cookie using `withCredentials: true`.

---

## Production Build

From the project root:

```powershell
cd frontend
npm run build
cd ..\Backend
npm start
```

The build is written to `frontend/dist`. The Express server detects `frontend/dist/index.html` and serves the React single-page application, including client-side routes.

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/signup` | Register an account |
| `POST` | `/api/auth/login` | Create a browser session |
| `GET` | `/api/auth/me` | Return the current session user |
| `POST` | `/api/auth/logout` | Destroy the browser session |
| `POST` | `/api/auth/token` | Issue optional short-lived JWT |
| `GET` | `/api/auth/jwt/me` | Verify optional Bearer token |
| `GET` | `/api/platforms/leetcode/:username` | Fetch LeetCode public stats |
| `GET` | `/api/platforms/gfg/:username` | Fetch GeeksforGeeks public stats |
| `GET` | `/api/platforms/codeforces/:handle` | Fetch Codeforces public stats |
| `GET` | `/api/status` | Backend health check |

---

## `localStorage` Keys Used by the Frontend

| Key | Used In | What It Stores |
|---|---|---|
| `codeSphereLeetCodeUsername` | `utils/platforms.js` | Saved LeetCode username |
| `codeSphereGfgUsername` | `utils/platforms.js` | Saved GeeksforGeeks username |
| `codeSphereCodeforcesHandle` | `utils/platforms.js` | Saved Codeforces handle |
| `codeSphereSolvedProblems` | `pages/Problems.jsx` | Array of solved problem IDs |
| `cs-goal-v1` | `pages/Progress.jsx` | Monthly target object (`{ target, label }`) |
| `cs-goal-done-v1` | `pages/Progress.jsx` | Manual goal progress count |
| `cs-active-days-v1` | `pages/Progress.jsx` | Array of logged `YYYY-MM-DD` coding days |
| `cs-bookmarks-v1` | `pages/Bookmarks.jsx` | Array of saved revision bookmarks |

---

## Environment Variables

Create `Backend/.env` for local development (based on `Backend/.env.example`):

```env
PORT=5000
NODE_ENV=development
SESSION_SECRET=replace-with-a-long-random-secret
JWT_SECRET=use-a-different-long-random-secret
```

Never commit `.env`, local user data (`Backend/data/`), or production credentials. The current backend uses JSON-file account storage (`Backend/services/userStore.js`) and Express's default in-memory session store, which are intended for local/demo usage.
