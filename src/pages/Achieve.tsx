import { useState } from 'react';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { useProgress, METRICS } from '../components/Goals';

const STICKERS: [string, string, string, number][] = [['📖', 'You’re so smart!', 'books', 1], ['🦉', 'Wise owl', 'books', 5], ['⏱️', 'Page turner', 'reading', 60], ['🔥', 'On a roll', 'habits', 7], ['🌟', 'Unstoppable', 'habits', 30], ['🎓', 'Scholar', 'study', 5], ['✅', 'Get it done', 'tasks', 10], ['💧', 'Hydration hero', 'water', 40]];

const Frog = () => (
  <svg viewBox="0 0 120 120" width="96" role="img" aria-label="Frog under a leaf">
    <path d="M6 40 Q40 -6 112 20 Q96 52 52 46 Q26 42 6 40Z" fill="#63b947" /><path d="M14 38 Q60 22 108 22 M70 40 L80 92" stroke="#2f7a2c" strokeWidth="3" fill="none" />
    <ellipse cx="54" cy="84" rx="30" ry="28" fill="#7fcf55" /><ellipse cx="54" cy="94" rx="17" ry="15" fill="#e7f6b8" />
    {[40, 68].map((x) => <g key={x}><circle cx={x} cy="60" r="11" fill="#7fcf55" /><circle cx={x} cy="60" r="4.500" fill="#1f2a14" /></g>)}
    <path d="M42 74 q12 9 24 0" stroke="#1f2a14" strokeWidth="3" fill="none" />
  </svg>
);

export function Achieve() {
  const progress = useProgress();
  const goals = useRows<any>('goals').rows.filter((g) => g.metric);
  const [note, setNote] = useState('');
  const week = new Date(Date.parse(todayISO()) - 6 * 864e5).toISOString().slice(0, 10);
  const earned = STICKERS.filter(([, , m, n]) => progress(m) >= n);
  const stats = goals.map((g) => {
    const since = g.created_at.slice(0, 10);
    const value = progress(g.metric, since);
    const percent = Math.min(100, Math.round((value / g.target) * 100));
    const span = Math.max(1, Date.parse(g.deadline) - Date.parse(since));
    const expected = Math.min(100, Math.round(((Date.parse(todayISO()) - Date.parse(since)) / span) * 100));
    return { ...g, value, percent, state: percent >= 100 ? 'Achieved 🎉' : percent >= expected ? 'On track' : `Behind by ${expected - percent}%` };
  });
  const share = async () => {
    const text = [`My Life Central progress`, ...stats.map((g) => `${g.title}: ${g.percent}%`), `${earned.length} stickers earned`].join('\n');
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); setNote('Copied. Paste it wherever you like.'); }
    } catch { /* sharing was cancelled */ }
  };
  return (
    <>
      <div className="hero row between"><div><h1>Your progress</h1><p>{earned.length} of {STICKERS.length} stickers earned</p></div><Frog /></div>
      <div className="stats3">{['water', 'reading', 'habits'].map((m) => <section key={m} className="center"><span className="big">{METRICS[m][0]}</span><b>{progress(m, week)}</b><small>{METRICS[m][1]} this week</small></section>)}</div>
      <section>
        <h2>Goals</h2>
        {!stats.length && <p className="muted">No goals yet. <a href="#settings">Add one in Settings</a>.</p>}
        <div className="pillars">{stats.map((g) => <div key={g.id}><div className="pillar"><i style={{ height: `${g.percent}%` }} /><b>{g.percent}%</b></div><small>{g.title}</small></div>)}</div>
        <ul>{stats.map((g) => <li key={g.id}><span><b>{g.title}</b><br /><small className="muted">{g.value} of {g.target} · by {g.deadline}</small></span><span><small>{g.state}</small> <a className="pill" href="#reminders">Remind me</a></span></li>)}</ul>
        <button className="primary wide" onClick={share}>Share progress</button>{note && <p role="status">{note}</p>}
      </section>
      <section>
        <h2>My stickers</h2>
        <div className="stickers">{STICKERS.map(([icon, name, m, n]) => {
          const got = progress(m) >= n;
          return <div key={name} className={got ? 'got' : ''}><span>{got ? icon : '🔒'}</span><b>{name}</b><small>{n} {METRICS[m][1].toLowerCase()}</small></div>;
        })}</div>
      </section>
    </>
  );
}
