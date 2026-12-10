const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            match: /^[a-z0-9_.-]{3,30}$/
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },
        // Only the bcrypt haash iis stored, never the real password.
        passwordHash: { type: String, required: true, select: false },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        avatarUrl: { type: String, default: "" },
        // Saved handles so the dashboard can load each platform's progress.
        platforms: {
            leetcode: { type: String, default: "", trim: true },
            codeforces: { type: String, default: "", trim: true },
            gfg: { type: String, default: "", trim: true }
        }
    },
    { timestamps: true }
);

userSchema.methods.toPublic = function () {
    return {
        id: this._id.toString(),
        username: this.username,
        email: this.email,
        role: this.role,
        avatarUrl: this.avatarUrl,
        platforms: this.platforms
    };
};

module.exports = mongoose.model("User", userSchema);
