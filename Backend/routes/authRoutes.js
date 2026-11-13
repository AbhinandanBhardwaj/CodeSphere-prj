const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { requireAuth, JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", async (req, res) => {
    try {
        const username = String(req.body.username || "").trim().toLowerCase();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
            return res.status(400).json({ success: false, message: "Username must be 3–30 characters and use letters, numbers, _, . or -." });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ success: false, message: "Enter a valid email address." });
        }
        if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
            return res.status(400).json({ success: false, message: "Password must be 8+ characters and include uppercase, lowercase, number and special character." });
        }

        if (await User.findOne({ username })) {
            return res.status(409).json({ success: false, message: "That username is already registered." });
        }
        if (await User.findOne({ email })) {
            return res.status(409).json({ success: false, message: "That email is already registered." });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ username, email, passwordHash });
        return res.status(201).json({ success: true, message: "Account created. You can now log in.", user: user.toPublic() });
    } catch (error) {
        // 11000 = duplicate key (two signups at the same moment)
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: "Username or email is already registered." });
        }
        console.error("Signup error:", error.message);
        return res.status(500).json({ success: false, message: "Unable to create your account right now." });
    }
});

router.post("/login", async (req, res) => {
    try {
        const identifier = String(req.body.identifier || "").trim().toLowerCase();
        const password = String(req.body.password || "");
        if (!identifier || !password) {
            return res.status(400).json({ success: false, message: "Enter your username/email and password." });
        }

        // passwordHash is select:false, so we ask for it explicitly here.
        const user = await User.findOne({
            $or: [{ username: identifier }, { email: identifier }]
        }).select("+passwordHash");

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ success: false, message: "Invalid username/email or password." });
        }

        req.session.regenerate((error) => {
            if (error) return res.status(500).json({ success: false, message: "Could not create a login session." });
            req.session.user = { id: user.id, username: user.username, email: user.email, role: user.role };
            req.session.save((saveError) => {
                if (saveError) return res.status(500).json({ success: false, message: "Could not save your login session." });
                return res.json({ success: true, message: "Login successful.", user: user.toPublic() });
            });
        });
    } catch (error) {
        console.error("Login error:", error.message);
        return res.status(500).json({ success: false, message: "Unable to log in right now." });
    }
});

// Always read fresh data from MongoDB (avatar, role, saved handles can change).
router.get("/me", requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(401).json({ success: false, message: "Account no longer exists." });
        }
        res.json({ success: true, user: user.toPublic() });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not load your account." });
    }
});

router.post("/logout", (req, res) => {
    if (!req.session) return res.json({ success: true });
    req.session.destroy((error) => {
        if (error) return res.status(500).json({ success: false, message: "Could not log out." });
        res.clearCookie("codesphere.sid", { path: "/" });
        return res.json({ success: true, message: "Logged out." });
    });
});

// JWT for API clients (Postman, mobile app). Needs a logged-in session first.
router.post("/token", requireAuth, (req, res) => {
    const { id, username, email, role } = req.user;
    const accessToken = jwt.sign({ sub: id, username, email, role }, JWT_SECRET, { expiresIn: "15m", issuer: "codesphere" });
    res.json({ success: true, tokenType: "Bearer", expiresIn: 900, accessToken });
});

module.exports = router;
