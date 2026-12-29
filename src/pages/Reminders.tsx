import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { celebrate } from '../components/Avatar';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const YEARS = ['2026', '2027', '2028', '2029', '2030'];

// A reel is a long strip that slides until the chosen value is in the window.
function Reel({ pool, value, turns, time }: { pool: string[]; value: string; turns: number; time: number }) {
  const strip = turns ? [...pool, ...pool, ...pool, ...pool, ...pool, value] : [value];
  return (
    <div className="reel">
      <div key={turns} style={{ ['--end' as string]: `${-(strip.length - 1) * 72}px`, animation: turns ? `reel ${time}s cubic-bezier(.18,.74,.2,1) both` : 'none' }}>
        {strip.map((s, i) => <span key={i}>{s}</span>)}
      </div>
    </div>
  );
}

function chime() {
  try {
    const ac = new AudioContext();
    [784, 988, 1319].forEach((f, i) => {
      const osc = ac.createOscillator(), gain = ac.createGain(), t = ac.currentTime + i * 0.11;
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.13, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      osc.connect(gain).connect(ac.destination);
      osc.start(t); osc.stop(t + 1.3);
    });
    setTimeout(() => ac.close(), 2000);
  } catch { /* sound is optional */ }
}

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
  const [turns, setTurns] = useState(0);
  const [result, setResult] = useState<{ title: string; at: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [y, m, d] = f.date.split('-');

  const pull = async (e: FormEvent) => {
    e.preventDefault();
    const title = f.title.trim();
    if (!title || busy) return;
    setBusy(true); setResult(null);
    const at = `${f.date}T${f.time}:00-05:00`;
    const ok = f.kind === 'Reminder'
      ? await reminders.run(supabase.from('reminders').insert({ title: title.slice(0, 200), remind_at: at }))
      : await todos.run(supabase.from('home_items').insert({ title, kind: 'Task', due_date: f.date }));
    if (!ok) return setBusy(false);
    setTurns((n) => n + 1);
    setTimeout(() => { setResult({ title, at }); setBusy(false); setF((v) => ({ ...v, title: '' })); chime(); celebrate('It’s locked in.'); }, 3200);
  };
  const buttons = (title: string, at: string) => {
    const url = links(title, at);
    return <div className="row"><a className="pill" href={url.google} target="_blank" rel="noreferrer">Google Calendar</a><a className="pill" href={url.apple} download="life-central-reminder.ics">Apple Calendar</a></div>;
  };
  const when = (at: string) => new Date(at).toLocaleString('en-JM', { timeZone: 'America/Jamaica', dateStyle: 'medium', timeStyle: 'short' });

  return (
    <>
      <h1>Lock it <em>in</em></h1>
      <p className="muted">Write it down, pull the lever, then add it to your phone’s calendar.</p>
      <section>
        <form onSubmit={pull}>
          <label>What should I remember?<input required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <div className="row">
            <input type="date" aria-label="Date" required min="2026-01-01" max="2030-12-31" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
            <input type="time" aria-label="Time" required value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} />
            <select aria-label="Save as" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option>Reminder</option><option>To-do</option></select>
          </div>
          <div className="slot">
            <p className="slot-title">DON’T FORGET</p>
            <div className="reels"><Reel pool={DAYS} value={d ?? '01'} turns={turns} time={2} /><Reel pool={MONTHS} value={MONTHS[Number(m) - 1] ?? 'JAN'} turns={turns} time={2.6} /><Reel pool={YEARS} value={y || '2027'} turns={turns} time={3.1} /></div>
            <button className={busy ? 'lever pulled' : 'lever'} disabled={busy || !f.title.trim()} aria-label="Pull the lever to save"><i /></button>
          </div>
          <p className="muted">{f.title.trim() ? 'Pull the lever →' : 'Type something first, then pull the lever.'}</p>
        </form>
        {(reminders.error || todos.error) && <p role="alert">{reminders.error || todos.error}</p>}
        {result && <div className="center" role="status"><h2>{result.title}</h2><p>{when(result.at)}</p>{buttons(result.title, result.at)}<p className="muted">Choose a calendar and save the event to get the alert on your phone.</p></div>}
      </section>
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
