import { supabase } from '../lib/supabase';
import { useRows, type Slot, type Task } from '../lib/useRows';
import { todayISO, weekdayOf } from '../lib/date';

type Session = { id: string; title: string; session_date: string; start_time: string };

export function Week({ day, onPick, slots }: { day: string; onPick: (d: string) => void; slots: Slot[] }) {
  const tasks = useRows<Task>('tasks');
  const sessions = useRows<Session>('study_sessions').rows;
  const add = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
  const start = add(day, -weekdayOf(day));
  return (
    <section>
      <div className="row"><button onClick={() => onPick(add(day, -7))}>Previous week</button><button onClick={() => onPick(todayISO())}>Today</button><button onClick={() => onPick(add(day, 7))}>Next week</button></div>
      <div className="week">{Array.from({ length: 7 }, (_, i) => {
        const d = add(start, i);
        const timed = [
          ...slots.filter((s) => s.weekday === i).map((s) => ({ id: s.id, time: s.start_time, title: s.title, kind: 'class' })),
          ...sessions.filter((s) => s.session_date === d).map((s) => ({ id: s.id, time: s.start_time, title: s.title, kind: 'session' })),
        ].sort((a, b) => a.time.localeCompare(b.time));
        return (
          <div key={d} className={d === todayISO() ? 'col now' : 'col'}>
            <button aria-pressed={d === day} onClick={() => onPick(d)}>{new Date(d).toLocaleDateString('en-JM', { weekday: 'short', day: 'numeric', timeZone: 'UTC' })}</button>
            {tasks.rows.filter((t) => t.due_date === d).map((t) => (
              <label key={t.id} className="chip"><input type="checkbox" checked={!!t.completed_at} onChange={(e) => tasks.run(supabase.from('tasks').update({ completed_at: e.target.checked ? new Date().toISOString() : null }).eq('id', t.id))} />{t.title}</label>))}
            {timed.map((e) => <p key={e.id} className={`chip ${e.kind}`}><b>{e.time.slice(0, 5)}</b> {e.title}</p>)}
          </div>
        );
      })}</div>
    </section>
  );
}
