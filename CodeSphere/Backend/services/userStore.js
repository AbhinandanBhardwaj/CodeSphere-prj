const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const dataDirectory = path.join(__dirname, "..", "data");
const databaseFile = path.join(dataDirectory, "users.json");

function readUsers() {
    try {
        if (!fs.existsSync(databaseFile)) return [];
        const parsed = JSON.parse(fs.readFileSync(databaseFile, "utf8"));
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Could not read users database:", error.message);
        return [];
    }
}

function writeUsers(users) {
    fs.mkdirSync(dataDirectory, { recursive: true });
    const temporaryFile = `${databaseFile}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(users, null, 2), { mode: 0o600 });
    fs.renameSync(temporaryFile, databaseFile);
}

function findUserByUsername(username) {
    const target = String(username || "").toLowerCase();
    return readUsers().find(user => String(user.username).toLowerCase() === target) || null;
}
function findUserByEmail(email) {
    const target = String(email || "").toLowerCase();
    return readUsers().find(user => String(user.email).toLowerCase() === target) || null;
}
function findUserByIdentifier(identifier) {
    const target = String(identifier || "").toLowerCase();
    return readUsers().find(user => String(user.username).toLowerCase() === target || String(user.email).toLowerCase() === target) || null;
}
function createUser({ username, email, passwordHash }) {
    const users = readUsers();
    const user = { id: crypto.randomUUID(), username, email, passwordHash, createdAt: new Date().toISOString() };
    users.push(user);
    writeUsers(users);
    return user;
}
function publicUser(user) {
    return { id: user.id, username: user.username, email: user.email };
}
module.exports = { findUserByUsername, findUserByEmail, findUserByIdentifier, createUser, publicUser };
