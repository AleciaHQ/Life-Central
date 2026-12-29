import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { useEvents } from '../components/Events';

const WORDS = ['Begin where you are.', 'Make it small, then make it real.', 'What matters most today?', 'Leave some space to breathe.', 'Notice one good thing.'];

export function DayPage() {
  const [day, setDay] = useState(todayISO);
  const events = useEvents([day]);
  const stats = useRows<{ log_date: string; note: string | null }>('day_stats');
  const note = stats.rows.find((r) => r.log_date === day)?.note ?? '';
  const hourOf = (t: string) => (/^\d\d:\d\d /.test(t) ? Number(t.slice(0, 2)) : -1);
  const move = (n: number) => setDay(new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10));
  const label = new Date(day).toLocaleDateString('en-JM', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  return (
    <>
      <h1>My page</h1>
      <section className="daypage">
        <div className="row between"><h2>{label}</h2><div className="seg"><button onClick={() => move(-1)} aria-label="Previous day">‹</button><button onClick={() => setDay(todayISO())}>Today</button><button onClick={() => move(1)} aria-label="Next day">›</button></div></div>
        <p className="muted">{events.filter((e) => hourOf(e.title) < 0).map((e) => e.title).join(' · ') || 'No all-day entries'}</p>
        <div className="sheet-grid">
          <div>{Array.from({ length: 18 }, (_, i) => i + 6).map((h) => (
            <div key={h} className="hour"><time>{h % 12 || 12} {h < 12 ? 'am' : 'pm'}</time><span>{events.filter((e) => hourOf(e.title) === h || (h === 6 && hourOf(e.title) >= 0 && hourOf(e.title) < 6)).map((e, i) => <em key={i}>{e.title}</em>)}</span></div>))}</div>
          <textarea key={`${day}${stats.loading}`} aria-label="Free space" placeholder="Free space: thoughts, sketches in words, a list…" maxLength={3000} disabled={stats.loading} defaultValue={note}
            onBlur={(e) => e.target.value !== note && stats.run(supabase.from('day_stats').upsert({ log_date: day, note: e.target.value }, { onConflict: 'user_id,log_date' }))} />
        </div>
        <p className="daily">{WORDS[Math.floor(Date.parse(day) / 864e5) % WORDS.length]}</p>
        {stats.error && <p role="alert">{stats.error}</p>}
      </section>
    </>
  );
}
