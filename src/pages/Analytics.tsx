import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { QuickAdd, DayStrip, Wellbeing, Shelf, WeekYou, nudge } from '../components/Today';
import { HomeTop } from '../components/HomeTop';
import { Report } from '../components/Report';
import { Mood, HabitCards, Due, Side } from '../components/Dash';
import { todayISO, weekdayOf, greeting, today } from '../lib/date';

// King James Version only. Explanations are kept separate from scripture.
const VERSES = [
  ['Psalm 118:24', 'This is the day which the LORD hath made; we will rejoice and be glad in it.', 'A psalm of thanksgiving, sung after God brought deliverance.', 'Today itself is a gift from God, and joy can be a choice we make in it.', 'Name one thing you are thankful for before you start.'],
  ['Proverbs 3:5-6', 'Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.', 'Wisdom given as a father’s advice to his son.', 'Do not rely only on your own reasoning. Include God in every part of life and trust him to guide you.', 'Before one decision today, pause and pray about it.'],
  ['Matthew 6:34', 'Take therefore no thought for the morrow: for the morrow shall take thought for the things of itself. Sufficient unto the day is the evil thereof.', 'Part of the Sermon on the Mount, where Jesus teaches about worry.', '“Take no thought” means do not be anxious. Planning is fine, but carrying tomorrow’s fear today only weighs you down.', 'Write tomorrow’s worry in Brain Dump, then return to today’s task.'],
  ['Isaiah 41:10', 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.', 'God speaking to Israel, a people facing exile and fear.', 'The comfort rests on who is with you. God promises presence, strength and help.', 'When you feel overwhelmed, read the verse again slowly.'],
  ['Matthew 11:28', 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', 'Jesus speaking to people weighed down by heavy religious burdens. He goes on to offer his yoke.', 'You do not have to earn your way to him. Bring your tiredness as it is.', 'Set aside a short time to rest without guilt.'],
  ['Galatians 6:9', 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.', 'Paul writing to churches in Galatia about caring for one another.', 'Good work is like sowing seed. The harvest comes later, so do not give up.', 'Take one small step on something that feels slow.'],
  ['1 Peter 5:7', 'Casting all your care upon him; for he careth for you.', 'Written to believers who were suffering, right after a call to humility.', 'Handing God your worries is an act of trust, because he cares about you personally.', 'Name one care and give it to him in prayer.'],
];
const AREAS = [['tasks', 'Tasks', 'var(--accent)'], ['brain_dump_entries', 'Brain Dump', 'color-mix(in srgb, var(--accent) 45%, var(--ink))'], ['assessments', 'School', 'color-mix(in srgb, var(--accent) 45%, #fff)'], ['habit_logs', 'Habits', 'color-mix(in srgb, var(--accent) 70%, #000)'], ['fitness_logs', 'Health', 'color-mix(in srgb, var(--accent) 25%, #fff)'], ['home_items', 'To-do', 'color-mix(in srgb, var(--ink) 75%, #fff)'], ['study_sessions', 'Planned sessions', 'color-mix(in srgb, var(--accent) 60%, #f2a65a)']];
const RANGES = { Daily: 1, Weekly: 7, Monthly: 30 };

export function Analytics() {
  const [name, setName] = useState('');
  useEffect(() => { supabase.from('profiles').select('display_name').maybeSingle().then(({ data }) => setName(data?.display_name ?? '')); }, []);
  const [range, setRange] = useState<keyof typeof RANGES>('Daily');
  const data = AREAS.map(([table]) => useRows<{ created_at: string }>(table).rows);
  const now = todayISO();
  const from = new Date(Date.parse(now) - (RANGES[range] - 1) * 864e5).toISOString().slice(0, 10);
  const day = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Jamaica' }).format(new Date(iso));
  const counts = data.map((rows) => rows.filter((r) => day(r.created_at) >= from).length);
  const total = counts.reduce((a, b) => a + b, 0);
  const late = (data[0] as any[]).filter((t) => !t.completed_at && t.due_date && t.due_date < now).length;
  let at = 0;
  const pie = counts.map((c, i) => `${AREAS[i][2]} ${at}% ${(at += total ? c / total * 100 : 0)}%`).join(',');
  const [ref, text, context, meaning, step] = VERSES[(Math.floor(Date.parse(now) / 864e5) + weekdayOf(now) * 0) % VERSES.length];
  return (
    <>
      <div className="dash"><div>
      <div className="greet">
        <span className="pill">📅 {today()}</span>
        <h1>{greeting()}{name && <>, <em>{name}</em></>}</h1>
        <p className="nudgeline">✦ {nudge()} {!name && <a href="#settings">Add your name</a>}</p>
        <a className="pill" href="#settings">🎨 Change theme</a>
        <a className="datecard" href="#calendar">
          <span>{new Date(now).toLocaleDateString('en-JM', { weekday: 'short', timeZone: 'UTC' })}</span>
          <strong>{new Date(now).toLocaleDateString('en-JM', { day: 'numeric', month: 'long', timeZone: 'UTC' })}</strong>
          <em>Open calendar <i>›</i></em>
        </a>
        <QuickAdd />
      </div>
      <HomeTop verse={text} reference={ref} />
      <DayStrip />
      <Wellbeing />
      <div className="duo"><Mood /><HabitCards /></div>
      <div className="duo">
      <section className="hero"><h2>About today’s verse</h2><h3>Background</h3><p>{context}</p><h3>What it means</h3><p>{meaning}</p><h3>Try this today</h3><p>{step}</p></section>
      <Due />
      </div>
      {late > 0 && <section><p>{`${late} overdue ${late === 1 ? 'task is' : 'tasks are'} waiting. Start with just one.`}</p></section>}
      <div className="duo"><Shelf /><WeekYou /></div>
      <section>
        <h2>Your activity</h2>
        <div className="row">{Object.keys(RANGES).map((r) => <button key={r} aria-pressed={r === range} onClick={() => setRange(r as keyof typeof RANGES)}>{r}</button>)}</div>
        {total ? <div className="pie" role="img" aria-label="Share of items added by section" style={{ background: `conic-gradient(${pie})` }}>{counts.map((c, i) => { if (!c) return null; const mid = (counts.slice(0, i).reduce((a, b) => a + b, 0) + c / 2) / total * 2 * Math.PI; return <span key={i} style={{ left: `${50 + 32 * Math.sin(mid)}%`, top: `${50 - 32 * Math.cos(mid)}%` }}>{Math.round(c / total * 100)}%</span>; })}</div> : <p className="muted">Nothing added in this period yet.</p>}
        <ul>{AREAS.map(([t, label, color], i) => <li key={t}><span><i className="dot" style={{ background: color }} />{label}</span><b>{counts[i]} ({total ? Math.round(counts[i] / total * 100) : 0}%)</b></li>)}</ul>
        <p className="muted">Counts entries you added. Weekly is the last 7 days, monthly the last 30.</p>
      </section>
      <Report />
      </div>
      <Side />
      </div>
    </>
  );
}
