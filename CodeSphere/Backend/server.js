const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const session = require("express-session");
const authRoutes = require("./routes/authRoutes");

const platformRoutes = require("./routes/platformRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "20kb" }));
app.use(session({
    name: "codesphere.sid",
    secret: process.env.SESSION_SECRET || "development-only-change-this-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 8
    }
}));
app.use("/api/auth", authRoutes);

// Root endpoint: returns JSON if API client requests JSON, otherwise serves frontend
app.get("/", (req, res, next) => {
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
        return res.json({
            message: "CodeSphere backend is running!",
            platformApi: "/api/platforms",
            gfgApi: "/api/platforms/gfg/:username",
            codeforcesApi: "/api/platforms/codeforces/:handle",
            leetcodeApi: "/api/platforms/leetcode/:username"
        });
    }
    next();
});

// Serve frontend static files (HTML, CSS, JS, assets)
app.use(express.static(path.join(__dirname, "..")));

// All platform integrations are mounted here.
app.use("/api/platforms", platformRoutes);

app.get("/api/status", (req, res) => {
    res.json({
        message: "CodeSphere backend is running!",
        platformApi: "/api/platforms",
        gfgApi: "/api/platforms/gfg/:username",
        codeforcesApi: "/api/platforms/codeforces/:handle",
        leetcodeApi: "/api/platforms/leetcode/:username"
    });
});

// Helpful JSON response for unknown API routes instead of Express HTML.
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: `API route not found: ${req.method} ${req.originalUrl}`
    });
});

app.listen(PORT, () => {
    console.log("========================================");
    console.log(`CodeSphere backend: http://localhost:${PORT}`);
    console.log(`GFG endpoint: http://localhost:${PORT}/api/platforms/gfg/:username`);
    console.log(`Codeforces endpoint: http://localhost:${PORT}/api/platforms/codeforces/:handle`);
    console.log(`LeetCode endpoint: http://localhost:${PORT}/api/platforms/leetcode/:username`);
    console.log("Platform routes loaded successfully.");
    console.log(`Auth endpoints: http://localhost:${PORT}/api/auth`);
    console.log("========================================");
});