const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "development-only-change-this-jwt-secret";

// AUTHENTICATION: is the caller logged in? (session cookie OR Bearer token)
function requireAuth(req, res, next) {
    // 1. Browser session cookie
    if (req.session && req.session.user) {
        req.user = req.session.user;
        return next();
    }

    // 2. JWT for API clients
    const header = req.headers.authorization || "";
    if (header.startsWith("Bearer ")) {
        try {
            const payload = jwt.verify(header.slice(7), JWT_SECRET);
            req.user = {
                id: payload.sub,
                username: payload.username,
                email: payload.email,
                role: payload.role || "user"
            };
            return next();
        } catch (error) {
            return res.status(401).json({ success: false, message: "Token is invalid or expired." });
        }
    }

    return res.status(401).json({ success: false, message: "Please log in to continue." });
}

// AUTHORIZATION: is the logged-in user allowed to do this? (role check)
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ success: false, message: "You do not have permission to do this." });
        }
        next();
    };
}

module.exports = { requireAuth, requireRole, JWT_SECRET };
