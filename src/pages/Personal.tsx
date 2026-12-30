import { useState, type FormEvent } from 'react';
import { Bars, Water, WaterWeek } from '../components/Trackers';
import { celebrate } from '../components/Avatar';
import { Emoji } from '../components/Emoji';
import { Line, Pie } from '../components/Charts';
import { Meals } from '../components/Meals';
import { Records } from '../components/Records';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';

type Habit = { id: string; name: string; routine: string; target: number };
type Log = { id: string; habit_id: string; log_date: string };

const back = (iso: string, n: number) => new Date(Date.parse(iso) - n * 864e5).toISOString().slice(0, 10);

export function Habits() {
  const habits = useRows<Habit>('habits');
  const logs = useRows<Log>('habit_logs');
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🌱');
  const [routine, setRoutine] = useState('Morning');
  const today = todayISO();
  const has = (id: string, day: string) => logs.rows.some((l) => l.habit_id === id && l.log_date === day);
  const done = (day: string) => habits.rows.filter((h) => has(h.id, day)).length;
  const percent = (n: number) => habits.rows.length ? Math.round(n / habits.rows.length * 100) : 0;
  const streak = (id: string) => {
    let n = has(id, today) ? 0 : 1;
    let count = 0;
    while (has(id, back(today, n))) { count++; n++; }
    return count;
  };
  const toggle = async (id: string, on: boolean, day = today) => {
    const ok = await logs.run(on
      ? supabase.from('habit_logs').insert({ habit_id: id, log_date: day })
      : supabase.from('habit_logs').delete().eq('habit_id', id).eq('log_date', day));
    if (ok && on && day === today) celebrate('Habit complete.');
  };
  const ideas = ['🏃 Exercise', '📖 Read more', '🙏 Pray', '📵 Digital detox', '😴 Sleep on time', '🥗 Eat vegetables', '🧘 Stretch', '📚 Study'].filter((i) => !habits.rows.some((h) => h.name === i));
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim() && await habits.run(supabase.from('habits').insert({ name: `${icon || '🌱'} ${name.trim()}`, routine }))) setName('');
  };
  return (
    <>
      <div className="hero">
        <h1>Habits</h1>
        <p className="big">{percent(done(today))}%</p>
        <p>{done(today)} of {habits.rows.length} done today</p>
      </div>
      <Water />
      <WaterWeek />
      <p><a className="pill" href="#books">📚 Open my bookshelf</a></p>
      <section>
        <h2>Suggested habits</h2>
        <div className="row">{ideas.map((i) => <button key={i} onClick={() => habits.run(supabase.from('habits').insert({ name: i, routine }))}>{i}</button>)}</div>
        <p className="muted">Tap one to add it to your {routine.toLowerCase()} routine. Change the routine in New habit below.</p>
      </section>
      <section>
        <h2>Last 7 days</h2>
        <div className="bars">{[6, 5, 4, 3, 2, 1, 0].map((n) => {
          const day = back(today, n);
          const value = percent(done(day));
          return <div key={day}><div className="bar" role="img" aria-label={`${day}: ${value}%`}><i style={{ height: `${value}%` }} /></div><small>{new Date(day).toLocaleDateString('en-JM', { weekday: 'short', timeZone: 'UTC' })}</small></div>;
        })}</div>
      </section>
      {['Morning', 'Afternoon', 'Evening'].map((r) => {
        const list = habits.rows.filter((h) => h.routine === r);
        return list.length > 0 && (
          <section key={r} className={`routine ${r}`}>
            <h2>{r}</h2>
            <div className="tracker">{list.map((h) => {
              const on = has(h.id, today);
              const [first, ...rest] = h.name.split(' ');
              const emoji = /\p{Extended_Pictographic}/u.test(first) ? first : '🌱';
              const label = emoji === first ? rest.join(' ') : h.name;
              const week = [6, 5, 4, 3, 2, 1, 0].map((n) => back(today, n));
              const count = week.filter((d) => has(h.id, d)).length;
              return (
                <article key={h.id}>
                  <div className="row between">
                    <button className={on ? 'emoji on' : 'emoji'} aria-pressed={on} aria-label={label} onClick={() => toggle(h.id, !on)}><Emoji e={emoji} size={44} /></button>
                    <span className="grow"><b>{label}</b><small className="muted">{streak(h.id)} day streak</small></span>
                    <span><small>{count}/{h.target} this week</small><progress value={count} max={h.target} /></span>
                  </div>
                  <div className="days">{week.map((d) => <button key={d} aria-pressed={has(h.id, d)} aria-label={`${label}, ${d}`} onClick={() => toggle(h.id, !has(h.id, d), d)}><small>{new Date(d).toLocaleDateString('en-JM', { weekday: 'narrow', timeZone: 'UTC' })}</small>{Number(d.slice(8))}</button>)}</div>
                  <div className="row between">
                    <label className="goal">Days a week<select value={h.target} onChange={(e) => habits.run(supabase.from('habits').update({ target: Number(e.target.value) }).eq('id', h.id))}>{[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n}>{n}</option>)}</select></label>
                    <button className="quiet" onClick={() => window.confirm('Delete this habit and its history?') && habits.run(supabase.from('habits').delete().eq('id', h.id))}>Delete</button>
                  </div>
                </article>
              );
            })}</div>
          </section>
        );
      })}
      <section>
        <h2>New habit</h2>
        <form onSubmit={add}>
          <input aria-label="Habit name" placeholder="e.g. Digital detox" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
          <label>Or type any emoji from your keyboard<input className="pick" maxLength={8} value={icon} onChange={(e) => setIcon(e.target.value.trim())} /></label>
          <div className="row">{['🌱', '💧', '📖', '🏃', '🙏', '📵', '😴', '🥗', '🧘', '📚', '🧹', '🎨'].map((i) => <button type="button" key={i} aria-label={`Emoji ${i}`} aria-pressed={icon === i} onClick={() => setIcon(i)}><Emoji e={i} size={32} /></button>)}</div>
          <div className="row"><select aria-label="Routine" value={routine} onChange={(e) => setRoutine(e.target.value)}><option>Morning</option><option>Afternoon</option><option>Evening</option></select><button disabled={!name.trim()}>Add habit</button></div>
        </form>
        {(habits.error || logs.error) && <p role="alert">{habits.error || logs.error}</p>}
      </section>
    </>
  );
}

