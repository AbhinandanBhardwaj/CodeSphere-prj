// Load environment variableess before importing routes that read secrets at module load.
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const authRoutes = require('./routes/authRoutes');
const platformRoutes = require('./routes/platformRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const reactBuildPath = path.join(__dirname, '..', 'frontend', 'dist');
const legacyFrontendPath = path.join(__dirname, '..');
const hasReactBuild = fs.existsSync(path.join(reactBuildPath, 'index.html'));

// In development, Vite proxies /api requests to this server.
// In a same-origin production deployment, CORS is not neededd.
if (process.env.NODE_ENV !== 'production') {
  app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
}

app.use(express.json({ limit: '20kb' }));
app.use(session({
  name: 'codesphere.sid',
  secret: process.env.SESSION_SECRET || 'development-only-change-this-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 8
  }
}));

app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    message: 'CodeSphere backend is running!',
    frontend: hasReactBuild ? 'React' : 'Legacy HTML (React build not found)',
    platformApi: '/api/platforms',
    gfgApi: '/api/platforms/gfg/:username',
    codeforcesApi: '/api/platforms/codeforces/:handle',
    leetcodeApi: '/api/platforms/leetcode/:username'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/platforms', platformRoutes);

// Keep a JSON response for API clients hitting the root URL.
app.get('/', (req, res, next) => {
  if (req.accepts('html')) return next();
  return res.json({ success: true, message: 'CodeSphere API is running.', status: '/api/status' });
});

// Serve the React production build when it exists. Otherwise keep the original
// HTML frontend available, so the old application remains a local fallback.
app.use(express.static(hasReactBuild ? reactBuildPath : legacyFrontendPath));

app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// React Router client-side routes must resolve to the React entry point.
if (hasReactBuild) {
  app.get('*', (req, res) => res.sendFile(path.join(reactBuildPath, 'index.html')));
}

app.listen(PORT, () => {
  console.log('========================================');
  console.log(`CodeSphere backend: http://localhost:${PORT}`);
  console.log(`Frontend mode: ${hasReactBuild ? 'React production build' : 'Legacy frontend fallback'}`);
  console.log(`Health check: http://localhost:${PORT}/api/status`);
  console.log('Platform routes: LeetCode, GFG, Codeforces');
  console.log('Authentication routes: /api/auth');
  console.log('========================================');
});
