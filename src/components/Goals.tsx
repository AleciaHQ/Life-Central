import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';

export const METRICS: Record<string, [string, string]> = { books: ['📚', 'Books finished'], reading: ['⏱️', 'Reading minutes'], habits: ['🔁', 'Habit check-ins'], study: ['🎓', 'Study steps done'], tasks: ['✅', 'Tasks completed'], water: ['💧', 'Cups of water'] };
type Goal = { id: string; title: string; metric: string | null; target: number | null; deadline: string | null; created_at: string };

export function useProgress() {
  const books = useRows<any>('books').rows, reading = useRows<any>('reading_logs').rows, habits = useRows<any>('habit_logs').rows, steps = useRows<any>('study_steps').rows, tasks = useRows<any>('tasks').rows, water = useRows<any>('water_logs').rows;
  return (metric: string, since = '') => ({
    books: books.filter((b) => b.shelf === 'Finished' && (b.finished_at ?? '') >= since).length,
    reading: reading.filter((r) => r.log_date >= since).reduce((a, r) => a + r.minutes, 0),
    habits: habits.filter((h) => h.log_date >= since).length,
    study: steps.filter((s) => s.done).length,
    tasks: tasks.filter((t) => t.completed_at && t.completed_at >= since).length,
    water: water.filter((w) => w.log_date >= since).reduce((a, w) => a + w.cups, 0),
  } as Record<string, number>)[metric] ?? 0;
}

export function GoalSettings() {
  const goals = useRows<Goal>('goals');
  const [f, setF] = useState({ title: '', metric: 'books', target: '5', deadline: '2027-12-31' });
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (await goals.run(supabase.from('goals').insert({ ...f, title: f.title.trim(), target: Number(f.target) }))) setF({ ...f, title: '' });
  };
  return (
    <section>
      <h2>My goals</h2>
      <p className="muted">Progress counts by itself and shows under Achievements.</p>
      <form onSubmit={save}>
        <label>Goal<input required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <label>Measure<select value={f.metric} onChange={(e) => setF({ ...f, metric: e.target.value })}>{Object.entries(METRICS).map(([k, [, l]]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label>Target<input type="number" min={1} required value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} /></label>
        <label>Finish by<input type="date" required min={todayISO()} value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></label>
        <button className="primary">Add goal</button>
      </form>
      {goals.error && <p role="alert">{goals.error}</p>}
      <ul>{goals.rows.filter((g) => g.metric).map((g) => <li key={g.id}><span>{g.title}</span><button onClick={() => window.confirm('Delete this goal?') && goals.run(supabase.from('goals').delete().eq('id', g.id))}>Delete</button></li>)}</ul>
    </section>
  );
}
