import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bookmark,
  CheckCircle2,
  Compass,
  Layers,
  Lightbulb,
  Link2,
  RefreshCw,
  Target,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BOOKMARKS_STORAGE_KEY, SOLVED_PROBLEMS_KEY } from '../data/problems';
import api, { getApiError } from '../services/api';
import { buildCombinedAnalytics, buildStudyInsights } from '../utils/analytics';
import { loadPlatformHandles, PLATFORMS, readLocalJson } from '../utils/platforms';

/**
 * Pure SVG donut chart visualizing each connected platform's share
 * of total combined solved problems.
 */
function PlatformDonut({ platformRows, totalCombined }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  // Precompute cumulative stroke offsets so segments sit end-to-end around the ring.
  let cumulativeOffset = 0;
  const segments = platformRows
    .filter((row) => row.solved > 0)
    .map((row) => {
      const fraction = totalCombined > 0 ? row.solved / totalCombined : 0;
      const length = fraction * circumference;
      const segment = {
        key: row.key,
        name: row.name,
        color: row.accentHex,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -cumulativeOffset,
      };
      cumulativeOffset += length;
      return segment;
    });

  return (
    <div className="donut-layout">
      <div className="donut-chart-wrap" aria-label="Combined problems solved by platform">
        <svg viewBox="0 0 150 150" className="donut-svg">
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#202b3d"
            strokeWidth="16"
          />
          {segments.map((seg) => (
            <circle
              key={seg.key}
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="16"
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
              strokeLinecap="butt"
              transform="rotate(-90 75 75)"
            />
          ))}
        </svg>
        <div className="donut-center">
          <strong>{totalCombined.toLocaleString()}</strong>
          <span>Combined</span>
        </div>
      </div>

      <div className="donut-legend">
        {platformRows.map((row) => (
          <div className="legend-row" key={row.key}>
            <div className="legend-label">
              <span className="legend-dot" style={{ background: row.accentHex }} />
              <div>
                <strong>{row.name}</strong>
                <small>
                  {row.connected ? `@${row.handle}` : 'Not connected'}
                  {row.key === 'codeforces' && row.rating ? ` · ${row.rating} rating` : ''}
                  {row.key === 'gfg' && row.acceptanceRate ? ` · ${row.acceptanceRate}% acc.` : ''}
                </small>
              </div>
            </div>
            <div className="legend-values">
              <strong>{row.hasError ? 'Err' : row.solved.toLocaleString()}</strong>
              <span>{row.sharePercent}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Combined Analytics page: merges solved counts across LeetCode, GeeksforGeeks,
 * and Codeforces, breaks them down by difficulty and topic category, and combines
 * local curated practice & revision bookmark insights.
 */
export default function Analytics() {
  const [handles] = useState(loadPlatformHandles);
  const [stats, setStats] = useState({});
  const [busy, setBusy] = useState(false);
  const [difficultyView, setDifficultyView] = useState('combined');
  const [topicFilter, setTopicFilter] = useState('all');

  const solvedProblemIds = useMemo(() => readLocalJson(SOLVED_PROBLEMS_KEY, []), []);
  const bookmarks = useMemo(() => readLocalJson(BOOKMARKS_STORAGE_KEY, []), []);

  async function refreshAnalytics() {
    setBusy(true);
    const nextStats = {};

    await Promise.all(
      PLATFORMS.map(async (platform) => {
        const handle = handles[platform.key]?.trim();
        if (!handle) return;

        try {
          const { data } = await api.get(platform.apiPath + encodeURIComponent(handle));
          nextStats[platform.key] = data;
        } catch (err) {
          nextStats[platform.key] = { error: getApiError(err, 'Unable to load stats') };
        }
      })
    );

    setStats(nextStats);
    setBusy(false);
  }

  useEffect(() => {
    refreshAnalytics();
  }, []);

  const analytics = useMemo(
    () =>
      buildCombinedAnalytics({
        handles,
        stats,
        solvedProblemIds,
        bookmarks,
      }),
    [handles, stats, solvedProblemIds, bookmarks]
  );

  const insights = useMemo(() => buildStudyInsights(analytics), [analytics]);

  // Filter and sort topic categories according to the active platform filter tab.
  const displayedTopics = useMemo(() => {
    const list = analytics.topicBreakdown
      .map((item) => ({
        ...item,
        filteredCount:
          topicFilter === 'all' ? item.total : item.sources[topicFilter] || 0,
      }))
      .filter((item) => item.filteredCount > 0)
      .sort((a, b) => b.filteredCount - a.filteredCount);

    return list.slice(0, 12);
  }, [analytics.topicBreakdown, topicFilter]);

  const maxTopicCount = Math.max(1, ...displayedTopics.map((t) => t.filteredCount));

  return (
    <div className="dashboard-page feature-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">COMBINED ANALYTICS</div>
          <h1>Solved &amp; Category Insights</h1>
          <p>
            Unified statistics across LeetCode, GeeksforGeeks, Codeforces, and your
            local practice lists.
          </p>
        </div>

        <div className="analytics-header-actions">
          {analytics.connectedCount < PLATFORMS.length && (
            <Link to="/platforms" className="secondary-button">
              <Link2 size={15} /> Link platforms ({analytics.connectedCount}/3)
            </Link>
          )}
          <button
            className="primary-button"
            onClick={refreshAnalytics}
            disabled={busy}
          >
            <RefreshCw size={15} className={busy ? 'spin' : ''} />
            {busy ? 'Refreshing…' : 'Refresh analytics'}
          </button>
        </div>
      </div>

      {/* Top KPI summary row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon violet">
            <BarChart3 size={19} />
          </div>
          <span className="stat-label">Combined problems solved</span>
          <strong className="stat-value">
            {analytics.totalCombined.toLocaleString()}
          </strong>
          <span className="stat-note">
            Next milestone: {analytics.nextMilestone.toLocaleString()}
          </span>
        </div>

        <div className="stat-card">
          <div className="stat-icon mint">
            <Award size={19} />
          </div>
          <span className="stat-label">Most active platform</span>
          <strong className="stat-value">
            {analytics.topPlatform ? analytics.topPlatform.name : '—'}
          </strong>
          <span className="stat-note">
            {analytics.topPlatform
              ? `${analytics.topPlatform.sharePercent}% of combined solved`
              : 'Connect a platform to track'}
          </span>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <Layers size={19} />
          </div>
          <span className="stat-label">Dominant difficulty</span>
          <strong className="stat-value">
            {analytics.dominantDifficulty ? analytics.dominantDifficulty.label : '—'}
          </strong>
          <span className="stat-note">
            {analytics.dominantDifficulty
              ? `${analytics.dominantDifficulty.count.toLocaleString()} problems (${analytics.dominantDifficulty.percent}%)`
              : 'Sync stats to view breakdown'}
          </span>
        </div>

        <div className="stat-card">
          <div className="stat-icon coral">
            <Compass size={19} />
          </div>
          <span className="stat-label">Top category solved</span>
          <strong className="stat-value analytics-kpi-text">
            {analytics.topCategory ? analytics.topCategory.topic : '—'}
          </strong>
          <span className="stat-note">
            {analytics.topCategory
              ? `${analytics.topCategory.total} problems across platforms`
              : 'Sync platforms with public tags'}
          </span>
        </div>
      </div>

      {/* Platform share donut + Difficulty distribution */}
      <div className="feature-two-column">
        <section className="feature-panel">
          <div className="feature-panel-title">
            <div className="feature-icon violet">
              <Target size={18} />
            </div>
            <div>
              <h2>Combined platform share</h2>
              <p>Contribution of each coding profile to your total solved count.</p>
            </div>
          </div>

          <PlatformDonut
            platformRows={analytics.platformRows}
            totalCombined={analytics.totalCombined}
          />
        </section>

        <section className="feature-panel">
          <div className="analytics-panel-header">
            <div className="feature-panel-title analytics-title-tight">
              <div className="feature-icon coral">
                <Layers size={18} />
              </div>
              <div>
                <h2>Difficulty breakdown</h2>
                <p>Combined Easy, Medium, Hard &amp; Basic counts across platforms.</p>
              </div>
            </div>

            <div className="segmented-toggle" role="tablist" aria-label="Difficulty view">
              <button
                type="button"
                className={difficultyView === 'combined' ? 'active' : ''}
                onClick={() => setDifficultyView('combined')}
              >
                Combined
              </button>
              <button
                type="button"
                className={difficultyView === 'platform' ? 'active' : ''}
                onClick={() => setDifficultyView('platform')}
              >
                By platform
              </button>
            </div>
          </div>

          {difficultyView === 'combined' ? (
            <div className="difficulty-bars">
              {analytics.difficultyRows.map((row) => (
                <div className="metric-bar-row" key={row.key}>
                  <div className="metric-bar-head">
                    <span>{row.label}</span>
                    <strong>
                      {row.count.toLocaleString()}{' '}
                      <small>({row.percent}%)</small>
                    </strong>
                  </div>
                  <div className="metric-bar-track">
                    <span
                      className={`bar-fill ${row.color}`}
                      style={{
                        width: `${row.count > 0 ? Math.max(3, row.percent) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="platform-difficulty-list">
              {analytics.platformRows.map((row) => (
                <div className="platform-diff-item" key={row.key}>
                  <div className="platform-diff-head">
                    <span className={`platform-logo ${row.color}`}>{row.badge}</span>
                    <div>
                      <strong>{row.name}</strong>
                      <small>
                        {row.connected ? `${row.solved.toLocaleString()} total` : 'Not linked'}
                      </small>
                    </div>
                  </div>

                  <div className="diff-chip-row">
                    {row.key === 'gfg' && (
                      <span className="diff-chip mint">
                        Basic {row.difficulty.basic}
                      </span>
                    )}
                    <span className="diff-chip green">Easy {row.difficulty.easy}</span>
                    <span className="diff-chip amber">Med {row.difficulty.medium}</span>
                    <span className="diff-chip coral">Hard {row.difficulty.hard}</span>
                  </div>
                </div>
              ))}
              <p className="muted-copy">
                Codeforces problems are grouped by problem rating (Easy ≤ 1100, Medium
                1200–1700, Hard ≥ 1800).
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Category / Topic breakdown */}
      <section className="feature-panel analytics-section-gap">
        <div className="analytics-panel-header">
          <div className="feature-panel-title analytics-title-tight">
            <div className="feature-icon violet">
              <Compass size={18} />
            </div>
            <div>
              <h2>Categories of problems solved</h2>
              <p>
                Topics merged across LeetCode tags, GeeksforGeeks topic analysis, and
                Codeforces accepted tags.
              </p>
            </div>
          </div>

          <div className="segmented-toggle" role="tablist" aria-label="Filter topics by platform">
            {[
              { key: 'all', label: 'All' },
              { key: 'leetcode', label: 'LeetCode' },
              { key: 'gfg', label: 'GFG' },
              { key: 'codeforces', label: 'Codeforces' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={topicFilter === tab.key ? 'active' : ''}
                onClick={() => setTopicFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {displayedTopics.length > 0 ? (
          <div className="topic-analytics-grid">
            {displayedTopics.map((item) => (
              <div className="topic-analytics-row" key={item.topic}>
                <div className="topic-row-meta">
                  <strong>{item.topic}</strong>
                  <div className="topic-source-pills">
                    {item.sources.leetcode > 0 && (
                      <span className="source-pill orange">LC {item.sources.leetcode}</span>
                    )}
                    {item.sources.gfg > 0 && (
                      <span className="source-pill green">GFG {item.sources.gfg}</span>
                    )}
                    {item.sources.codeforces > 0 && (
                      <span className="source-pill blue">CF {item.sources.codeforces}</span>
                    )}
                    <span className="topic-total-count">{item.filteredCount}</span>
                  </div>
                </div>
                <div className="metric-bar-track">
                  <span
                    className="bar-fill violet"
                    style={{
                      width: `${Math.max(4, (item.filteredCount / maxTopicCount) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-analytics-box">
            <p>
              No topic category data is available for this filter yet. Link a LeetCode,
              GeeksforGeeks, or Codeforces profile and click{' '}
              <strong>Refresh analytics</strong> to inspect topic tags.
            </p>
            <Link to="/platforms" className="secondary-button">
              <Link2 size={14} /> Connect platforms
            </Link>
          </div>
        )}
      </section>

      {/* Local practice breakdown + Practical study insights */}
      <div className="feature-two-column">
        <section className="feature-panel">
          <div className="feature-panel-title">
            <div className="feature-icon violet">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <h2>Local practice &amp; revision breakdown</h2>
              <p>
                Curated Problem Set ({analytics.curatedSolvedCount}/
                {analytics.curatedTotalCount} solved) &amp; {analytics.bookmarkCount}{' '}
                saved bookmarks.
              </p>
            </div>
          </div>

          <div className="curated-topic-list">
            {analytics.curatedTopics.map((item) => (
              <div className="curated-topic-item" key={item.topic}>
                <span>{item.topic}</span>
                <strong>
                  {item.solved}/{item.total}
                </strong>
              </div>
            ))}
          </div>

          <div className="bookmark-mini-summary">
            <div className="bookmark-mini-head">
              <Bookmark size={14} />
              <strong>Revision bookmarks by difficulty</strong>
            </div>
            <div className="diff-chip-row">
              <span className="diff-chip green">
                Easy {analytics.bookmarkByDifficulty.Easy}
              </span>
              <span className="diff-chip amber">
                Medium {analytics.bookmarkByDifficulty.Medium}
              </span>
              <span className="diff-chip coral">
                Hard {analytics.bookmarkByDifficulty.Hard}
              </span>
            </div>
          </div>
        </section>

        <section className="feature-panel">
          <div className="feature-panel-title">
            <div className="feature-icon coral">
              <Lightbulb size={18} />
            </div>
            <div>
              <h2>Practical study insights</h2>
              <p>Actionable next steps generated from your current stats.</p>
            </div>
          </div>

          <div className="insights-list">
            {insights.map((insight) => (
              <article className={`insight-card ${insight.tone}`} key={insight.title}>
                <strong>{insight.title}</strong>
                <p>{insight.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
