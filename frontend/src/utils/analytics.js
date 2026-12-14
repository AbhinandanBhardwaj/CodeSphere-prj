import { CURATED_PROBLEMS } from '../data/problems';
import { extractSolvedCount, PLATFORMS } from './platforms';

const TOPIC_ALIASES = {
  array: 'Arrays',
  arrays: 'Arrays',
  string: 'Strings',
  strings: 'Strings',
  'hash table': 'Hashing',
  'hash map': 'Hashing',
  hashing: 'Hashing',
  dp: 'Dynamic Programming',
  'dynamic programming': 'Dynamic Programming',
  tree: 'Trees',
  trees: 'Trees',
  'binary tree': 'Trees',
  'binary search tree': 'Trees',
  graph: 'Graphs & Traversal',
  graphs: 'Graphs & Traversal',
  'dfs and similar': 'Graphs & Traversal',
  'breadth-first search': 'Graphs & Traversal',
  'depth-first search': 'Graphs & Traversal',
  'bfs / dfs': 'Graphs & Traversal',
  bfs: 'Graphs & Traversal',
  dfs: 'Graphs & Traversal',
  'shortest paths': 'Graphs & Traversal',
  math: 'Math & Number Theory',
  mathematics: 'Math & Number Theory',
  'number theory': 'Math & Number Theory',
  combinatorics: 'Math & Number Theory',
  greedy: 'Greedy',
  'binary search': 'Binary Search',
  sorting: 'Sorting',
  'two pointers': 'Two Pointers',
  'sliding window': 'Sliding Window',
  stack: 'Stacks & Queues',
  stacks: 'Stacks & Queues',
  queue: 'Stacks & Queues',
  'data structures': 'Data Structures',
  implementation: 'Implementation',
  'constructive algorithms': 'Constructive Algorithms',
  'brute force': 'Brute Force',
  bitmasks: 'Bit Manipulation',
  'bit manipulation': 'Bit Manipulation',
  recursion: 'Recursion & Backtracking',
  backtracking: 'Recursion & Backtracking',
  'linked list': 'Linked Lists',
  'prefix / suffix': 'Prefix Sums',
  'prefix sum': 'Prefix Sums',
};

const PLATFORM_COLORS = {
  leetcode: '#ffb37a',
  gfg: '#6fdaa9',
  codeforces: '#8dbdff',
};

const MILESTONES = [25, 50, 100, 200, 350, 500, 750, 1000, 1500, 2000];

/**
 * Maps platform-specific tag names (e.g. Codeforces "dp", LeetCode "Hash Table")
 * into consistent, readable category labels.
 */
