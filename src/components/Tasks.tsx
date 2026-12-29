import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows, type Task } from '../lib/useRows';
import { celebrate } from './Avatar';
import { todayISO } from '../lib/date';

export function Tasks({ goalId, date }: { goalId?: string; date?: string }) {
  const { rows, error, loading, run } = useRows<Task>('tasks');
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(date ?? (goalId ? '' : todayISO()));
  const [priority, setPriority] = useState(2);
  const [time, setTime] = useState('');
  const shown = rows
    .filter((t) => goalId ? t.goal_id === goalId : date ? t.due_date === date : !t.completed_at && (!t.due_date || t.due_date <= todayISO()))
    .sort((a, b) => Number(!!a.completed_at) - Number(!!b.completed_at) || a.priority - b.priority);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (await run(supabase.from('tasks').insert({ title: title.trim(), due_date: due || null, priority, due_time: time || null, goal_id: goalId ?? null }))) { setTitle(''); setTime(''); }
  };
  return (
    <div>
      <form onSubmit={add}>
        <input aria-label="New task" placeholder="Add a task" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="row">
          <input type="date" aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} />
          <input type="time" aria-label="Time, leave empty for all day" value={time} onChange={(e) => setTime(e.target.value)} />
          <select aria-label="Priority" value={priority} onChange={(e) => setPriority(Number(e.target.value))}><option value={1}>High</option><option value={2}>Normal</option><option value={3}>Low</option></select>
          <button disabled={!title.trim()}>Add</button>
        </div>
      </form>
      {error && <p role="alert">{error}</p>}
      {!loading && !shown.length && <p className="muted">No tasks here yet.</p>}
      <ul>{shown.map((t) => (
        <li key={t.id}>
          <label className="check"><input type="checkbox" checked={!!t.completed_at} onChange={async (e) => { const done = e.target.checked; if (await run(supabase.from('tasks').update({ completed_at: done ? new Date().toISOString() : null }).eq('id', t.id)) && done) celebrate('You finished a task.'); }} />
            <span>{t.title}<small className="muted"> {t.due_date} {t.due_time?.slice(0, 5)}{t.priority === 1 ? ' (high)' : ''}</small></span></label>
          <button onClick={() => { const next = window.prompt('Edit task', t.title)?.trim(); if (next) run(supabase.from('tasks').update({ title: next.slice(0, 200) }).eq('id', t.id)); }}>Edit</button>
          <button onClick={() => window.confirm('Delete this task?') && run(supabase.from('tasks').delete().eq('id', t.id))}>Delete</button>
        </li>))}</ul>
    </div>
  );
}
