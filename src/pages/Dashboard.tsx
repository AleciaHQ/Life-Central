import { useEffect, useState } from 'react';
import { BrainDump } from '../components/BrainDump';
import { checkConnection } from '../lib/supabase';
import { Tasks } from '../components/Tasks';
import { useRows, type Goal, type Slot, type Task } from '../lib/useRows';
import { greeting, isWeekend, today, todayISO, weekdayOf } from '../lib/date';

export function Dashboard() {
  const [online, setOnline] = useState<boolean | null>(null);
  useEffect(() => { checkConnection().then(setOnline); }, []);
  const work = !isWeekend();
  const goals = useRows<Goal>('goals').rows;
  const tasks = useRows<Task>('tasks').rows;
  const slots = useRows<Slot>('timetable_entries').rows;
  const now = todayISO();
  const soon = new Date(Date.parse(now) + 14 * 864e5).toISOString().slice(0, 10);
  const deadlines = [
    ...tasks.filter((t) => !t.completed_at && t.due_date && t.due_date > now && t.due_date <= soon).map((t) => ({ id: t.id, title: t.title, date: t.due_date! })),
    ...goals.filter((g) => !g.completed_at && g.deadline && g.deadline >= now && g.deadline <= soon).map((g) => ({ id: g.id, title: g.title, date: g.deadline! })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const done = goals.filter((g) => g.completed_at).length;

  return (
    <>
      <h1>{greeting()}</h1>
      <p className="muted">{today()}</p>

      <section>
        <h2>{work ? 'Your time today' : 'The weekend is open'}</h2>
        <div className="ribbon" aria-hidden="true">
          {work ? <><i style={{ flex: 3 }} /><i className="busy" style={{ flex: 8 }} /><i style={{ flex: 5 }} /></> : <i style={{ flex: 1 }} />}
        </div>
        <p>{work ? 'Work is 9 a.m. to 5 p.m. Before and after are yours to plan.' : 'No work hours today. Leave room for study and rest.'}</p>
      </section>

      <div className="grid">
        <section><h2>Brain Dump</h2><BrainDump limit={3} /></section>
        <div>
          <section><h2>Priorities</h2><Tasks /></section>
          <section><h2>Today’s classes</h2>{slots.filter((x) => x.weekday === weekdayOf(now)).map((x) => <p key={x.id}>{x.start_time.slice(0, 5)} {x.title}</p>)}<a href="#calendar">Open calendar</a></section>
          <section><h2>Next 14 days</h2>{deadlines.length ? deadlines.map((d) => <p key={d.id}>{d.date}: {d.title}</p>) : <p className="muted">No deadlines in this period.</p>}</section>
          <section><h2>Goal progress</h2><progress value={done} max={goals.length || 1} /><p>{done} of {goals.length} completed</p><a href="#goals">Open Redirection 2027</a></section>
        </div>
      </div>
      <p className="muted" role="status">
        {online === null ? 'Checking Supabase connection' : online ? 'Supabase connected' : 'Supabase unreachable. Check your internet connection.'}
      </p>
    </>
  );
}
