import { useState } from 'react';
import { useRows } from '../lib/useRows';
import { Countdown } from '../components/Countdown';
import { Report } from '../components/Report';
import { Avatar } from '../components/Avatar';
import { Tasks } from '../components/Tasks';
import { todayISO, weekdayOf, greeting, today } from '../lib/date';

// King James Version only. Explanations are kept separate from scripture.
const VERSES = [
  ['Psalm 118:24', 'This is the day which the LORD hath made; we will rejoice and be glad in it.', 'A song of thanks for God’s deliverance. Look for one good thing in today.'],
  ['Proverbs 3:5-6', 'Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.', 'Advice to rely on God for direction. Bring today’s decisions to him.'],
  ['Matthew 6:34', 'Take therefore no thought for the morrow: for the morrow shall take thought for the things of itself. Sufficient unto the day is the evil thereof.', 'Jesus is speaking about anxious worry. Give today your attention.'],
  ['Isaiah 41:10', 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.', 'God reassures Israel of his presence and help. It is a comfort many draw on when afraid.'],
  ['Matthew 11:28', 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', 'Jesus invites the weary to him. Rest is welcome, not a failure.'],
  ['Galatians 6:9', 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.', 'Paul encourages believers to keep doing good. Small faithful steps count.'],
  ['1 Peter 5:7', 'Casting all your care upon him; for he careth for you.', 'Part of a call to humility before God: hand him your worries.'],
];
const AREAS = [['tasks', 'Tasks', '#8c6d24'], ['brain_dump_entries', 'Brain Dump', '#2f7d6d'], ['assessments', 'School', '#5b6bb0'], ['habit_logs', 'Habits', '#b0563f'], ['fitness_logs', 'Health', '#4d8a3d'], ['home_items', 'To-do', '#a67c99'], ['study_sessions', 'Planned sessions', '#8a5a8c']];
const RANGES = { Daily: 1, Weekly: 7, Monthly: 30 };

export function Analytics() {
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
  const [ref, text, note] = VERSES[(Math.floor(Date.parse(now) / 864e5) + weekdayOf(now) * 0) % VERSES.length];
  return (
    <>
      <h1>{greeting()}</h1>
      <p className="muted">{today()}</p>
      <section className="hero"><h2>{ref} (KJV)</h2><blockquote>{text}</blockquote><p className="muted">{note}</p><Avatar mood="explaining" /></section>
      {late > 0 && <section><Avatar mood="sad" say={`${late} overdue ${late === 1 ? 'task is' : 'tasks are'} waiting. Start with just one.`} /></section>}
      <Countdown />
      <section>
        <h2>Your activity</h2>
        <div className="row">{Object.keys(RANGES).map((r) => <button key={r} aria-pressed={r === range} onClick={() => setRange(r as keyof typeof RANGES)}>{r}</button>)}</div>
        {total ? <div className="pie" role="img" aria-label="Share of items added by section" style={{ background: `conic-gradient(${pie})` }} /> : <p className="muted">Nothing added in this period yet.</p>}
        <ul>{AREAS.map(([t, label, color], i) => <li key={t}><span><i className="dot" style={{ background: color }} />{label}</span><b>{counts[i]}</b></li>)}</ul>
        <p className="muted">Counts entries you added. Weekly is the last 7 days, monthly the last 30.</p>
      </section>
      <Report />
      <section><h2>Sort out today</h2><Tasks /></section>
    </>
  );
}
