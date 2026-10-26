const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { findUserByIdentifier, findUserByEmail, findUserByUsername, createUser, publicUser } = require("../services/userStore");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "development-only-change-this-jwt-secret";

function requireSession(req, res, next) {
    if (!req.session || !req.session.user) {
        return res.status(401).json({ success: false, message: "Please log in to continue." });
    }
    next();
}

function requireJWT(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return res.status(401).json({ success: false, message: "Bearer token is required." });
    try {
        req.jwtUser = jwt.verify(token, JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: "Token is invalid or expired." });
    }
}

router.post("/signup", async (req, res) => {
    try {
        const username = String(req.body.username || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");
        if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
            return res.status(400).json({ success: false, message: "Username must be 3–30 characters and use letters, numbers, _, . or -." });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ success: false, message: "Enter a valid email address." });
        }
        if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
            return res.status(400).json({ success: false, message: "Password must be 8+ characters and include uppercase, lowercase, number and special character." });
        }
        if (findUserByUsername(username)) return res.status(409).json({ success: false, message: "That username is already registered." });
        if (findUserByEmail(email)) return res.status(409).json({ success: false, message: "That email is already registered." });
        const passwordHash = await bcrypt.hash(password, 12);
        const user = createUser({ username, email, passwordHash });
        return res.status(201).json({ success: true, message: "Account created. You can now log in.", user: publicUser(user) });
    } catch (error) {
        console.error("Signup error:", error.message);
        return res.status(500).json({ success: false, message: "Unable to create your account right now." });
    }
});

router.post("/login", async (req, res) => {
    try {
        const identifier = String(req.body.identifier || "").trim();
        const password = String(req.body.password || "");
        if (!identifier || !password) return res.status(400).json({ success: false, message: "Enter your username/email and password." });
        const user = findUserByIdentifier(identifier);
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ success: false, message: "Invalid username/email or password." });
        }
        req.session.regenerate((error) => {
            if (error) return res.status(500).json({ success: false, message: "Could not create a login session." });
            req.session.user = { id: user.id, username: user.username, email: user.email };
            req.session.save((saveError) => {
                if (saveError) return res.status(500).json({ success: false, message: "Could not save your login session." });
                return res.json({ success: true, message: "Login successful.", user: publicUser(user) });
            });
        });
    } catch (error) {
        console.error("Login error:", error.message);
        return res.status(500).json({ success: false, message: "Unable to log in right now." });
    }
});

router.get("/me", requireSession, (req, res) => {
    res.json({ success: true, user: req.session.user });
});

router.post("/logout", (req, res) => {
    if (!req.session) return res.json({ success: true });
    req.session.destroy((error) => {
        if (error) return res.status(500).json({ success: false, message: "Could not log out." });
        res.clearCookie("codesphere.sid", { path: "/" });
        return res.json({ success: true, message: "Logged out." });
    });
});

// Optional JWT flow for API clients. Browser dashboard should use the session cookie.
router.post("/token", requireSession, (req, res) => {
    const user = req.session.user;
    const token = jwt.sign({ sub: user.id, username: user.username, email: user.email }, JWT_SECRET, { expiresIn: "15m", issuer: "codesphere" });
    res.json({ success: true, tokenType: "Bearer", expiresIn: 900, accessToken: token });
});

router.get("/jwt/me", requireJWT, (req, res) => {
    res.json({ success: true, user: { id: req.jwtUser.sub, username: req.jwtUser.username, email: req.jwtUser.email } });
});

module.exports = router;
