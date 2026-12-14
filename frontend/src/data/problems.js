// Shared curated DSA problem catalog and localStorage key used by Problems and Analytics.

export const SOLVED_PROBLEMS_KEY = 'codeSphereSolvedProblems';
export const BOOKMARKS_STORAGE_KEY = 'cs-bookmarks-v1';

export const CURATED_PROBLEMS = [
  {
    id: 'two-sum',
    name: 'Two Sum',
    topics: 'Array · Hash Map',
    difficulty: 'Easy',
    platforms: ['LeetCode', 'GeeksforGeeks'],
    links: [
      'https://leetcode.com/problems/two-sum/',
      'https://www.geeksforgeeks.org/problems/key-pair/',
    ],
  },
  {
    id: 'stock',
    name: 'Best Time to Buy and Sell Stock',
    topics: 'Array · Dynamic Programming',
    difficulty: 'Easy',
    platforms: ['LeetCode', 'GeeksforGeeks'],
    links: [
      'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
      'https://www.geeksforgeeks.org/problems/stock-buy-and-sell-1587115621/',
    ],
  },
  {
    id: 'parentheses',
    name: 'Valid Parentheses',
    topics: 'Stack · String',
    difficulty: 'Easy',
    platforms: ['LeetCode', 'GeeksforGeeks'],
    links: [
      'https://leetcode.com/problems/valid-parentheses/',
      'https://www.geeksforgeeks.org/problems/parenthesis-checker2744/',
    ],
  },
  {
    id: 'substring',
    name: 'Longest Substring Without Repeating Characters',
    topics: 'Sliding Window · Hash Map',
    difficulty: 'Medium',
    platforms: ['LeetCode', 'GeeksforGeeks'],
    links: [
      'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
      'https://www.geeksforgeeks.org/problems/length-of-the-longest-substring/',
    ],
  },
  {
    id: 'product',
    name: 'Product of Array Except Self',
    topics: 'Array · Prefix / Suffix',
    difficulty: 'Medium',
    platforms: ['LeetCode', 'GeeksforGeeks'],
    links: [
      'https://leetcode.com/problems/product-of-array-except-self/',
      'https://www.geeksforgeeks.org/problems/product-array-puzzle4525/',
    ],
  },
  {
    id: 'islands',
    name: 'Number of Islands',
    topics: 'Graph · BFS / DFS',
    difficulty: 'Medium',
    platforms: ['LeetCode', 'GeeksforGeeks'],
    links: [
      'https://leetcode.com/problems/number-of-islands/',
      'https://www.geeksforgeeks.org/problems/find-the-number-of-islands/',
    ],
  },
  {
    id: 'level-order',
    name: 'Binary Tree Level Order Traversal',
    topics: 'Tree · BFS',
    difficulty: 'Medium',
    platforms: ['LeetCode', 'GeeksforGeeks'],
    links: [
      'https://leetcode.com/problems/binary-tree-level-order-traversal/',
      'https://www.geeksforgeeks.org/problems/level-order-traversal/',
    ],
  },
  {
    id: 'coin-change',
    name: 'Coin Change',
    topics: 'Dynamic Programming',
    difficulty: 'Medium',
    platforms: ['LeetCode', 'GeeksforGeeks'],
    links: [
      'https://leetcode.com/problems/coin-change/',
      'https://www.geeksforgeeks.org/problems/number-of-coins/',
    ],
  },
];
