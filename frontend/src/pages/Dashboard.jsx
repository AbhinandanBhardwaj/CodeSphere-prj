import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Flame,
  RefreshCw,
  Trophy,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { getApiError } from '../services/api';
import { extractSolvedCount, loadPlatformHandles, PLATFORMS } from '../utils/platforms';

/**
 * Reusable metric card displayed in the dashboard overview grid.
 */
function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{note}</span>
    </div>
  );
}

/**
 * Main overview page: loads saved platform handles from localStorage,
 * fetches live stats from the backend API, and summarizes progress.
 */
export default function Dashboard() {
  const { user } = useAuth();
  const [handles] = useState(loadPlatformHandles);
  const [stats, setStats] = useState({});
  const [busy, setBusy] = useState(false);

  // Fetch public stats in parallel for every connected platform handle.
  async function refreshStats() {
    setBusy(true);
    const results = {};

    await Promise.all(
      PLATFORMS.map(async (platform) => {
        const handle = handles[platform.key]?.trim();
        if (!handle) return;

        try {
          const { data } = await api.get(platform.apiPath + encodeURIComponent(handle));
          results[platform.key] = data;
        } catch (err) {
          results[platform.key] = { error: getApiError(err, 'Could not fetch profile') };
        }
      })
    );

    setStats(results);
    setBusy(false);
  }

  // Sync once when the dashboard mounts.
  useEffect(() => {
    refreshStats();
  }, []);

  const linkedCount = Object.values(handles).filter(Boolean).length;
  const totalSolved = PLATFORMS.reduce(
    (sum, platform) => sum + (extractSolvedCount(platform.key, stats[platform.key]) ?? 0),
    0
  );

  return (
    <div className="dashboard-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">YOUR COMMAND CENTER</div>
          <h1>
            Good to see you, {user?.username || 'developer'} <span className="wave">✳</span>
          </h1>
          <p>Here&apos;s your coding journey at a glance. Keep the momentum going.</p>
        </div>

        <button className="secondary-button" onClick={refreshStats} disabled={busy}>
          <RefreshCw size={15} className={busy ? 'spin' : ''} />{' '}
          {busy ? 'Syncing' : 'Sync stats'}
        </button>
      </div>

      <section className="welcome-banner">
        <div className="banner-content">
          <div className="banner-kicker">
            <Zap size={14} /> THE DAILY GRIND
          </div>
          <h2>
            Small steps.
            <br />
            <span>Serious progress.</span>
          </h2>
          <p>Connect your coding profiles to bring your progress into one view.</p>
          <Link to="/platforms" className="banner-link">
            Connect platforms <ArrowRight size={16} />
          </Link>
        </div>

        <div className="banner-art">
          <div className="orbit orbit-a" />
          <div className="orbit orbit-b" />
          <div className="orbit-core">
            <Code2 size={43} />
          </div>
          <span className="orbit-chip chip-one">{linkedCount}/3 linked</span>
          <span className="orbit-chip chip-two">Keep shipping ↗</span>
        </div>
      </section>

        <div className="section-title-row">
        <div>
          <h2>Performance overview</h2>
          <p>Your numbers, all in one place.</p>
        </div>
        <Link to="/analytics" className="text-link">
          View combined analytics <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={Code2}
          label="Problems solved"
          value={totalSolved || '—'}
          note="Across connected platforms"
          tone="violet"
        />
        <StatCard
          icon={Trophy}
          label="Platforms connected"
          value={`${linkedCount}/3`}
          note="LeetCode · GFG · Codeforces"
          tone="amber"
        />
        <StatCard
          icon={Flame}
          label="Coding streak"
          value="—"
          note="Activity history not connected yet"
          tone="coral"
        />
        <StatCard
          icon={Zap}
          label="Your focus"
          value="Build"
          note="Consistency over intensity"
          tone="mint"
        />
      </div>

      <div className="section-title-row platform-title">
        <div>
          <h2>Platform snapshot</h2>
          <p>Connect a username to fetch public profile statistics.</p>
        </div>
        <Link to="/platforms" className="text-link">
          Manage platforms <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="platform-grid">
        {PLATFORMS.map((platform) => {
          const handle = handles[platform.key];
          const platformStat = stats[platform.key];
          const solved = extractSolvedCount(platform.key, platformStat);

          return (
            <article className="platform-card" key={platform.key}>
              <div className="platform-card-top">
                <div className={`platform-logo ${platform.color}`}>{platform.badge}</div>
                <div>
                  <strong>{platform.name}</strong>
                  <span>{handle ? `@${handle}` : 'Not connected'}</span>
                </div>
                <span className={`connection-status ${handle ? 'connected' : ''}`}>
                  <i />
                  {handle ? 'Linked' : 'Not linked'}
                </span>
              </div>

              <div className="platform-metric">
                <strong>{platformStat?.error ? 'Unavailable' : solved ?? '—'}</strong>
                <span>Problems solved</span>
              </div>

              {platformStat?.error && (
                <p className="platform-error">{platformStat.error}</p>
              )}

              <div className="platform-card-bottom">
                <span>
                  {handle ? 'Profile connected locally' : 'Add your handle to begin'}
                </span>
                <Link to="/platforms">
                  {handle ? 'View details' : 'Connect'} <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="dashboard-footnote">
        {busy
          ? 'Fetching profile data…'
          : 'Numbers are fetched from public platform profiles when you sync.'}
      </div>
    </div>
  );
}
