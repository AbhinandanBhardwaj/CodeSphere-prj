const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");

dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const platformRoutes = require("./routes/platformRoutes");
const { requireAuth } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "20kb" }));

// Sessions are stored in MongoDB, so users stay logged in after a server restart.
app.use(session({
    name: "codesphere.sid",
    secret: process.env.SESSION_SECRET || "development-only-change-this-session-secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 8
    }
}));

// Never serve backend source code or .env through the static file server.
app.use((req, res, next) => {
    if (/^\/backend(\/|$)/i.test(req.path)) {
        return res.status(404).end();
    }
    next();
});

// Public: uploaded profile pictures
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Auth routes (signup / login / logout / me / token)
app.use("/api/auth", authRoutes);

// Root endpoint: JSON for API clients, otherwise the frontend
app.get("/", (req, res, next) => {
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
        return res.json({ message: "CodeSphere backend is running!" });
    }
    next();
});

// Frontend static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, "..")));

// Protected routes: login required
app.use("/api/users", userRoutes);                    // already protected inside the file
app.use("/api/platforms", requireAuth, platformRoutes);

app.get("/api/status", (req, res) => {
    res.json({ message: "CodeSphere backend is running!" });
});

// Unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Fallback error handler
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err.message);
    res.status(500).json({ success: false, message: "Something went wrong." });
});

// Connect to MongoDB first, then start listening.
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("========================================");
        console.log(`CodeSphere running: http://localhost:${PORT}/login.html`);
        console.log("========================================");
    });
});
