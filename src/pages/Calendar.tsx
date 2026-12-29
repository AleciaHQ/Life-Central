import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows, type Slot, type Task } from '../lib/useRows';
import { Week } from '../components/Week';
import { Planner } from '../components/Planner';
import { Tasks } from '../components/Tasks';
import { todayISO, weekdayOf } from '../lib/date';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function Calendar() {
  const [day, setDay] = useState(todayISO);
  const [view, setView] = useState('Week');
  const [month, setMonth] = useState(() => todayISO().slice(0, 7));
  const tasks = useRows<Task>('tasks').rows;
  const slots = useRows<Slot>('timetable_entries');
  const [f, setF] = useState({ title: '', weekday: 6, start_time: '09:00', end_time: '11:00', location: '' });
  const [y, m] = month.split('-').map(Number);
  const shift = (n: number) => setMonth(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7));
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const dates = Array.from({ length }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
  const classes = slots.rows.filter((s) => s.weekday === weekdayOf(day)).sort((a, b) => a.start_time.localeCompare(b.start_time));
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (await slots.run(supabase.from('timetable_entries').insert(f))) setF({ ...f, title: '', location: '' });
  };
  return (
    <>
      <h1>Calendar</h1>
      <div className="row">{['Week', 'Month'].map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>)}</div>
      {view === 'Week' && <Week key={day} day={day} onPick={setDay} slots={slots.rows} />}
      {view === 'Month' && <>
      <div className="row"><button onClick={() => shift(-1)}>Previous</button><strong>{new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-JM', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</strong><button onClick={() => shift(1)}>Next</button></div>
      <div className="month">
        {DAYS.map((d) => <b key={d}>{d.slice(0, 3)}</b>)}
        {Array.from({ length: weekdayOf(dates[0]) }, (_, i) => <span key={i} />)}
        {dates.map((d) => {
          const due = tasks.some((t) => t.due_date === d && !t.completed_at);
          return <button key={d} aria-pressed={d === day} aria-label={d + (due ? ', has items due' : '')} onClick={() => setDay(d)}>{Number(d.slice(8))}{due ? ' •' : ''}</button>;
        })}
      </div>
      </>}
      <section>
        <h2>{DAYS[weekdayOf(day)]}, {day}</h2>
        <ul>{classes.map((s) => <li key={s.id}><span>{s.start_time.slice(0, 5)} to {s.end_time.slice(0, 5)}, {s.title} {s.location}</span><button onClick={() => window.confirm('Delete this weekly class?') && slots.run(supabase.from('timetable_entries').delete().eq('id', s.id))}>Delete</button></li>)}</ul>
        <Tasks key={day} date={day} />
      </section>
      <section>
        <h2>Add a weekly class</h2>
        <form onSubmit={add}>
          <label>Module<input required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label>Day<select value={f.weekday} onChange={(e) => setF({ ...f, weekday: Number(e.target.value) })}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label>
          <label>Starts<input type="time" required value={f.start_time} onChange={(e) => setF({ ...f, start_time: e.target.value })} /></label>
          <label>Ends<input type="time" required value={f.end_time} onChange={(e) => setF({ ...f, end_time: e.target.value })} /></label>
          <label>Location<input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></label>
          <button className="primary">Add class</button>
        </form>
        {slots.error && <p role="alert">{slots.error}</p>}
      </section>
      <Planner slots={slots.rows} />
    </>
  );
}
