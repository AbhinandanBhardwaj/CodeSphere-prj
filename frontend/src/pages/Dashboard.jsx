import { useEffect, useState } from 'react';
import { Activity, ArrowRight, ArrowUpRight, Code2, Flame, RefreshCw, Trophy, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

const platforms = [
  { key: 'leetcode', name: 'LeetCode', color: 'orange', storage: 'codeSphereLeetCodeUsername', placeholder: 'LeetCode username', path: '/api/platforms/leetcode/' },
  { key: 'gfg', name: 'GeeksforGeeks', color: 'green', storage: 'codeSphereGfgUsername', placeholder: 'GFG username', path: '/api/platforms/gfg/' },
  { key: 'codeforces', name: 'Codeforces', color: 'blue', storage: 'codeSphereCodeforcesHandle', placeholder: 'Codeforces handle', path: '/api/platforms/codeforces/' },
];

function StatCard({ icon: Icon, label, value, note, tone }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></div>; }

export default function Dashboard() {
  const { user } = useAuth(); const [handles, setHandles] = useState(() => Object.fromEntries(platforms.map(p => [p.key, localStorage.getItem(p.storage) || '']))); const [stats, setStats] = useState({}); const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  async function refresh() { setBusy(true); setMessage(''); const results = {}; await Promise.all(platforms.map(async p => { if (!handles[p.key].trim()) return; try { const { data } = await api.get(p.path + encodeURIComponent(handles[p.key].trim())); results[p.key] = data; } catch (e) { results[p.key] = { error: getApiError(e, 'Could not fetch profile') }; } })); setStats(results); setBusy(false); }
  useEffect(() => { refresh(); }, []);
  function saveHandle(key, value) { const p = platforms.find(x => x.key === key); setHandles(prev => ({ ...prev, [key]: value })); if (value.trim()) localStorage.setItem(p.storage, value.trim()); else localStorage.removeItem(p.storage); }
  const total = Number(stats.leetcode?.totalSolved || stats.leetcode?.totalSolvedCount || 0) + Number(stats.gfg?.totalSolved || stats.gfg?.totalProblemsSolved || stats.gfg?.solved || 0) + Number(stats.codeforces?.problemsSolved || 0);
  return <div className="dashboard-page"><div className="page-heading-row"><div><div className="eyebrow">YOUR COMMAND CENTER</div><h1>Good to see you, {user?.username || 'developer'} <span className="wave">✳</span></h1><p>Here's your coding journey at a glance. Keep the momentum going.</p></div><button className="secondary-button" onClick={refresh} disabled={busy}><RefreshCw size={15} className={busy ? 'spin' : ''}/> {busy ? 'Syncing' : 'Sync stats'}</button></div>
    <section className="welcome-banner"><div className="banner-content"><div className="banner-kicker"><Zap size={14}/> THE DAILY GRIND</div><h2>Small steps.<br/><span>Serious progress.</span></h2><p>Connect your coding profiles to bring your progress into one view.</p><Link to="/platforms" className="banner-link">Connect platforms <ArrowRight size={16}/></Link></div><div className="banner-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="orbit-core"><Code2 size={43}/></div><span className="orbit-chip chip-one">{Object.values(handles).filter(Boolean).length}/3 linked</span><span className="orbit-chip chip-two">Keep shipping ↗</span></div></section>
    <div className="section-title-row"><div><h2>Performance overview</h2><p>Your numbers, all in one place.</p></div><span className="subtle-tag"><Activity size={13}/> Live profile data</span></div>
    <div className="stats-grid"><StatCard icon={Code2} label="Problems solved" value={total || '—'} note="Across connected platforms" tone="violet"/><StatCard icon={Trophy} label="Platforms connected" value={`${Object.values(handles).filter(Boolean).length}/3`} note="LeetCode · GFG · Codeforces" tone="amber"/><StatCard icon={Flame} label="Coding streak" value="—" note="Activity history not connected yet" tone="coral"/><StatCard icon={Zap} label="Your focus" value="Build" note="Consistency over intensity" tone="mint"/></div>
    <div className="section-title-row platform-title"><div><h2>Platform snapshot</h2><p>Connect a username to fetch public profile statistics.</p></div><Link to="/platforms" className="text-link">Manage platforms <ArrowUpRight size={15}/></Link></div>
    {message && <div className="inline-notice">{message}</div>}
    <div className="platform-grid">{platforms.map(p => <article className="platform-card" key={p.key}><div className="platform-card-top"><div className={`platform-logo ${p.color}`}>{p.key === 'leetcode' ? 'L' : p.key === 'gfg' ? 'G' : 'CF'}</div><div><strong>{p.name}</strong><span>{handles[p.key] ? `@${handles[p.key]}` : 'Not connected'}</span></div><span className={`connection-status ${handles[p.key] ? 'connected' : ''}`}><i/>{handles[p.key] ? 'Linked' : 'Not linked'}</span></div><div className="platform-metric"><strong>{stats[p.key]?.error ? 'Unavailable' : (stats[p.key]?.problemsSolved ?? stats[p.key]?.totalSolved ?? stats[p.key]?.totalProblemsSolved ?? stats[p.key]?.solved ?? '—')}</strong><span>Problems solved</span></div>{stats[p.key]?.error && <p className="platform-error">{stats[p.key].error}</p>}<div className="platform-card-bottom"><span>{handles[p.key] ? 'Profile connected locally' : 'Add your handle to begin'}</span><Link to="/platforms">{handles[p.key] ? 'View details' : 'Connect'} <ArrowRight size={14}/></Link></div></article>)}</div>
    <div className="dashboard-footnote">{busy ? 'Fetching profile data…' : 'Numbers are fetched from public platform profiles when you sync.'}</div>
  </div>;
}
