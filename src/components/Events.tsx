import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows, type Slot } from '../lib/useRows';
import { todayISO, weekdayOf } from '../lib/date';
import { Tasks } from './Tasks';

const COLORS: Record<string, string> = { Class: '#5856d6', Task: '#007aff', Exam: '#ff3b30', Assignment: '#ff9500', 'To-do': '#34a853', Reminder: '#af52de', Health: '#00a7b5', Achievement: '#c99700', 'Study session': '#ff2d75', Review: '#8e8e93', Countdown: '#a2673f' };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const add = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
type Event = { date: string; kind: string; title: string };

export function useEvents(dates: string[]): Event[] {
  const src = (t: string) => useRows<any>(t).rows;
  const tasks = src('tasks'), work = src('assessments'), home = src('home_items'), rem = src('reminders'), fit = src('fitness_logs'), wins = src('achievements'), study = src('study_sessions'), reviews = src('weekly_reviews'), classes = src('timetable_entries'), profile = src('profiles');
  const e = (date: string | null, kind: string, title: string, time?: string | null) => ({ date: date ?? '', kind, title: time ? `${time.slice(0, 5)} ${title}` : title });
  const x = profile[0]?.extras ?? {};
  const all = [
    ...tasks.map((r) => e(r.due_date, 'Task', r.title, r.due_time)),
    ...work.map((r) => e(r.due_date, r.kind, `${r.due_time ? r.due_time.slice(0, 5) + ' ' : ''}${r.title}`)),
    ...home.map((r) => e(r.due_date, 'To-do', r.title, r.due_time)),
    ...rem.map((r) => e(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Jamaica' }).format(new Date(r.remind_at)), 'Reminder', r.title, new Date(r.remind_at).toLocaleTimeString('en-GB', { timeZone: 'America/Jamaica' }))),
    ...fit.map((r) => e(r.log_date, 'Health', r.activity)),
    ...wins.map((r) => e(r.achieved_on, 'Achievement', r.title)),
    ...study.map((r) => e(r.session_date, 'Study session', `${r.start_time.slice(0, 5)} ${r.title}`)),
    ...reviews.map((r) => e(r.week_of, 'Review', 'Weekly reset')),
    e(x.countdown, 'Countdown', x.label || 'Countdown'),
    ...dates.flatMap((d) => classes.filter((c) => c.weekday === weekdayOf(d)).sort((a, b) => a.start_time.localeCompare(b.start_time)).map((c) => e(d, 'Class', `${c.start_time.slice(0, 5)} ${c.title}`))),
  ];
  // All-day entries first, then by time.
  const clock = (t: string) => (/^\d\d:\d\d /.test(t) ? t.slice(0, 5) : '');
  return all.filter((v) => dates.includes(v.date)).sort((a, b) => clock(a.title).localeCompare(clock(b.title)));
}

export function Chip({ ev }: { ev: Event }) {
  const timed = /^\d\d:\d\d /.test(ev.title);
  const clock = timed ? new Date(`2027-01-01T${ev.title.slice(0, 5)}:00Z`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }) : 'All day';
  return (
    <div className="agenda">
      <time>{clock}</time>
      <p className="chip" style={{ borderColor: COLORS[ev.kind], background: `${COLORS[ev.kind]}1f` }}><small style={{ color: COLORS[ev.kind] }}>{ev.kind}</small>{timed ? ev.title.slice(6) : ev.title}</p>
    </div>
  );
}

export function CalendarView() {
  const [view, setView] = useState('Month');
  const [day, setDay] = useState(todayISO);
  const [y, m] = day.split('-').map(Number);
  const first = view === 'Month' ? `${day.slice(0, 7)}-01` : add(day, -weekdayOf(day));
  const length = view === 'Month' ? new Date(Date.UTC(y, m, 0)).getUTCDate() : 7;
  const dates = Array.from({ length }, (_, i) => add(first, i));
  const events = useEvents(dates);
  const on = (d: string) => events.filter((e) => e.date === d);
  const move = (n: number) => setDay(view === 'Week' ? add(day, 7 * n) : new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10));
  return (
    <section>
      <div className="row between">
        <h2>{new Date(day).toLocaleDateString('en-JM', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h2>
        <div className="seg">{['Week', 'Month'].map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>)}</div>
        <div className="seg"><button onClick={() => move(-1)} aria-label="Previous">‹</button><button onClick={() => setDay(todayISO())}>Today</button><button onClick={() => move(1)} aria-label="Next">›</button></div>
      </div>
      <div className={view === 'Month' ? 'month' : 'week'}>
        {view === 'Month' && DAYS.map((d) => <small key={d}>{d.slice(0, 3)}</small>)}
        {view === 'Month' && Array.from({ length: weekdayOf(first) }, (_, i) => <span key={i} />)}
        {dates.map((d) => (
          <div key={d} className="col">
            <button className={d === todayISO() ? 'today' : ''} aria-pressed={d === day} aria-label={`${d}, ${on(d).length} items`} onClick={() => setDay(d)}>
              {view === 'Week' ? `${DAYS[weekdayOf(d)].slice(0, 3)} ` : ''}{Number(d.slice(8))}
              {view === 'Month' && <span className="dots">{[...new Set(on(d).map((e) => e.kind))].slice(0, 4).map((k) => <i key={k} style={{ background: COLORS[k] }} />)}</span>}
            </button>
            {view === 'Week' && on(d).map((e, i) => <Chip key={i} ev={e} />)}
          </div>))}
      </div>
      <div className="legend">{Object.entries(COLORS).map(([k, c]) => <small key={k}><i className="dot" style={{ background: c }} />{k}</small>)}</div>
      <h2>{new Date(day).toLocaleDateString('en-JM', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}</h2>
      {on(day).map((e, i) => <Chip key={i} ev={e} />)}
      <Tasks key={day} date={day} />
    </section>
  );
}

export function ClassForm() {
  const slots = useRows<Slot>('timetable_entries');
  const [f, setF] = useState({ title: '', weekday: 6, start_time: '09:00', end_time: '11:00', location: '' });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await slots.run(supabase.from('timetable_entries').insert(f))) setF({ ...f, title: '', location: '' });
  };
  return (
    <section>
      <h2>Add a class to your timetable</h2>
      <form onSubmit={submit}>
        <label>Module<input required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <label>Day<select value={f.weekday} onChange={(e) => setF({ ...f, weekday: Number(e.target.value) })}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label>
        <label>Starts<input type="time" required value={f.start_time} onChange={(e) => setF({ ...f, start_time: e.target.value })} /></label>
        <label>Ends<input type="time" required value={f.end_time} onChange={(e) => setF({ ...f, end_time: e.target.value })} /></label>
        <label>Room<input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></label>
        <button className="primary">Add class</button>
      </form>
      {slots.error && <p role="alert">{slots.error}</p>}
      <ul>{slots.rows.map((s) => <li key={s.id}><span>{DAYS[s.weekday]} {s.start_time.slice(0, 5)}, {s.title}</span><button onClick={() => window.confirm('Delete this class?') && slots.run(supabase.from('timetable_entries').delete().eq('id', s.id))}>Delete</button></li>)}</ul>
    </section>
  );
}
