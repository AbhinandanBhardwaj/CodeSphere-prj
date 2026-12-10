import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Flame, Goal, RefreshCw, Trophy } from 'lucide-react';
import api from '../services/api';

const platforms = [
  { key: 'leetcode', name: 'LeetCode', storage: 'codeSphereLeetCodeUsername', path: '/api/platforms/leetcode/' },
  { key: 'gfg', name: 'GeeksforGeeks', storage: 'codeSphereGfgUsername', path: '/api/platforms/gfg/' },
  { key: 'codeforces', name: 'Codeforces', storage: 'codeSphereCodeforcesHandle', path: '/api/platforms/codeforces/' },
];
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const getSolved = (key, data) => {
  if (!data || data.error) return null;
  const candidates = key === 'leetcode'
    ? [data.totalSolved, data.totalSolvedCount, data.solved]
    : key === 'gfg' ? [data.totalSolved, data.totalProblemsSolved, data.solved]
    : [data.problemsSolved, data.solved, data.totalSolved];
  const value = candidates.find(v => v !== undefined && v !== null && Number.isFinite(Number(v)));
  return value === undefined ? null : Number(value);
};

export default function Progress() {
  const [stats, setStats] = useState({});
  const [busy, setBusy] = useState(false);
  const [goal, setGoal] = useState(() => read('cs-goal-v1', { target: 30, label: 'Solve problems this month' }));
  const [goalDone, setGoalDone] = useState(() => read('cs-goal-done-v1', 0));
  const [activeDays, setActiveDays] = useState(() => read('cs-active-days-v1', []));
  const [targetInput, setTargetInput] = useState(String(goal.target));

  async function refresh() {
    setBusy(true); const next = {};
    await Promise.all(platforms.map(async p => {
      const handle = localStorage.getItem(p.storage);
      if (!handle) return;
      try { const { data } = await api.get(p.path + encodeURIComponent(handle.trim())); next[p.key] = data; }
      catch { next[p.key] = { error: true }; }
    }));
    setStats(next); setBusy(false);
  }
  useEffect(() => { refresh(); }, []);
  const totals = platforms.map(p => ({ ...p, solved: getSolved(p.key, stats[p.key]), connected: Boolean(localStorage.getItem(p.storage)) }));
  const knownTotal = totals.reduce((sum, p) => sum + (p.solved ?? 0), 0);
  const hasAny = totals.some(p => p.solved !== null);
  const sortedDays = [...new Set(activeDays)].sort();
  const currentStreak = useMemo(() => {
    const set = new Set(activeDays); let count = 0; const d = new Date();
    if (!set.has(todayKey())) d.setDate(d.getDate() - 1);
    while (set.has(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)) { count++; d.setDate(d.getDate()-1); }
    return count;
  }, [activeDays]);
  const calendar = Array.from({ length: 28 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (27-i)); return { key: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, day: d.toLocaleDateString(undefined,{weekday:'short'}), date: d.getDate() }; });
  function saveGoal(e) { e.preventDefault(); const target = Math.max(1, Math.min(10000, Number(targetInput) || 1)); const next = { ...goal, target }; setGoal(next); localStorage.setItem('cs-goal-v1', JSON.stringify(next)); }
  function markToday() { const next = [...new Set([...activeDays, todayKey()])]; setActiveDays(next); localStorage.setItem('cs-active-days-v1', JSON.stringify(next)); }
  function updateDone(delta) { const next = Math.max(0, goalDone + delta); setGoalDone(next); localStorage.setItem('cs-goal-done-v1', JSON.stringify(next)); }
  const percent = Math.min(100, Math.round((goalDone / Math.max(1, goal.target)) * 100));

  return <div className="dashboard-page feature-page">
    <div className="page-heading-row"><div><div className="eyebrow">YOUR PROGRESS</div><h1>Compare. Improve. Repeat.</h1><p>Bring your coding profiles, goals and consistency into one view.</p></div><button className="secondary-button" onClick={refresh} disabled={busy}><RefreshCw size={15} className={busy ? 'spin' : ''}/>{busy ? ' Syncing' : ' Sync platforms'}</button></div>
    <section className="feature-section"><div className="section-title-row"><div><h2>Platform comparison</h2><p>Live public profile totals from your connected platforms.</p></div><span className="subtle-tag"><Activity size={13}/> {totals.filter(p=>p.connected).length}/3 connected</span></div>
      <div className="comparison-grid">{totals.map((p,i)=><article className="comparison-card" key={p.key}><div className="comparison-card-head"><span className={`platform-logo ${['orange','green','blue'][i]}`}>{['L','G','CF'][i]}</span><div><strong>{p.name}</strong><small>{p.connected ? 'Connected profile' : 'Not connected'}</small></div></div><div className="comparison-value">{p.solved === null ? '—' : p.solved.toLocaleString()}</div><span className="comparison-caption">Problems solved</span>{p.solved !== null && hasAny && <div className="comparison-track"><span style={{width:`${Math.max(3, (p.solved / Math.max(1,...totals.map(x=>x.solved||0))) * 100)}%`}}/></div>}{p.solved === null && <small className="muted-copy">Connect this platform on the Platforms page to compare stats.</small>}</article>)}</div>
      <div className="comparison-total"><div><span>Combined reported problems</span><strong>{hasAny ? knownTotal.toLocaleString() : 'Connect a platform to see totals'}</strong></div><small>Counts are reported by each platform and may include duplicate problems solved on multiple sites.</small></div>
    </section>
    <div className="feature-two-column">
      <section className="feature-panel"><div className="feature-panel-title"><div className="feature-icon violet"><Goal size={18}/></div><div><h2>Coding goal</h2><p>Set a target and track your progress.</p></div></div>
        <form className="goal-form" onSubmit={saveGoal}><label htmlFor="goal-target">Monthly problem target</label><div className="goal-input-row"><input id="goal-target" type="number" min="1" max="10000" value={targetInput} onChange={e=>setTargetInput(e.target.value)}/><button className="primary-button" type="submit">Save goal</button></div></form>
        <div className="goal-progress-meta"><strong>{goalDone} / {goal.target}</strong><span>{percent}% complete</span></div><div className="goal-progress-track"><span style={{width:`${percent}%`}}/></div><p className="muted-copy">Progress is updated manually for now; it is not inferred from platform totals.</p><div className="goal-actions"><button className="secondary-button" onClick={()=>updateDone(-1)} disabled={goalDone===0}>− 1</button><button className="primary-button" onClick={()=>updateDone(1)}>+ Add progress</button></div>
      </section>
      <section className="feature-panel"><div className="feature-panel-title"><div className="feature-icon coral"><Flame size={18}/></div><div><h2>Consistency streak</h2><p>Log a coding day to build your calendar.</p></div></div>
        <div className="streak-summary"><div><strong>{currentStreak}</strong><span>Current streak</span></div><div><strong>{sortedDays.length}</strong><span>Total active days</span></div></div><button className="primary-button mark-day-button" onClick={markToday} disabled={activeDays.includes(todayKey())}>{activeDays.includes(todayKey()) ? 'Today logged ✓' : 'Mark today as a coding day'}</button>
        <div className="activity-calendar">{calendar.map(d=><div key={d.key} title={`${d.key}${activeDays.includes(d.key) ? ' · Coding day' : ''}`} className={`activity-cell ${activeDays.includes(d.key) ? 'active' : ''}`}><span>{d.date}</span></div>)}</div><div className="calendar-legend"><span><i className="activity-cell"/> No activity</span><span><i className="activity-cell active"/> Coding day</span></div><p className="muted-copy">Your streak is based on days you log here. Historical activity is not imported from coding platforms.</p>
      </section>
    </div>
  </div>;
}
