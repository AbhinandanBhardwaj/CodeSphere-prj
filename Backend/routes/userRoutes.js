const express = require("express");
const fs = require("fs");
const path = require("path");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");
const { uploadAvatar, avatarDir } = require("../middleware/upload");

const router = express.Router();

// Every route in this file needsss a logged-in user.
router.use(requireAuth);

function deleteOldAvatar(avatarUrl) {
    if (!avatarUrl) return;
    // Only ever delete inside the avatars folder.
    const file = path.join(avatarDir, path.basename(avatarUrl));
    fs.unlink(file, () => {});
}

// ---------- Upload / replace profile picture (multer) ----------
router.post("/me/avatar", (req, res) => {
    uploadAvatar(req, res, async (error) => {
        if (error) {
            const message = error.code === "LIMIT_FILE_SIZE" ? "Image must be 2 MB or smaller." : error.message;
            return res.status(400).json({ success: false, message });
        }
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Choose an image to upload." });
        }
        try {
            const user = await User.findById(req.user.id);
            if (!user) {
                fs.unlink(req.file.path, () => {});
                return res.status(404).json({ success: false, message: "User not found." });
            }
            deleteOldAvatar(user.avatarUrl);
            user.avatarUrl = `/uploads/avatars/${req.file.filename}`;
            await user.save();
            res.json({ success: true, message: "Profile picture updated.", user: user.toPublic() });
        } catch (err) {
            fs.unlink(req.file.path, () => {});
            console.error("Avatar error:", err.message);
            res.status(500).json({ success: false, message: "Could not save your profile picture." });
        }
    });
});

router.delete("/me/avatar", async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        deleteOldAvatar(user.avatarUrl);
        user.avatarUrl = "";
        await user.save();
        res.json({ success: true, user: user.toPublic() });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not remove your profile picture." });
    }
});

// ---------- Save coding-platform handles ----------
router.put("/me/platforms", async (req, res) => {
    try {
        const clean = (value) => String(value || "").trim().slice(0, 50);
        const user = await User.findById(req.user.id);
        const { leetcode, codeforces, gfg } = req.body;
        if (leetcode !== undefined) user.platforms.leetcode = clean(leetcode);
        if (codeforces !== undefined) user.platforms.codeforces = clean(codeforces);
        if (gfg !== undefined) user.platforms.gfg = clean(gfg);
        await user.save();
        res.json({ success: true, user: user.toPublic() });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not save your platform handles." });
    }
});

// ---------- Admin only: list all users ----------
router.get("/", requireRole("admin"), async (req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, users: users.map((u) => u.toPublic()) });
});

module.exports = router;
