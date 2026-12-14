const axios = require("axios");

const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";
const REQUEST_TIMEOUT_MS = 15000;

/**
 * Best-effort fetch of public LeetCode topic tag counts. Returns [] if the
 * upstream schema omits tagProblemCounts or times out so primary stats still load.
 */
async function getLeetCodeTopicCounts(cleanUsername) {
    const topicQuery = `
        query skillStats($username: String!) {
            matchedUser(username: $username) {
                tagProblemCounts {
                    advanced {
                        tagName
                        problemsSolved
                    }
                    intermediate {
                        tagName
                        problemsSolved
                    }
                    fundamental {
                        tagName
                        problemsSolved
                    }
                }
            }
        }
    `;

    try {
        const response = await axios.post(
            LEETCODE_GRAPHQL_URL,
            {
                query: topicQuery,
                variables: { username: cleanUsername }
            },
            {
                timeout: REQUEST_TIMEOUT_MS,
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    "User-Agent": "CodeSphere/1.0 (public profile stats)"
                }
            }
        );

        const tagGroups = response.data?.data?.matchedUser?.tagProblemCounts;
        if (!tagGroups) return [];

        const tagCounts = new Map();
        for (const group of ["fundamental", "intermediate", "advanced"]) {
            const entries = Array.isArray(tagGroups[group]) ? tagGroups[group] : [];
            for (const entry of entries) {
                const tag = String(entry?.tagName || "").trim();
                const count = Number(entry?.problemsSolved ?? 0);
                if (tag && Number.isFinite(count) && count > 0) {
                    tagCounts.set(tag, Math.max(tagCounts.get(tag) || 0, count));
                }
            }
        }

        return Array.from(tagCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20)
            .map(([tag, count]) => ({ tag, count }));
    } catch {
        return [];
    }
}

/**
 * Fetches the public accepted-problem counts exposed by LeetCode's
 * unofficial GraphQL endpoint. No password, cookie, or session is used.
 */
async function getLeetCodeStats(username) {
    const cleanUsername = String(username || "").trim();

    if (!cleanUsername) {
        throw new Error("LeetCode username is required.");
    }

    if (/[\s/]/.test(cleanUsername)) {
        throw new Error("Please provide only the LeetCode username.");
    }

    const query = `
        query userProblemsSolved($username: String!) {
            matchedUser(username: $username) {
                username
                submitStats {
                    acSubmissionNum {
                        difficulty
                        count
                    }
                }
            }
        }
    `;

    try {
        const response = await axios.post(
            LEETCODE_GRAPHQL_URL,
            {
                query,
                variables: { username: cleanUsername }
            },
            {
                timeout: REQUEST_TIMEOUT_MS,
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    "User-Agent": "CodeSphere/1.0 (public profile stats)"
                }
            }
        );

        const payload = response.data;
        const matchedUser = payload?.data?.matchedUser;

        if (payload?.errors?.length) {
            const upstreamMessage = payload.errors[0]?.message || "LeetCode GraphQL request failed.";
            throw new Error(upstreamMessage);
        }

        if (!matchedUser) {
            const error = new Error("LeetCode profile not found. Check the username and try again.");
            error.code = "PROFILE_NOT_FOUND";
            throw error;
        }

        const counts = matchedUser.submitStats?.acSubmissionNum;
        if (!Array.isArray(counts)) {
            throw new Error("LeetCode did not return public problem statistics for this profile.");
        }

        const countFor = difficulty => {
            const entry = counts.find(item => item.difficulty === difficulty);
            const count = Number(entry?.count ?? 0);
            return Number.isFinite(count) && count >= 0 ? count : 0;
        };

        const totalSolved = countFor("All");
        const easy = countFor("Easy");
        const medium = countFor("Medium");
        const hard = countFor("Hard");
        const topTags = await getLeetCodeTopicCounts(cleanUsername);

        return {
            success: true,
            platform: "LeetCode",
            username: matchedUser.username || cleanUsername,
            totalSolved,
            easy,
            medium,
            hard,
            topTags,
            profileUrl: `https://leetcode.com/u/${encodeURIComponent(matchedUser.username || cleanUsername)}/`
        };
    } catch (error) {
        if (error.code === "PROFILE_NOT_FOUND") throw error;

        if (error.response?.status === 429) {
            const rateError = new Error("LeetCode is rate-limiting requests. Please try again later.");
            rateError.code = "RATE_LIMITED";
            throw rateError;
        }

        if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
            const timeoutError = new Error("LeetCode request timed out. Please try again.");
            timeoutError.code = "UPSTREAM_TIMEOUT";
            throw timeoutError;
        }

        if (error.response) {
            const upstreamError = new Error("LeetCode could not provide profile data right now. Please try again later.");
            upstreamError.code = error.response.status === 429 ? "RATE_LIMITED" : "UPSTREAM_ERROR";
            throw upstreamError;
        }

        if (error.code) throw error;

        const wrappedError = new Error(error.message || "Unable to fetch LeetCode profile.");
        wrappedError.code = "UPSTREAM_ERROR";
        throw wrappedError;
    }
}

module.exports = { getLeetCodeStats };
