import { useEffect, useMemo, useState } from 'react';
import { Activity, Flame, Goal, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { extractSolvedCount, PLATFORMS, readLocalJson } from '../utils/platforms';

const GOAL_KEY = 'cs-goal-v1';
const GOAL_DONE_KEY = 'cs-goal-done-v1';
const ACTIVE_DAYS_KEY = 'cs-active-days-v1';

/**
 * Formats a Date object as `YYYY-MM-DD` in local time for consistent streak keys.
 */
function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Counts consecutive logged coding days ending today (or yesterday if today
 * has not been logged yet).
 */
function computeStreak(activeDays) {
  const loggedSet = new Set(activeDays);
  const cursor = new Date();

  if (!loggedSet.has(formatDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let count = 0;
  while (loggedSet.has(formatDateKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/**
 * Generates the 28-day rolling calendar grid ending today.
 */
function buildLast28Days() {
  return Array.from({ length: 28 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (27 - index));
    return {
      key: formatDateKey(date),
      date: date.getDate(),
    };
  });
}

/**
 * Progress & Goals page: compares live solved counts across connected platforms,
 * tracks a monthly problem target, and maintains a 28-day coding streak calendar.
 */
export default function Progress() {
  const [stats, setStats] = useState({});
  const [busy, setBusy] = useState(false);

  const [goal, setGoal] = useState(() =>
    readLocalJson(GOAL_KEY, { target: 30, label: 'Solve problems this month' })
  );
  const [goalDone, setGoalDone] = useState(() => readLocalJson(GOAL_DONE_KEY, 0));
  const [activeDays, setActiveDays] = useState(() => readLocalJson(ACTIVE_DAYS_KEY, []));
  const [targetInput, setTargetInput] = useState(String(goal.target));

  // Fetch live totals from the backend for every connected platform handle.
  async function refreshPlatformStats() {
    setBusy(true);
    const nextStats = {};

    await Promise.all(
      PLATFORMS.map(async (platform) => {
        const handle = localStorage.getItem(platform.storageKey);
        if (!handle) return;

        try {
          const { data } = await api.get(platform.apiPath + encodeURIComponent(handle.trim()));
          nextStats[platform.key] = data;
        } catch {
          nextStats[platform.key] = { error: true };
        }
      })
    );

    setStats(nextStats);
    setBusy(false);
  }

  useEffect(() => {
    refreshPlatformStats();
  }, []);

  const platformTotals = PLATFORMS.map((platform) => ({
    ...platform,
    solved: extractSolvedCount(platform.key, stats[platform.key]),
    connected: Boolean(localStorage.getItem(platform.storageKey)),
  }));

  const combinedTotal = platformTotals.reduce((sum, item) => sum + (item.solved ?? 0), 0);
  const hasAnySolved = platformTotals.some((item) => item.solved !== null);
  const maxSolved = Math.max(1, ...platformTotals.map((item) => item.solved || 0));

  const uniqueActiveDays = [...new Set(activeDays)].sort();
  const currentStreak = useMemo(() => computeStreak(activeDays), [activeDays]);
  const calendarDays = useMemo(() => buildLast28Days(), []);
  const today = formatDateKey();

  function handleSaveGoal(e) {
    e.preventDefault();
    const target = Math.max(1, Math.min(10000, Number(targetInput) || 1));
    const nextGoal = { ...goal, target };
    setGoal(nextGoal);
    localStorage.setItem(GOAL_KEY, JSON.stringify(nextGoal));
  }

  function handleMarkToday() {
    const nextDays = [...new Set([...activeDays, today])];
    setActiveDays(nextDays);
    localStorage.setItem(ACTIVE_DAYS_KEY, JSON.stringify(nextDays));
  }

  function updateGoalDone(delta) {
    const nextDone = Math.max(0, goalDone + delta);
    setGoalDone(nextDone);
    localStorage.setItem(GOAL_DONE_KEY, JSON.stringify(nextDone));
  }

  const goalPercent = Math.min(
    100,
    Math.round((goalDone / Math.max(1, goal.target)) * 100)
  );

  return (
    <div className="dashboard-page feature-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">YOUR PROGRESS</div>
          <h1>Compare. Improve. Repeat.</h1>
          <p>Bring your coding profiles, goals and consistency into one view.</p>
        </div>

        <button
          className="secondary-button"
          onClick={refreshPlatformStats}
          disabled={busy}
        >
          <RefreshCw size={15} className={busy ? 'spin' : ''} />
          {busy ? ' Syncing' : ' Sync platforms'}
        </button>
      </div>

      {/* Section 1: Cross-platform solved count comparison */}
      <section className="feature-section">
        <div className="section-title-row">
          <div>
            <h2>Platform comparison</h2>
            <p>Live public profile totals from your connected platforms.</p>
          </div>
          <span className="subtle-tag">
            <Activity size={13} /> {platformTotals.filter((p) => p.connected).length}/3
            connected
          </span>
        </div>

        <div className="comparison-grid">
          {platformTotals.map((platform) => (
            <article className="comparison-card" key={platform.key}>
              <div className="comparison-card-head">
                <span className={`platform-logo ${platform.color}`}>
                  {platform.badge}
                </span>
                <div>
                  <strong>{platform.name}</strong>
                  <small>
                    {platform.connected ? 'Connected profile' : 'Not connected'}
                  </small>
                </div>
              </div>

              <div className="comparison-value">
                {platform.solved === null ? '—' : platform.solved.toLocaleString()}
              </div>
              <span className="comparison-caption">Problems solved</span>

              {platform.solved !== null && hasAnySolved && (
                <div className="comparison-track">
                  <span
                    style={{
                      width: `${Math.max(3, (platform.solved / maxSolved) * 100)}%`,
                    }}
                  />
                </div>
              )}

              {platform.solved === null && (
                <small className="muted-copy">
                  Connect this platform on the Platforms page to compare stats.
                </small>
              )}
            </article>
          ))}
        </div>

        <div className="comparison-total">
          <div>
            <span>Combined reported problems</span>
            <strong>
              {hasAnySolved
                ? combinedTotal.toLocaleString()
                : 'Connect a platform to see totals'}
            </strong>
          </div>
          <small>
            Counts are reported by each platform and may include duplicate problems
            solved on multiple sites.
          </small>
        </div>
      </section>

      {/* Section 2: Monthly coding goal + 28-day streak calendar */}
      <div className="feature-two-column">
        <section className="feature-panel">
          <div className="feature-panel-title">
            <div className="feature-icon violet">
              <Goal size={18} />
            </div>
            <div>
              <h2>Coding goal</h2>
              <p>Set a target and track your progress.</p>
            </div>
          </div>

          <form className="goal-form" onSubmit={handleSaveGoal}>
            <label htmlFor="goal-target">Monthly problem target</label>
            <div className="goal-input-row">
              <input
                id="goal-target"
                type="number"
                min="1"
                max="10000"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
              />
              <button className="primary-button" type="submit">
                Save goal
              </button>
            </div>
          </form>

          <div className="goal-progress-meta">
            <strong>
              {goalDone} / {goal.target}
            </strong>
            <span>{goalPercent}% complete</span>
          </div>

          <div className="goal-progress-track">
            <span style={{ width: `${goalPercent}%` }} />
          </div>

          <p className="muted-copy">
            Progress is updated manually for now; it is not inferred from platform totals.
          </p>

          <div className="goal-actions">
            <button
              className="secondary-button"
              onClick={() => updateGoalDone(-1)}
              disabled={goalDone === 0}
            >
              − 1
            </button>
            <button className="primary-button" onClick={() => updateGoalDone(1)}>
              + Add progress
            </button>
          </div>
        </section>

        <section className="feature-panel">
          <div className="feature-panel-title">
            <div className="feature-icon coral">
              <Flame size={18} />
            </div>
            <div>
              <h2>Consistency streak</h2>
              <p>Log a coding day to build your calendar.</p>
            </div>
          </div>

          <div className="streak-summary">
            <div>
              <strong>{currentStreak}</strong>
              <span>Current streak</span>
            </div>
            <div>
              <strong>{uniqueActiveDays.length}</strong>
              <span>Total active days</span>
            </div>
          </div>

          <button
            className="primary-button mark-day-button"
            onClick={handleMarkToday}
            disabled={activeDays.includes(today)}
          >
            {activeDays.includes(today)
              ? 'Today logged ✓'
              : 'Mark today as a coding day'}
          </button>

          <div className="activity-calendar">
            {calendarDays.map((day) => {
              const isActive = activeDays.includes(day.key);
              return (
                <div
                  key={day.key}
                  title={`${day.key}${isActive ? ' · Coding day' : ''}`}
                  className={`activity-cell ${isActive ? 'active' : ''}`}
                >
                  <span>{day.date}</span>
                </div>
              );
            })}
          </div>

          <div className="calendar-legend">
            <span>
              <i className="activity-cell" /> No activity
            </span>
            <span>
              <i className="activity-cell active" /> Coding day
            </span>
          </div>

          <p className="muted-copy">
            Your streak is based on days you log here. Historical activity is not
            imported from coding platforms.
          </p>
        </section>
      </div>
    </div>
  );
}
