import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO, isWeekend, hour } from '../lib/date';
import { useEvents } from './Events';
import { Mic } from './Mic';
import { Emoji } from './Emoji';
import { celebrate } from './Avatar';

const NUDGES = ['Small steps still move you forward.', 'Done is better than perfect.', 'Rest is part of the plan.', 'One thing at a time.', 'You have handled hard days before.'];
export const nudge = () => NUDGES[Math.floor(Date.parse(todayISO()) / 864e5) % NUDGES.length];

export function QuickAdd() {
  const tasks = useRows('tasks'), home = useRows('home_items'), notes = useRows('brain_dump_entries');
  const [text, setText] = useState('');
  const [kind, setKind] = useState('Task');
  const add = async (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    const ok = kind === 'Task' ? await tasks.run(supabase.from('tasks').insert({ title: t.slice(0, 200), due_date: todayISO() }))
      : kind === 'Shopping' ? await home.run(supabase.from('home_items').insert({ title: t, kind }))
      : await notes.run(supabase.from('brain_dump_entries').insert({ content: t }));
    if (ok) setText('');
  };
  return (
    <form className="row quick" onSubmit={add}>
      <input aria-label="Quick add" placeholder="＋ Add anything…" value={text} onChange={(e) => setText(e.target.value)} />
      <Mic onText={(t) => setText((v) => `${v} ${t}`.trim())} />
      <select aria-label="Add as" value={kind} onChange={(e) => setKind(e.target.value)}><option>Task</option><option>Shopping</option><option>Note</option></select>
      <button className="primary">Add</button>
      {(tasks.error || home.error || notes.error) && <p role="alert">That didn’t save. Please try again.</p>}
    </form>
  );
}

export function DayStrip() {
  const events = useEvents([todayISO()]).filter((e) => /^\d\d:\d\d /.test(e.title));
  const at = (h: number) => Math.min(100, Math.max(0, (h - 6) / 16 * 100));
  return (
    <section className="card strip">
      <h2>Your day</h2>
      <div className="track">
        {!isWeekend() && <span className="work" style={{ left: `${at(9)}%`, width: `${at(17) - at(9)}%` }}>Work</span>}
        <i className="nowline" style={{ left: `${at(hour())}%` }} />
        {events.map((e, i) => <span key={i} className="block" title={e.title} style={{ left: `${Math.min(78, at(Number(e.title.slice(0, 2)) + Number(e.title.slice(3, 5)) / 60))}%`, top: 34 + (i % 2) * 34 }}>{e.title}</span>)}
      </div>
      <div className="row between"><small>6 AM</small><small>10 AM</small><small>2 PM</small><small>6 PM</small><small>10 PM</small></div>
      {!events.length && <p>No classes or timed sessions today.</p>}
    </section>
  );
}

type Stat = { log_date: string; sleep_hours: number; me_minutes: number; vitamin_at: string | null };

export function Wellbeing() {
  const water = useRows<{ log_date: string; cups: number }>('water_logs');
  const stats = useRows<Stat>('day_stats');
  const tasks = useRows<any>('tasks').rows;
  const today = todayISO();
  const cups = water.rows.find((r) => r.log_date === today)?.cups ?? 0;
  const s = stats.rows.find((r) => r.log_date === today);
  const sleep = Number(s?.sleep_hours ?? 0), me = s?.me_minutes ?? 0;
  const mine = tasks.filter((t) => t.due_date === today);
  const done = mine.filter((t) => t.completed_at).length;
  const save = (v: Partial<Stat>) => stats.run(supabase.from('day_stats').upsert({ log_date: today, ...v }, { onConflict: 'user_id,log_date' }));
  const pour = async () => {
    const next = cups >= 8 ? 0 : cups + 1;
    if (await water.run(supabase.from('water_logs').upsert({ log_date: today, cups: next }, { onConflict: 'user_id,log_date' })) && next === 8) celebrate('Water goal reached!');
  };
  const rings: [string, string, number, string][] = [['Water', `${cups}/8`, cups / 8, '#6fd3ff'], ['Sleep', `${sleep}h`, sleep / 8, '#b99cff'], ['To-dos', `${done}/${mine.length}`, mine.length ? done / mine.length : 0, '#ff8fab'], ['Me time', `${me}m`, me / 30, '#ffd76a']];
  return (
    <div className="trio">
      <section className="card center">
        <button className="glass" onClick={pour} aria-label={`Water: ${cups} of 8 cups. Tap to ${cups >= 8 ? 'start again' : 'add one'}`}><i style={{ height: `${cups / 8 * 100}%` }} /></button>
        <p><b>{cups} of 8 cups</b><br /><small>Tap the glass</small></p>
      </section>
      <section className="card center">
        <button className={s?.vitamin_at ? 'vitamin taken' : 'vitamin'} onClick={() => save({ vitamin_at: s?.vitamin_at ? null : new Date().toISOString() })} aria-pressed={!!s?.vitamin_at} aria-label="Daily vitamin"><Emoji e="💊" size={72} /></button>
        <p><b>{s?.vitamin_at ? `Taken ${new Date(s.vitamin_at).toLocaleTimeString('en-JM', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Jamaica' })}` : 'Vitamin not taken'}</b><br /><small>{s?.vitamin_at ? 'Tap to undo' : 'Tap the pill'}</small></p>
      </section>
      <section className="card rings">
        <h2>Today’s rings</h2>
        <div className="row">{rings.map(([label, text, part, color]) => (
          <div key={label} className="center"><span className="glow" style={{ background: `conic-gradient(${color} ${Math.min(1, part) * 100}%, var(--line) 0)`, boxShadow: part >= 1 ? `0 0 18px ${color}` : 'none' }}><b>{text}</b></span><small>{label}</small></div>))}</div>
        <div className="row"><button onClick={() => save({ sleep_hours: sleep >= 12 ? 0 : sleep + 1 })}>+1h sleep</button><button onClick={() => save({ me_minutes: me + 10 })}>+10m me time</button><button onClick={() => save({ sleep_hours: 0, me_minutes: 0 })}>Reset</button></div>
      </section>
      {(water.error || stats.error) && <p role="alert">That didn’t save. Please try again.</p>}
    </div>
  );
}

