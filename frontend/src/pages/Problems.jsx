import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { CURATED_PROBLEMS, SOLVED_PROBLEMS_KEY } from '../data/problems';
import { readLocalJson } from '../utils/platforms';

/**
 * Curated practice problem tracker with search, multi-filter controls,
 * and browser-persisted completion status.
 */
export default function Problems() {
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [platform, setPlatform] = useState('All');
  const [showSolved, setShowSolved] = useState('All');
  const [solvedIds, setSolvedIds] = useState(() => readLocalJson(SOLVED_PROBLEMS_KEY, []));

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
      localStorage.setItem(SOLVED_PROBLEMS_KEY, JSON.stringify(next));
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
