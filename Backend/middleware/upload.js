const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const avatarDir = path.join(__dirname, "..", "uploads", "avatars");
fs.mkdirSync(avatarDir, { recursive: true });

const ALLOWED = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, avatarDir),
    // Random name; the extension comes from the checked mimetype, not the user's filename.
    filename: (req, file, cb) => {
        cb(null, crypto.randomBytes(16).toString("hex") + ALLOWED[file.mimetype]);
    }
});

const uploadAvatar = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    fileFilter: (req, file, cb) => {
        if (!ALLOWED[file.mimetype]) {
            return cb(new Error("Only JPG, PNG or WEBP images are allowed."));
        }
        cb(null, true);
    }
}).single("avatar"); // form field name must be "avatar"

module.exports = { uploadAvatar, avatarDir };
