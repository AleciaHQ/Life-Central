import { useEffect, useState, type ChangeEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows, type Slot, type Task } from '../lib/useRows';
import { todayISO, weekdayOf } from '../lib/date';

type Session = { id?: string; title: string; session_date: string; start_time: string; end_time: string };
const clash = (a: { start_time: string; end_time: string }, b: { start_time: string; end_time: string }) => a.start_time.slice(0, 5) < b.end_time.slice(0, 5) && b.start_time.slice(0, 5) < a.end_time.slice(0, 5);

export function Planner() {
  const slots = useRows<Slot>('timetable_entries').rows;
  const saved = useRows<Required<Session>>('study_sessions');
  const tasks = useRows<Task>('tasks').rows;
  const [ideas, setIdeas] = useState<Session[]>([]);
  const [files, setFiles] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const conflicts = (s: Session) => slots.some((c) => c.weekday === weekdayOf(s.session_date) && clash(c, s)) || saved.rows.some((o) => o.session_date === s.session_date && clash(o, s));

  const suggest = () => {
    const queue = tasks.filter((t) => !t.completed_at).sort((a, b) => (a.due_date ?? '9').localeCompare(b.due_date ?? '9') || a.priority - b.priority);
    const out: Session[] = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date(Date.parse(todayISO()) + i * 864e5).toISOString().slice(0, 10);
      if (![0, 6].includes(weekdayOf(date))) continue;
      let count = saved.rows.filter((s) => s.session_date === date).length;
      for (const [start_time, end_time] of [['09:00', '11:00'], ['13:00', '15:00'], ['16:00', '17:00']]) {
        const idea = { title: queue[out.length]?.title ?? 'Study session', session_date: date, start_time, end_time };
        if (count < 2 && !conflicts(idea)) { out.push(idea); count++; }
      }
    }
    setIdeas(out);
    setMessage(out.length ? '' : 'No free weekend slots to suggest.');
  };
  const change = (i: number, v: Partial<Session>) => setIdeas(ideas.map((s, j) => j === i ? { ...s, ...v } : s));
  const approve = async (i: number) => {
    const s = ideas[i];
    if (conflicts(s)) return setMessage('That time clashes with a class or session.');
    if (await saved.run(supabase.from('study_sessions').insert(s))) setIdeas(ideas.filter((_, j) => j !== i));
  };

  const folder = async () => (await supabase.auth.getUser()).data.user!.id;
  const list = async () => setFiles((await supabase.storage.from('timetables').list(await folder())).data?.map((f) => f.name) ?? []);
  useEffect(() => { list(); }, []);
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { error } = await supabase.storage.from('timetables').upload(`${await folder()}/${Date.now()}.${file.name.split('.').pop()}`, file);
    setMessage(error ? 'Upload failed. Use a PDF, PNG or JPEG under 5 MB.' : 'Uploaded.');
    list();
  };
  const open = async (name: string) => {
    const { data } = await supabase.storage.from('timetables').createSignedUrl(`${await folder()}/${name}`, 60);
    if (data) window.location.assign(data.signedUrl);
  };

  return (
    <>
      <section>
        <h2>Weekend plan</h2>
        <button onClick={suggest}>Suggest sessions</button>
        {ideas.map((s, i) => (
          <div className="row" key={s.session_date + i}>
            <input aria-label="Title" value={s.title} onChange={(e) => change(i, { title: e.target.value })} />
            <input type="date" aria-label="Date" value={s.session_date} onChange={(e) => change(i, { session_date: e.target.value })} />
            <input type="time" aria-label="Start" value={s.start_time} onChange={(e) => change(i, { start_time: e.target.value })} />
            <input type="time" aria-label="End" value={s.end_time} onChange={(e) => change(i, { end_time: e.target.value })} />
            <button onClick={() => approve(i)}>Approve</button>
            <button onClick={() => setIdeas(ideas.filter((_, j) => j !== i))}>Reject</button>
          </div>))}
        {message && <p role="status">{message}</p>}
        {saved.error && <p role="alert">{saved.error}</p>}
        <ul>{saved.rows.filter((s) => s.session_date >= todayISO()).map((s) => (
          <li key={s.id}><span>{s.session_date}, {s.start_time.slice(0, 5)} to {s.end_time.slice(0, 5)}, {s.title}</span><button onClick={() => saved.run(supabase.from('study_sessions').delete().eq('id', s.id))}>Delete</button></li>))}</ul>
      </section>
      <section>
        <h2>My timetable file</h2>
        <p className="muted">Upload it, then add each class above.</p>
        <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={upload} />
        <ul>{files.map((n) => <li key={n}><span>{n}</span><button onClick={() => open(n)}>Open</button><button onClick={async () => { await supabase.storage.from('timetables').remove([`${await folder()}/${n}`]); list(); }}>Delete</button></li>)}</ul>
      </section>
    </>
  );
}
