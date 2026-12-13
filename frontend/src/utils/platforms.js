// Shared configuration and browser-storage helpers for connected coding platforms.

export const PLATFORMS = [
  {
    key: 'leetcode',
    name: 'LeetCode',
    badge: 'L',
    color: 'orange',
    storageKey: 'codeSphereLeetCodeUsername',
    apiPath: '/api/platforms/leetcode/',
    url: 'https://leetcode.com/',
    description: 'Track interview preparation and problem-solving stats.',
  },
  {
    key: 'gfg',
    name: 'GeeksforGeeks',
    badge: 'G',
    color: 'green',
    storageKey: 'codeSphereGfgUsername',
    apiPath: '/api/platforms/gfg/',
    url: 'https://www.geeksforgeeks.org/',
    description: 'Monitor practice progress and difficulty-wise performance.',
  },
  {
    key: 'codeforces',
    name: 'Codeforces',
    badge: 'CF',
    color: 'blue',
    storageKey: 'codeSphereCodeforcesHandle',
    apiPath: '/api/platforms/codeforces/',
    url: 'https://codeforces.com/',
    description: 'Keep an eye on competitive programming rating and rank.',
  },
];

/**
 * Reads saved platform usernames/handles from localStorage.
 */
export function loadPlatformHandles() {
  return Object.fromEntries(
    PLATFORMS.map((platform) => [
      platform.key,
      localStorage.getItem(platform.storageKey) || '',
    ])
  );
}

/**
 * Extracts a numeric solved-problem count from varying backend response shapes.
 */
export function extractSolvedCount(platformKey, data) {
  if (!data || data.error) return null;

  // Different platform scrapers/APIs return slightly different property names.
  const candidatesByPlatform = {
    leetcode: [data.totalSolved, data.totalSolvedCount, data.solved],
    gfg: [data.totalSolved, data.totalProblemsSolved, data.solved],
    codeforces: [data.problemsSolved, data.solved, data.totalSolved],
  };

  const candidates = candidatesByPlatform[platformKey] || [];
  const match = candidates.find(
    (value) => value !== undefined && value !== null && Number.isFinite(Number(value))
  );

  return match === undefined ? null : Number(match);
}

/**
 * Safely parses JSON from localStorage, returning `fallback` if missing or invalid.
 */
export function readLocalJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
