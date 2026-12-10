# CodeSphere

CodeSphere is a unified competitive-programming dashboard for LeetCode, GeeksforGeeks and Codeforces.

## Current architecture

- **Frontend:** React 18, Vite, React Router, Axios
- **Backend:** Node.js, Express, Axios
- **Authentication:** bcrypt password hashing, Express sessions, optional JWT API flow
- **Platform services:** existing LeetCode, GFG and Codeforces integrations are preserved in `Backend/services/` and exposed through the existing `/api/platforms` routes.

## Project structure

```text
CodeSphere/
├── Backend/
│   ├── routes/
│   ├── services/
│   ├── data/                 # local demo user data; ignored by Git
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Run locally (two terminals)

### 1. Backend

```powershell
cd Backend
npm install
npm run dev
```

Backend: `http://localhost:5000`

### 2. React frontend

Open a second terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Vite: `http://localhost:5173`

The Vite development server proxies `/api` requests to `http://localhost:5000`. Axios sends the Express session cookie using `withCredentials: true`.

## Production build

From the project root:

```powershell
cd frontend
npm run build
cd ..\Backend
npm start
```

The build is written to `frontend/dist`. The Express server detects that directory and serves the React single-page application, including client-side routes. If the React build does not exist, the original HTML frontend remains available as a local fallback.

## API endpoints preserved

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/signup` | Register an account |
| POST | `/api/auth/login` | Create a browser session |
| GET | `/api/auth/me` | Return the current session user |
| POST | `/api/auth/logout` | Destroy the browser session |
| POST | `/api/auth/token` | Issue optional short-lived JWT |
| GET | `/api/auth/jwt/me` | Verify optional Bearer token |
| GET | `/api/platforms/leetcode/:username` | Fetch LeetCode public stats |
| GET | `/api/platforms/gfg/:username` | Fetch GeeksforGeeks public stats |
| GET | `/api/platforms/codeforces/:handle` | Fetch Codeforces public stats |
| GET | `/api/status` | Backend health check |

## Environment variables

Create `Backend/.env` for local development:

```env
PORT=5000
NODE_ENV=development
SESSION_SECRET=replace-with-a-long-random-secret
JWT_SECRET=use-a-different-long-random-secret
```

Never commit `.env`, local user data, or production credentials. The current uploaded backend still uses JSON-file account storage and Express's default in-memory session store; these are local-demo limitations and must be replaced before a production launch.

## Current migration scope

The React redesign currently includes login, signup, protected routing, dashboard, platform connection/verification, problem catalog and profile views. Platform handles are kept in browser localStorage in this migration phase to remain compatible with the existing backend. Persistent per-account platform profiles, MongoDB, persistent session storage, automated tests and production hardening are subsequent tasks.

## Local progress features

The React demo includes a Progress & Goals page and a Bookmarks page. Platform comparison reads public statistics from the existing Express API using the handles saved by the Platforms page. Monthly goal progress, manually logged coding days, and bookmarked problems are stored in browser `localStorage`; they are browser-local demo data and are not synced across devices or accounts. Coding streaks begin when a user logs a day and do not import historical platform activity.