export function normalizeTopicName(rawTag) {
  const cleaned = String(rawTag || '').trim();
  if (!cleaned) return '';

  const alias = TOPIC_ALIASES[cleaned.toLowerCase()];
  if (alias) return alias;

  return cleaned
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getPlatformDifficulty(platformKey, stat) {
  if (!stat || stat.error) {
    return { basic: 0, easy: 0, medium: 0, hard: 0, unrated: 0 };
  }

  if (platformKey === 'leetcode') {
    return {
      basic: 0,
      easy: Number(stat.easy ?? 0),
      medium: Number(stat.medium ?? 0),
      hard: Number(stat.hard ?? 0),
      unrated: 0,
    };
  }

  if (platformKey === 'gfg') {
    return {
      basic: Number(stat.school ?? 0) + Number(stat.basic ?? 0),
      easy: Number(stat.easy ?? 0),
      medium: Number(stat.medium ?? 0),
      hard: Number(stat.hard ?? 0),
      unrated: 0,
    };
  }

  return {
    basic: 0,
    easy: Number(stat.byDifficulty?.easy ?? 0),
    medium: Number(stat.byDifficulty?.medium ?? 0),
    hard: Number(stat.byDifficulty?.hard ?? 0),
    unrated: Number(stat.byDifficulty?.unrated ?? 0),
  };
}

/**
 * Aggregates live platform stats + local curated practice & bookmarks into a
 * unified analytics model for charts, breakdowns, and study recommendations.
 */
export function buildCombinedAnalytics({ handles, stats, solvedProblemIds, bookmarks }) {
  const platformRows = PLATFORMS.map((platform) => {
    const handle = handles[platform.key]?.trim() || '';
    const stat = stats[platform.key];
    const solved = extractSolvedCount(platform.key, stat) ?? 0;
    const difficulty = getPlatformDifficulty(platform.key, stat);

    return {
      ...platform,
      accentHex: PLATFORM_COLORS[platform.key],
      handle,
      connected: Boolean(handle),
      hasError: Boolean(stat?.error),
      errorMessage: stat?.error || '',
      solved,
      difficulty,
      topTags: Array.isArray(stat?.topTags) ? stat.topTags : [],
      rating: stat?.rating ?? null,
      acceptanceRate: stat?.acceptanceRate ?? null,
    };
  });

  const totalCombined = platformRows.reduce((sum, row) => sum + row.solved, 0);
  const connectedCount = platformRows.filter((row) => row.connected).length;

  const enrichedPlatforms = platformRows.map((row) => ({
    ...row,
    sharePercent: totalCombined > 0 ? Math.round((row.solved / totalCombined) * 100) : 0,
  }));

  // Combined difficulty totals across all connected platforms.
  const combinedDifficultyMap = enrichedPlatforms.reduce(
    (acc, row) => ({
      basic: acc.basic + row.difficulty.basic,
      easy: acc.easy + row.difficulty.easy,
      medium: acc.medium + row.difficulty.medium,
      hard: acc.hard + row.difficulty.hard,
      unrated: acc.unrated + row.difficulty.unrated,
    }),
    { basic: 0, easy: 0, medium: 0, hard: 0, unrated: 0 }
  );

  const difficultyRows = [
    { key: 'basic', label: 'School / Basic', color: 'mint', count: combinedDifficultyMap.basic },
    { key: 'easy', label: 'Easy', color: 'green', count: combinedDifficultyMap.easy },
    { key: 'medium', label: 'Medium', color: 'amber', count: combinedDifficultyMap.medium },
    { key: 'hard', label: 'Hard', color: 'coral', count: combinedDifficultyMap.hard },
    ...(combinedDifficultyMap.unrated > 0
      ? [{ key: 'unrated', label: 'Unrated (CF)', color: 'violet', count: combinedDifficultyMap.unrated }]
      : []),
  ].map((item) => ({
    ...item,
    percent: totalCombined > 0 ? Math.round((item.count / totalCombined) * 100) : 0,
  }));

  // Merge topic/tag counts across LeetCode, GFG, and Codeforces.
  const topicBuckets = new Map();

  for (const row of enrichedPlatforms) {
    for (const entry of row.topTags) {
      const topic = normalizeTopicName(entry?.tag);
      const count = Number(entry?.count ?? 0);
      if (!topic || !Number.isFinite(count) || count <= 0) continue;

      if (!topicBuckets.has(topic)) {
        topicBuckets.set(topic, {
          topic,
          total: 0,
          sources: { leetcode: 0, gfg: 0, codeforces: 0 },
        });
      }

      const bucket = topicBuckets.get(topic);
      bucket.sources[row.key] = Math.max(bucket.sources[row.key], count);
      bucket.total =
        bucket.sources.leetcode + bucket.sources.gfg + bucket.sources.codeforces;
    }
  }

  const topicBreakdown = Array.from(topicBuckets.values()).sort(
    (a, b) => b.total - a.total
  );

  // Local curated DSA problem-set breakdown by topic.
  const curatedTopicMap = new Map();
  for (const problem of CURATED_PROBLEMS) {
    const isSolved = solvedProblemIds.includes(problem.id);
    const topics = problem.topics.split('·').map((t) => normalizeTopicName(t));

    for (const topic of topics) {
      if (!topic) continue;
      const current = curatedTopicMap.get(topic) || { topic, solved: 0, total: 0 };
      current.total += 1;
      if (isSolved) current.solved += 1;
      curatedTopicMap.set(topic, current);
    }
  }

  const curatedTopics = Array.from(curatedTopicMap.values()).sort(
    (a, b) => b.total - a.total || b.solved - a.solved
  );

  // Local revision bookmarks breakdown by difficulty and topic.
  const bookmarkByDifficulty = { Easy: 0, Medium: 0, Hard: 0 };
  const bookmarkTopicCounts = new Map();

  for (const item of bookmarks) {
    if (bookmarkByDifficulty[item.difficulty] !== undefined) {
      bookmarkByDifficulty[item.difficulty] += 1;
    }
    const topic = normalizeTopicName(item.topic) || 'General';
    bookmarkTopicCounts.set(topic, (bookmarkTopicCounts.get(topic) || 0) + 1);
  }

  const bookmarkTopics = Array.from(bookmarkTopicCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([topic, count]) => ({ topic, count }));

  const topPlatform = [...enrichedPlatforms].sort((a, b) => b.solved - a.solved)[0];
  const dominantDifficulty = [...difficultyRows].sort((a, b) => b.count - a.count)[0];
  const topCategory = topicBreakdown[0] || null;
  const nextMilestone =
    MILESTONES.find((target) => target > totalCombined) || totalCombined + 250;

  return {
    platformRows: enrichedPlatforms,
    totalCombined,
    connectedCount,
    difficultyRows,
    combinedDifficultyMap,
    topicBreakdown,
    curatedTopics,
    curatedSolvedCount: solvedProblemIds.length,
    curatedTotalCount: CURATED_PROBLEMS.length,
    bookmarkCount: bookmarks.length,
    bookmarkByDifficulty,
    bookmarkTopics,
    topPlatform: topPlatform?.solved > 0 ? topPlatform : null,
    dominantDifficulty: dominantDifficulty?.count > 0 ? dominantDifficulty : null,
    topCategory,
    nextMilestone,
  };
}

/**
 * Produces practical, data-backed study recommendations from the user's metrics.
 */
export function buildStudyInsights(analytics) {
  const insights = [];
  const {
    totalCombined,
    connectedCount,
    combinedDifficultyMap,
    topicBreakdown,
    curatedSolvedCount,
    curatedTotalCount,
    bookmarkCount,
    nextMilestone,
  } = analytics;

  if (connectedCount < PLATFORMS.length) {
    insights.push({
      title: 'Expand your combined tracking',
      tone: 'violet',
      detail: `You have ${connectedCount}/3 platforms linked. Connect the remaining platform(s) on the Platforms page to include all solved problems and categories.`,
    });
  }

  if (totalCombined > 0) {
    const easyShare = Math.round(
      ((combinedDifficultyMap.basic + combinedDifficultyMap.easy) / totalCombined) * 100
    );
    const mediumHardShare = 100 - easyShare;

    if (easyShare >= 70) {
      insights.push({
        title: 'Ready to step up difficulty',
        tone: 'amber',
        detail: `${easyShare}% of your combined solved problems are Basic/Easy. Try targeting more Medium problems next to build interview depth.`,
      });
    } else {
      insights.push({
        title: 'Strong difficulty balance',
        tone: 'mint',
        detail: `${mediumHardShare}% of your solved problems are Medium, Hard, or rated Codeforces problems — a healthy mix for interviews and contests.`,
      });
    }

    const remaining = nextMilestone - totalCombined;
    insights.push({
      title: `Next milestone: ${nextMilestone} solved`,
      tone: 'violet',
      detail: `You are ${remaining} problem${remaining === 1 ? '' : 's'} away from ${nextMilestone} combined solved problems across all linked accounts.`,
    });
  }

  if (topicBreakdown.length >= 3) {
    const strongest = topicBreakdown[0];
    const leastPracticed = topicBreakdown[topicBreakdown.length - 1];
    insights.push({
      title: 'Category focus suggestion',
      tone: 'coral',
      detail: `Your strongest category is ${strongest.topic} (${strongest.total} solved). Consider practicing ${leastPracticed.topic} (${leastPracticed.total}) next for broader coverage.`,
    });
  } else if (curatedSolvedCount < curatedTotalCount) {
    insights.push({
      title: 'Curated DSA checklist in progress',
      tone: 'mint',
      detail: `You have completed ${curatedSolvedCount}/${curatedTotalCount} curated problems${bookmarkCount ? ` and saved ${bookmarkCount} revision bookmarks` : ''}.`,
    });
  }

  return insights;
}
