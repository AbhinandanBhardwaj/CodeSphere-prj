const axios = require("axios");

async function getCodeforcesUser(handle) {
    const response = await axios.get(
        `https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`
    );

    if (response.data.status !== "OK" || !response.data.result?.length) {
        throw new Error("Codeforces user not found");
    }

    return response.data;
}

/**
 * Maps a Codeforces problem rating to a difficulty bucket comparable with
 * LeetCode and GeeksforGeeks.
 */
function classifyCodeforcesRating(rating) {
    if (!Number.isFinite(rating)) return "unrated";
    if (rating <= 1100) return "easy";
    if (rating <= 1700) return "medium";
    return "hard";
}

/**
 * Fetches all submissions for a Codeforces handle and returns unique solved
 * problem totals broken down by difficulty bucket and top problem tags.
 */
async function getCodeforcesSolvedSummary(handle) {
    const response = await axios.get(
        `https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}`
    );

    if (response.data.status !== "OK") {
        throw new Error("Could not fetch Codeforces submissions");
    }

    const solvedProblems = new Map();

    for (const submission of response.data.result) {
        if (submission.verdict === "OK" && submission.problem) {
            const key = `${submission.problem.contestId ?? "unknown"}-${submission.problem.index ?? ""}`;
            if (!solvedProblems.has(key)) {
                solvedProblems.set(key, {
                    rating: Number.isFinite(Number(submission.problem.rating))
                        ? Number(submission.problem.rating)
                        : null,
                    tags: Array.isArray(submission.problem.tags) ? submission.problem.tags : []
                });
            }
        }
    }

    const byDifficulty = { easy: 0, medium: 0, hard: 0, unrated: 0 };
    const tagCounts = new Map();

    for (const problem of solvedProblems.values()) {
        byDifficulty[classifyCodeforcesRating(problem.rating)] += 1;
        for (const tag of problem.tags) {
            const cleanTag = String(tag || "").trim();
            if (cleanTag) {
                tagCounts.set(cleanTag, (tagCounts.get(cleanTag) || 0) + 1);
            }
        }
    }

    const topTags = Array.from(tagCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([tag, count]) => ({ tag, count }));

    return {
        problemsSolved: solvedProblems.size,
        byDifficulty,
        topTags
    };
}

async function getCodeforcesSolvedCount(handle) {
    const summary = await getCodeforcesSolvedSummary(handle);
    return summary.problemsSolved;
}

module.exports = {
    getCodeforcesUser,
    getCodeforcesSolvedCount,
    getCodeforcesSolvedSummary
};
