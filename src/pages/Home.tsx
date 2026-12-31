import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { greeting, today, todayISO } from '../lib/date';
import { VerseCard } from '../components/VerseCard';
import { celebrate } from '../components/Avatar';
import { VERSES } from './Analytics';

export function Home() {
  const tasks = useRows<any>('tasks'), habits = useRows<any>('habits'), logs = useRows<any>('habit_logs');
  const book = useRows<any>('books').rows.find((b) => b.shelf === 'Reading');
  const [profile, setProfile] = useState<any>(null);
  const [title, setTitle] = useState('');
  useEffect(() => { supabase.from('profiles').select('display_name, extras').maybeSingle().then(({ data }) => setProfile(data)); }, []);
  const now = todayISO();
  const [reference, verse] = VERSES[Math.floor(Date.parse(now) / 864e5) % VERSES.length];
  const target = profile?.extras?.countdown || '2027-12-31';
  const days = Math.max(0, Math.round((Date.parse(target) - Date.parse(now)) / 864e5));
  const mine = tasks.rows.filter((t) => !t.completed_at && (!t.due_date || t.due_date <= now));
  const done = (id: string) => logs.rows.some((l) => l.habit_id === id && l.log_date === now);
  const finish = async (id: string) => { if (await tasks.run(supabase.from('tasks').update({ completed_at: new Date().toISOString() }).eq('id', id))) celebrate('You finished a task.'); };
  const toggle = async (id: string) => {
    const was = done(id);
    const ok = await logs.run(was ? supabase.from('habit_logs').delete().eq('habit_id', id).eq('log_date', now) : supabase.from('habit_logs').insert({ habit_id: id, log_date: now }));
    if (ok && !was) celebrate('Habit complete.');
  };
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (title.trim() && await tasks.run(supabase.from('tasks').insert({ title: title.trim(), due_date: now }))) setTitle('');
  };
  return (
    <>
      <p className="kicker">{today()}</p>
      <h1>{greeting()}{profile?.display_name ? `, ${profile.display_name}` : ''}</h1>
      <div className="tri">
        <div className="span2"><VerseCard verse={verse} reference={reference} /></div>
        <section><p className="kicker">Days until {profile?.extras?.label || '31 December 2027'}</p><p className="num">{days}</p></section>
        <section>
          <p className="kicker">Today</p>
          <ul>{mine.map((t) => <li key={t.id}><label className="check"><input type="checkbox" checked={false} onChange={() => finish(t.id)} /><span>{t.title}</span></label><small className="muted">{t.due_time?.slice(0, 5) ?? ''}</small></li>)}</ul>
          {!mine.length && <p className="muted">Nothing waiting.</p>}
          <form onSubmit={add}><input aria-label="Add a task" placeholder="Add a task" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></form>
          {tasks.error && <p role="alert">{tasks.error}</p>}
        </section>
        <section>
          <p className="kicker">Habits</p>
          <ul>{habits.rows.map((h) => <li key={h.id}><label className="check"><input type="checkbox" checked={done(h.id)} onChange={() => toggle(h.id)} /><span>{h.name.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')}</span></label></li>)}</ul>
          {!habits.rows.length && <a href="#habits">Add your first habit</a>}
          {logs.error && <p role="alert">{logs.error}</p>}
        </section>
        <section>
          <p className="kicker">Currently reading</p>
          {book ? <><h2>{book.title}</h2><p className="muted">{book.author}{book.page ? ` · page ${book.page}` : ''}</p>{book.total_pages ? <progress value={book.page ?? 0} max={book.total_pages} /> : null}</> : <p className="muted">No book on the go.</p>}
          <a href="#books">Open library</a>
        </section>
      </div>
    </>
  );
}