const CATALOG: [string, [string, string][]][] = [
  ['Food', [['🥛', 'Milk'], ['🥚', 'Eggs'], ['🍞', 'Bread'], ['🍚', 'Rice'], ['🍗', 'Chicken'], ['🥩', 'Meat'], ['🥓', 'Bacon'], ['🐟', 'Fish'], ['🧀', 'Cheese'], ['🧈', 'Butter'], ['🍝', 'Pasta'], ['🥫', 'Tinned food'], ['🧂', 'Salt'], ['🍯', 'Honey'], ['☕', 'Coffee'], ['🧃', 'Juice']]],
  ['Fruit and vegetables', [['🍌', 'Bananas'], ['🍎', 'Apples'], ['🍊', 'Oranges'], ['🍅', 'Tomatoes'], ['🥔', 'Potatoes'], ['🧅', 'Onions'], ['🧄', 'Garlic'], ['🥕', 'Carrots'], ['🥬', 'Greens'], ['🌽', 'Corn']]],
  ['Toiletries and cleaning', [['🧼', 'Soap'], ['🪥', 'Toothbrush'], ['🦷', 'Toothpaste'], ['🧴', 'Shampoo and lotion'], ['🧻', 'Toilet paper'], ['🪒', 'Razor'], ['🧺', 'Detergent'], ['🧽', 'Sponge'], ['🧹', 'Broom']]],
];
const ALL = CATALOG.flatMap(([, list]) => list);

export function Shelf() {
  const items = useRows<{ id: string; name: string; icon: string; low: boolean }>('pantry');
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [editing, setEditing] = useState(false);
  const mark = (id: string, low: boolean) => items.run(supabase.from('pantry').update({ low }).eq('id', id));
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim() && await items.run(supabase.from('pantry').insert({ name: name.trim(), icon: icon.trim() || (ALL.find(([, n]) => n.toLowerCase() === name.trim().toLowerCase())?.[0] ?? '🛒') }))) { setName(''); setIcon(''); }
  };
  return (
    <section className="card">
      <div className="row between"><h2>Running low</h2><button aria-pressed={editing} onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit list'}</button></div>
      {editing && <p className="muted">Tap an item to take it off your list.</p>}
      <details open={!items.loading && !items.rows.length}>
        <summary>Choose items to keep an eye on</summary>
        {CATALOG.map(([group, list]) => (
          <div key={group}><p><b>{group}</b></p>
            <div className="shelf">{list.filter(([, n]) => !items.rows.some((i) => i.name === n)).map(([icon, n]) => <button key={n} onClick={() => items.run(supabase.from('pantry').insert({ icon, name: n }))}><Emoji e={icon} size={40} />{n}</button>)}</div>
          </div>))}
      </details>
      <div className="shelf">{items.rows.map((i) => <button key={i.id} aria-pressed={i.low} onClick={() => editing ? items.run(supabase.from('pantry').delete().eq('id', i.id)) : mark(i.id, !i.low)}><Emoji e={i.icon} />{i.name}{editing ? <em>✕</em> : i.low && <em>LOW</em>}</button>)}</div>
      <div className="tobuy">
        <h2>To buy</h2>
        {items.rows.filter((i) => i.low).map((i) => <label key={i.id} className="check"><input type="checkbox" checked={false} onChange={() => mark(i.id, false)} />{i.name}</label>)}
        <small>Tap an item above when it runs low. Tick it once it’s home.</small>
      </div>
      <form className="row" onSubmit={add}><input className="pick" aria-label="Emoji" placeholder="🙂" maxLength={8} value={icon} onChange={(e) => setIcon(e.target.value)} /><input aria-label="New item" placeholder="Another item" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /><button>Add</button></form>
      {items.error && <p role="alert">{items.error}</p>}
    </section>
  );
}

export function WeekYou() {
  const water = useRows<any>('water_logs').rows, stats = useRows<any>('day_stats').rows, tasks = useRows<any>('tasks').rows;
  const from = new Date(Date.parse(todayISO()) - 6 * 864e5).toISOString().slice(0, 10);
  const week = stats.filter((r) => r.log_date >= from);
  return (
    <section className="card">
      <h2>This week, <em>you</em></h2>
      <p>💧 Drank {water.filter((r) => r.log_date >= from).reduce((a, r) => a + r.cups, 0)} cups of water</p>
      <p>🌙 Noted your sleep {week.filter((r) => r.sleep_hours > 0).length} nights</p>
      <p>✅ Checked off {tasks.filter((t) => t.completed_at && t.completed_at >= from).length} things</p>
      <p>✨ Took {week.reduce((a, r) => a + r.me_minutes, 0)} minutes for yourself</p>
      <small>All of it counts.</small>
    </section>
  );
}
