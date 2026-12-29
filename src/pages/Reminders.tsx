import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';

type Reminder = { id: string; title: string; category: string; remind_at: string; sent_at: string | null };
const DEFAULTS = { daily: false, weekly: false, send_hour: 6, include_tasks: true, include_school: true, include_classes: true, include_home: false };
const LABELS = { daily: 'Daily agenda email', weekly: 'Weekly planning email (Sundays)', include_tasks: 'Include tasks', include_school: 'Include assignments and exams', include_classes: 'Include classes', include_home: 'Include home items' };

export function Reminders() {
  const list = useRows<Reminder>('reminders');
  const [prefs, setPrefs] = useState(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const [f, setF] = useState({ title: '', category: 'Assignment', date: '', time: '07:00' });

  useEffect(() => {
    supabase.from('reminder_preferences').select('daily, weekly, send_hour, include_tasks, include_school, include_classes, include_home').maybeSingle()
      .then(({ data, error }) => {
        if (error) return setMessage('Could not load your email settings. Reload to try again.');
        if (data) setPrefs(data);
        setReady(true);
      });
  }, []);
  const save = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return setMessage('Please log in again.');
    const { error } = await supabase.from('reminder_preferences').upsert({ user_id: data.user.id, ...prefs });
    setMessage(error ? 'Could not save. Please try again.' : 'Email settings saved.');
  };
  const add = async (e: FormEvent) => {
    e.preventDefault();
    // Jamaica is UTC-5 all year.
    const ok = await list.run(supabase.from('reminders').insert({ title: f.title.trim(), category: f.category, remind_at: `${f.date}T${f.time}:00-05:00` }));
    if (ok) setF({ ...f, title: '' });
  };

  return (
    <>
      <h1>Reminders</h1>
      <section>
        <h2>Emails</h2>
        {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((k) => (
          <label className="check" key={k}><input type="checkbox" checked={prefs[k]} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} /><span>{LABELS[k]}</span></label>))}
        <label>Send at<select value={prefs.send_hour} onChange={(e) => setPrefs({ ...prefs, send_hour: Number(e.target.value) })}>
          {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{`${h % 12 || 12}:00 ${h < 12 ? 'a.m.' : 'p.m.'}`}</option>)}
        </select></label>
        <button className="primary" disabled={!ready} onClick={save}>Save email settings</button>
        {message && <p role="status">{message}</p>}
      </section>
      <section>
        <h2>Custom reminders</h2>
        <form onSubmit={add}>
          <label>Remind me about<input required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label>Category<select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{['Assignment', 'Exam', 'Task', 'Appointment', 'Work', 'Other'].map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Date<input type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <label>Time<input type="time" required value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
          <button className="primary">Add reminder</button>
        </form>
        <p className="muted">Emails go out on the hour, so a 7:15 reminder arrives around 8:00.</p>
        {list.error && <p role="alert">{list.error}</p>}
        <ul>{list.rows.map((r) => (
          <li key={r.id}><span>{r.title}, {new Date(r.remind_at).toLocaleString('en-JM', { timeZone: 'America/Jamaica' })}{r.sent_at ? ' (sent)' : ''}</span>
            <button onClick={() => list.run(supabase.from('reminders').delete().eq('id', r.id))}>Delete</button></li>))}</ul>
      </section>
    </>
  );
}