export const Health = () => (
  <>
    <h1>Health</h1>
    <Meals />
    <Water />
    <Records table="fitness_logs" title="Activity log" summary={(rows) => {
      const days = [6, 5, 4, 3, 2, 1, 0].map((n) => back(todayISO(), n));
      const minutes = (d: string) => rows.filter((r) => r.log_date === d).reduce((a, r) => a + (r.minutes ?? 0), 0);
      const week = days.reduce((a, d) => a + minutes(d), 0);
      return <><p><strong>{week}</strong> active minutes and <strong>{days.filter((d) => rows.some((r) => r.log_date === d)).length}</strong> active days in the last 7 days.</p><Bars title="Minutes per day" data={days.map((d) => [d.slice(5), minutes(d)])} /><Line data={days.map((d) => [d.slice(5), minutes(d)])} /></>;
    }} fields={[['activity', 'Activity', 'text', true], ['log_date', 'Date', 'date', true], ['minutes', 'Minutes', 'number'], ['weight', 'Weight (optional)', 'number']]} />
  </>
);

export const Home = () => (
  <>
    <h1>To-do</h1>
    <Records table="home_items" title="Tasks, shopping and errands" fields={[['title', 'Item', 'text', true], ['kind', 'Type', ['Task', 'Shopping', 'Maintenance', 'Errand', 'Project']], ['due_date', 'Date', 'date'], ['due_time', 'Time (empty means all day)', 'time'], ['status', 'Status', ['To do', 'In progress', 'Done']]]} />
  </>
);

export const Reset = () => (
  <>
    <h1>Weekly Reset</h1>
    <p className="muted">A Sunday check-in. Answer what you want and skip the rest.</p>
    <Records table="weekly_reviews" title="Reviews" fields={[['week_of', 'Week of', 'date', true], ['accomplished', 'What did I accomplish?', 'text'], ['unfinished', 'What did I not complete?', 'text'], ['learned', 'What did I learn?', 'text'], ['challenged', 'What challenged me?', 'text'], ['attention', 'What needs more attention?', 'text'], ['grateful', 'What am I grateful for?', 'text'], ['priorities', 'Priorities for next week', 'text']]} />
    <p><a href="#calendar">Plan the weekend in Calendar</a></p>
  </>
);

export const Achievements = () => (
  <>
    <h2>Other wins I add myself</h2>
    <Records table="achievements" title="Things to celebrate" summary={(rows) => <><p><strong>{rows.length}</strong> in total, <strong>{rows.filter((r) => r.achieved_on?.startsWith(todayISO().slice(0, 7))).length}</strong> this month.</p><Pie data={['School', 'Work', 'Health', 'Home', 'Personal'].map((a) => [a, rows.filter((r) => r.area === a).length])} /><Bars title="By area" data={['School', 'Work', 'Health', 'Home', 'Personal'].map((a) => [a, rows.filter((r) => r.area === a).length])} /></>} fields={[['title', 'Achievement', 'text', true], ['area', 'Area', ['School', 'Work', 'Health', 'Home', 'Personal']], ['achieved_on', 'Date', 'date'], ['note', 'Note', 'text']]} />
  </>
);
