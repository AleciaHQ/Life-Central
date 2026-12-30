import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { celebrate } from '../components/Avatar';

// Jamaica is UTC-5 all year.
const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
function links(title: string, at: string) {
  const start = new Date(at);
  const range = `${stamp(start)}/${stamp(new Date(start.getTime() + 30 * 60e3))}`;
  const safe = title.replace(/[\\;,]/g, '\\$&').replace(/\n/g, ' ');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Life Central//EN', 'BEGIN:VEVENT', `UID:${stamp(start)}-${Math.random().toString(36).slice(2)}@lifecentral`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${range.split('/')[0]}`, `DTEND:${range.split('/')[1]}`, `SUMMARY:${safe}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${safe}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return { google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${range}`, apple: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}` };
}

export function Reminders() {
  const reminders = useRows<{ id: string; title: string; remind_at: string }>('reminders');
  const todos = useRows('home_items');
  const [f, setF] = useState({ title: '', date: todayISO(), time: '09:00', kind: 'Reminder' });
  const [result, setResult] = useState<{ title: string; at: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const pull = async (e: FormEvent) => {
    e.preventDefault();
    const title = f.title.trim();
    if (!title || busy) return;
    setBusy(true); setResult(null);
    const at = `${f.date}T${f.time}:00-05:00`;
    const ok = f.kind === 'Reminder'
      ? await reminders.run(supabase.from('reminders').insert({ title: title.slice(0, 200), remind_at: at }))
      : await todos.run(supabase.from('home_items').insert({ title, kind: 'Task', due_date: f.date, due_time: f.time }));
    if (!ok) return setBusy(false);
    setResult({ title, at });
    setChoose({ title, at });
    setBusy(false);
    setF((v) => ({ ...v, title: '' }));
    celebrate('Your reminder is saved.');
  };
  const [choose, setChoose] = useState<{ title: string; at: string } | null>(null);
  // Apple has no web address for new events: opening the event without "download" lets an iPhone show Add to Calendar.
  const openApple = (title: string, at: string) => {
    const data = decodeURIComponent(links(title, at).apple.split(',')[1]);
    window.location.href = URL.createObjectURL(new Blob([data], { type: 'text/calendar' }));
    setChoose(null);
  };
  const buttons = (title: string, at: string) => <button type="button" onClick={() => setChoose({ title, at })}>Add to phone calendar</button>;
  const when = (at: string) => new Date(at).toLocaleString('en-JM', { timeZone: 'America/Jamaica', dateStyle: 'medium', timeStyle: 'short' });

  return (
    <>
      <h1>Reminders</h1>
      <p className="muted">Save it here, then add it to your phone’s calendar.</p>
      <section>
        <form onSubmit={pull}>
          <label>What should I remember?<input required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <div className="row">
            <input type="date" aria-label="Date" required min="2026-01-01" max="2030-12-31" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
            <input type="time" aria-label="Time" required value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} />
            <select aria-label="Save as" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option>Reminder</option><option>To-do</option></select>
          </div>
          <button className="primary wide" disabled={busy || !f.title.trim()}>{busy ? 'Saving…' : `Save ${f.kind.toLowerCase()}`}</button>
        </form>
        {(reminders.error || todos.error) && <p role="alert">{reminders.error || todos.error}</p>}
        {result && <div className="center" role="status"><h2>{result.title}</h2><p>{when(result.at)}</p>{buttons(result.title, result.at)}<p className="muted">Choose a calendar and save the event to get the alert on your phone.</p></div>}
      </section>
      {choose && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Choose a calendar">
          <div className="center">
            <h2>Saved. Where should it remind you?</h2><p>{choose.title}<br />{when(choose.at)}</p>
            <a className="wheelopen wide" href={links(choose.title, choose.at).google} target="_blank" rel="noreferrer" onClick={() => setChoose(null)}>Google Calendar</a>
            <button className="primary wide" onClick={() => openApple(choose.title, choose.at)}>Apple Calendar</button>
            <button onClick={() => setChoose(null)}>Not now</button>
          </div>
        </div>
      )}
      <section>
        <h2>Saved reminders</h2>
        {!reminders.rows.length && <p className="muted">Nothing saved yet.</p>}
        <ul>{[...reminders.rows].sort((a, b) => a.remind_at.localeCompare(b.remind_at)).map((r) => (
          <li key={r.id}><span><b>{r.title}</b><br /><small className="muted">{when(r.remind_at)}</small>{buttons(r.title, r.remind_at)}</span>
            <button onClick={() => window.confirm('Delete here? Remove it from your phone calendar separately.') && reminders.run(supabase.from('reminders').delete().eq('id', r.id))}>Delete</button></li>))}</ul>
      </section>
    </>
  );
}
