import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { useEvents, CalendarView } from '../components/Events';

const add = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const show = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString('en-JM', { ...o, timeZone: 'UTC' });
const SLOTS = ['07:00', '09:00', '12:00', '15:00', '18:00', '20:00'];
const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');

function calendar(title: string, at: string) {
  const s = stamp(new Date(at)), e = stamp(new Date(Date.parse(at) + 30 * 60e3));
  const safe = title.replace(/[\\;,]/g, '\\$&');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Life Central//EN', 'BEGIN:VEVENT', `UID:${s}-${title.length}@lifecentral`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${s}`, `DTEND:${e}`, `SUMMARY:${safe}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${safe}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return { google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${s}/${e}`, apple: () => { window.location.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); } };
}

export function Reminders() {
  const reminders = useRows<{ id: string; title: string; remind_at: string }>('reminders');
  const [tab, setTab] = useState('New');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState('09:00');
  const [choose, setChoose] = useState<{ title: string; at: string } | null>(null);
  const events = useEvents([date]);
  const when = (at: string) => new Date(at).toLocaleString('en-JM', { timeZone: 'America/Jamaica', dateStyle: 'medium', timeStyle: 'short' });
  const save = async () => {
    const at = `${date}T${time}:00-05:00`;
    if (await reminders.run(supabase.from('reminders').insert({ title: title.trim(), remind_at: at }))) { setChoose({ title: title.trim(), at }); setTitle(''); }
  };
  const strip = (from: string) => (
    <div className="daystrip">{Array.from({ length: 7 }, (_, i) => add(from, i)).map((d) => <button key={d} aria-pressed={d === date} onClick={() => setDate(d)}><small>{show(d, { weekday: 'short' })}</small><b>{Number(d.slice(8))}</b></button>)}</div>
  );
  return (
    <>
      <h1>Reminders</h1>
      <div className="seg tabsel">{['New', 'Upcoming', 'Week'].map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'New' && (
        <section>
          <label>What should I remember?<input maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <div className="row between"><h2>Select date</h2><input type="date" aria-label="Date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></div>
          {strip(date)}
          <div className="row between"><h2>Pick a time</h2><input type="time" aria-label="Time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} /></div>
          <div className="slots">{SLOTS.map((s) => <button key={s} aria-pressed={time === s} onClick={() => setTime(s)}>{new Date(`2027-01-01T${s}Z`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })}</button>)}</div>
          <button className="primary wide" disabled={!title.trim()} onClick={save}>Confirm reminder ↗</button>
        </section>
      )}
      {tab === 'Upcoming' && (
        <>
          <CalendarView />
          <section>
            <h2>Coming up</h2>
            {!reminders.rows.length && <p className="muted">Nothing saved yet.</p>}
            <ul>{reminders.rows.filter((r) => Date.parse(r.remind_at) >= Date.now()).sort((a, b) => a.remind_at.localeCompare(b.remind_at)).map((r) => (
              <li key={r.id} className="upcoming"><span>🔔 <b>{r.title}</b><br /><small className="muted">{when(r.remind_at)}</small></span>
                <span><button onClick={() => setChoose({ title: r.title, at: r.remind_at })}>Add to phone</button><button aria-label={`Delete ${r.title}`} onClick={() => window.confirm('Delete here? Remove it from your phone calendar separately.') && reminders.run(supabase.from('reminders').delete().eq('id', r.id))}>✕</button></span></li>))}</ul>
          </section>
        </>
      )}
      {tab === 'Week' && (
        <section className="weekview">
          <div className="row between"><button onClick={() => setDate(add(date, -7))}>‹</button><h2>{show(date, { month: 'long', year: 'numeric' })}</h2><button onClick={() => setDate(add(date, 7))}>›</button></div>
          {strip(add(date, -new Date(date).getUTCDay()))}
          {!events.length && <p className="muted">A clear day.</p>}
          {events.map((e, i) => {
            const timed = /^\d\d:\d\d /.test(e.title);
            return <div key={i} className="agenda"><time>{timed ? e.title.slice(0, 5) : 'All day'}</time><p className={`pastel p${i % 3}`}><b>{timed ? e.title.slice(6) : e.title}</b><small>{e.kind}</small></p></div>;
          })}
        </section>
      )}
      {reminders.error && <p role="alert">{reminders.error}</p>}
      {choose && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Choose a calendar">
          <div className="center">
            <h2>Saved ✓ Where should it remind you?</h2><p>{choose.title}<br />{when(choose.at)}</p>
            <a className="wheelopen wide" href={calendar(choose.title, choose.at).google} target="_blank" rel="noreferrer" onClick={() => setChoose(null)}>Google Calendar</a>
            <button className="primary wide" onClick={() => { calendar(choose.title, choose.at).apple(); setChoose(null); }}>Apple Calendar</button>
            <button onClick={() => setChoose(null)}>Not now</button>
          </div>
        </div>
      )}
    </>
  );
}
