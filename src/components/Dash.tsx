import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO, weekdayOf } from '../lib/date';
import { celebrate } from './Avatar';
import { useEvents, Chip } from './Events';
import { Tasks } from './Tasks';

const shift = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const MOODS: Record<string, [number, string]> = {
  Great: [5, 'Lovely. Use some of that energy on the one thing that matters most.'],
  Good: [4, 'Nice and steady. Pick your top task and begin.'],
  Okay: [3, 'Okay is fine. A glass of water and one small win can help.'],
  Tired: [2, 'Try two minutes outside, and keep today’s list short.'],
  Low: [1, 'Be gentle with yourself. Do one small thing, and reach out to someone you trust if it stays heavy.'],
};

function Ring({ value, total, label, note, color }: { value: number; total: number; label: string; note: string; color: string }) {
  return (
    <div className="stat">
      <span className="ring" style={{ background: `conic-gradient(${color} ${total ? value / total * 100 : 0}%, #eee6d6 0)` }}><b>{value}</b></span>
      <div><strong>{label}</strong><small>{note}</small></div>
    </div>
  );
}

export function Glance() {
  const today = todayISO();
  const events = useEvents(Array.from({ length: 8 }, (_, i) => shift(today, i)));
  const tasks = useRows<any>('tasks').rows;
  const habits = useRows<any>('habits').rows;
  const logs = useRows<any>('habit_logs').rows;
  const now = events.filter((e) => e.date === today);
  const open = tasks.filter((t) => !t.completed_at);
  const due = open.filter((t) => t.due_date && t.due_date <= today).length;
  const done = logs.filter((l) => l.log_date === today).length;
  const school = events.filter((e) => ['Exam', 'Assignment'].includes(e.kind)).length;
  return (
    <section className="card glance">
      <h2>At a glance</h2>
      <div className="stats">
        <Ring value={now.length} total={Math.max(now.length, 1)} label="On today" note={now[0]?.title ?? 'Nothing booked'} color="#9a7b4f" />
        <Ring value={open.length} total={tasks.length} label="Open to-dos" note={`${due} due or past`} color="#f0585d" />
        <Ring value={done} total={habits.length} label="Habits today" note={`of ${habits.length} done`} color="#5f7f52" />
        <Ring value={school} total={Math.max(school, 1)} label="School due" note="in the next 7 days" color="#d4a93f" />
      </div>
    </section>
  );
}

export function Mood() {
  const moods = useRows<{ mood: string; created_at: string }>('mood_logs');
  const latest = moods.rows[moods.rows.length - 1];
  const local = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Jamaica' }).format(new Date(iso));
  const mood = latest && local(latest.created_at) === todayISO() ? latest.mood : '';
  const [energy, tip] = MOODS[mood] ?? [0, 'Tap how you feel. There is no wrong answer.'];
  return (
    <section className="card mood">
      <h2>💜 How you are today</h2>
      <div className="row between"><p className="feeling">{mood || 'Check in'}</p>
        <span className="energy" role="img" aria-label={`Energy ${energy} of 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= energy ? 'on' : ''} style={{ height: 8 + n * 6 }} />)}</span></div>
      <div className="row">{Object.keys(MOODS).map((m) => <button key={m} aria-pressed={m === mood} onClick={() => moods.run(supabase.from('mood_logs').insert({ mood: m }))}>{({ Great: '😄', Good: '🙂', Okay: '😐', Tired: '😴', Low: '😔' } as Record<string, string>)[m]} {m}</button>)}</div>
      <p className="bubble">{tip}</p>
      {moods.error && <p role="alert">{moods.error}</p>}
    </section>
  );
}

export function HabitCards() {
  const habits = useRows<any>('habits').rows;
  const logs = useRows<any>('habit_logs');
  const today = todayISO();
  const done = (id: string) => logs.rows.some((l) => l.habit_id === id && l.log_date === today);
  const toggle = async (id: string) => {
    const was = done(id);
    const ok = await logs.run(was ? supabase.from('habit_logs').delete().eq('habit_id', id).eq('log_date', today) : supabase.from('habit_logs').insert({ habit_id: id, log_date: today }));
    if (ok && !was) celebrate('Habit complete.');
  };
  return (
    <section className="card habit">
      <div className="row between"><h2>🔁 Today’s habits</h2><a href="#habits">All habits</a></div>
      {!habits.length && <p>No habits yet. Add one under All habits.</p>}
      <div className="tiles">{habits.slice(0, 4).map((h) => (
        <button key={h.id} aria-pressed={done(h.id)} onClick={() => toggle(h.id)}><span>{done(h.id) ? '✓' : '○'}</span>{h.name}</button>))}</div>
      {logs.error && <p role="alert">{logs.error}</p>}
    </section>
  );
}

export const Due = () => (
  <section className="card due">
    <div className="row between"><h2>☑️ To-dos due</h2><a href="#calendar">Calendar</a></div>
    <Tasks />
  </section>
);

export function Side() {
  const today = todayISO();
  const [day, setDay] = useState(today);
  const [y, m] = day.split('-').map(Number);
  const first = `${day.slice(0, 7)}-01`;
  const dates = Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => shift(first, i));
  const events = useEvents(dates);
  const move = (n: number) => setDay(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10));
  const list = events.filter((e) => e.date === day);
  return (
    <aside className="side">
      <section className="card nudge"><p>🌷 Take a breath. What is on your mind?</p><a className="pill" href="#braindump">Check in with my thoughts</a></section>
      <section className="card">
        <div className="row between"><h2>Calendar</h2><a href="#calendar">Open</a></div>
        <div className="row between"><button onClick={() => move(-1)} aria-label="Previous month">‹</button><b>{new Date(day).toLocaleDateString('en-JM', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</b><button onClick={() => move(1)} aria-label="Next month">›</button></div>
        <div className="mini">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <small key={i}>{d}</small>)}
          {Array.from({ length: weekdayOf(first) }, (_, i) => <span key={i} />)}
          {dates.map((d) => <button key={d} className={d === today ? 'today' : ''} aria-pressed={d === day} onClick={() => setDay(d)}>{Number(d.slice(8))}{events.some((e) => e.date === d) && <i />}</button>)}
        </div>
      </section>
      <section className="card">
        <h2>{day === today ? 'Today’s timeline' : new Date(day).toLocaleDateString('en-JM', { day: 'numeric', month: 'long', timeZone: 'UTC' })}</h2>
        {list.length ? list.map((e, i) => <Chip key={i} ev={e} />) : <p className="muted">A clear day.</p>}
      </section>
    </aside>
  );
}
