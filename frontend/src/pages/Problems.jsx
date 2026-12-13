import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { readLocalJson } from '../utils/platforms';

const STORAGE_KEY = 'codeSphereSolvedProblems';

const CURATED_PROBLEMS = [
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

/**
 * Curated practice problem tracker with search, multi-filter controls,
 * and browser-persisted completion status.
 */
export default function Problems() {
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [platform, setPlatform] = useState('All');
  const [showSolved, setShowSolved] = useState('All');
  const [solvedIds, setSolvedIds] = useState(() => readLocalJson(STORAGE_KEY, []));

  // Filter the problem list whenever any search or dropdown filter changes.
  const filteredProblems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return CURATED_PROBLEMS.filter((problem) => {
      const matchesText = `${problem.name} ${problem.topics}`
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesDifficulty =
        difficulty === 'All' || problem.difficulty === difficulty;
      const matchesPlatform =
        platform === 'All' || problem.platforms.includes(platform);
      const isSolved = solvedIds.includes(problem.id);
      const matchesStatus =
        showSolved === 'All' || (showSolved === 'Solved' ? isSolved : !isSolved);

      return matchesText && matchesDifficulty && matchesPlatform && matchesStatus;
    });
  }, [query, difficulty, platform, showSolved, solvedIds]);

  function toggleSolved(id) {
    setSolvedIds((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function resetFilters() {
    setQuery('');
    setDifficulty('All');
    setPlatform('All');
    setShowSolved('All');
  }

  const completionPercent = Math.round(
    (solvedIds.length / CURATED_PROBLEMS.length) * 100
  );

  return (
    <div className="standard-page">
      <div className="eyebrow">PRACTICE WITH INTENTION</div>
      <div className="page-heading-row">
        <div>
          <h1>Problem set</h1>
          <p>Find a challenge, solve it, and track your progress as you go.</p>
        </div>
        <span className="subtle-tag">
          <SlidersHorizontal size={14} /> {solvedIds.length} / {CURATED_PROBLEMS.length}{' '}
          completed
        </span>
      </div>

      <section className="problem-progress-card">
        <div className="problem-progress-copy">
          <strong>Your practice progress</strong>
          <span>
            {completionPercent}% complete · progress is saved in this browser
          </span>
        </div>
        <div className="problem-progress-track">
          <span style={{ width: `${completionPercent}%` }} />
        </div>
      </section>

      <div className="problem-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problems or topics…"
            aria-label="Search problems"
          />
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          aria-label="Filter by difficulty"
        >
          <option value="All">All levels</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>

        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          aria-label="Filter by platform"
        >
          <option value="All">All platforms</option>
          <option>LeetCode</option>
          <option>GeeksforGeeks</option>
        </select>

        <select
          value={showSolved}
          onChange={(e) => setShowSolved(e.target.value)}
          aria-label="Filter by completion"
        >
          <option value="All">All status</option>
          <option value="Solved">Solved</option>
          <option value="Unsolved">Unsolved</option>
        </select>

        <button
          className="filter-reset"
          onClick={resetFilters}
          title="Clear filters"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <div className="problem-table-wrap">
        <table className="problem-table">
          <thead>
            <tr>
              <th>STATUS</th>
              <th>PROBLEM</th>
              <th>TOPICS</th>
              <th>LEVEL</th>
              <th>PLATFORMS</th>
            </tr>
          </thead>
          <tbody>
            {filteredProblems.map((problem) => {
              const isSolved = solvedIds.includes(problem.id);

              return (
                <tr
                  key={problem.id}
                  className={isSolved ? 'problem-row-solved' : ''}
                >
                  <td>
                    <button
                      className={`solve-toggle ${isSolved ? 'is-solved' : ''}`}
                      onClick={() => toggleSolved(problem.id)}
                      aria-label={`Mark ${problem.name} ${
                        isSolved ? 'unsolved' : 'solved'
                      }`}
                      title={isSolved ? 'Mark as unsolved' : 'Mark as solved'}
                    >
                      {isSolved ? <CheckCircle2 size={19} /> : <Check size={17} />}
                    </button>
                  </td>

                  <td>
                    <strong>{problem.name}</strong>
                    {isSolved && <span className="solved-label">Completed</span>}
                  </td>

                  <td>
                    <span className="topic-text">{problem.topics}</span>
                  </td>

                  <td>
                    <span className={`difficulty ${problem.difficulty.toLowerCase()}`}>
                      {problem.difficulty}
                    </span>
                  </td>

                  <td>
                    <div className="problem-links">
                      <a
                        href={problem.links[0]}
                        target="_blank"
                        rel="noreferrer"
                        title="Open LeetCode"
                      >
                        LC <ExternalLink size={12} />
                      </a>
                      <a
                        href={problem.links[1]}
                        target="_blank"
                        rel="noreferrer"
                        title="Open GeeksforGeeks"
                      >
                        GFG <ExternalLink size={12} />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredProblems.length === 0 && (
          <div className="empty-state">
            No problems match these filters. Try changing your search or reset the
            filters.
          </div>
        )}
      </div>

      <div className="problem-demo-note">
        <CheckCircle2 size={15} /> Marking a problem solved updates your progress
        instantly. This demo progress is stored locally in your browser.
      </div>
    </div>
  );
}
