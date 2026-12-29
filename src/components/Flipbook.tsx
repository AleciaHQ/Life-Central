import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { useEvents } from './Events';

const shift = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);

export function Flipbook() {
  const [day, setDay] = useState(todayISO);
  const [dir, setDir] = useState('next');
  const events = useEvents([day]);
  const stats = useRows<{ log_date: string; note: string | null }>('day_stats');
  const note = stats.rows.find((r) => r.log_date === day)?.note ?? '';
  const flip = (n: number) => { setDir(n > 0 ? 'next' : 'back'); setDay(shift(day, n)); };
  const title = (o: Intl.DateTimeFormatOptions) => new Date(day).toLocaleDateString('en-JM', { ...o, timeZone: 'UTC' });
  return (
    <section>
      <div className="row between"><h2>My day <em>book</em></h2>
        <div className="seg"><button onClick={() => flip(-1)} aria-label="Previous page">‹</button><button onClick={() => { setDir('next'); setDay(todayISO()); }}>Today</button><button onClick={() => flip(1)} aria-label="Next page">›</button></div></div>
      <div className="book3d">
        <div key={day} className={`spread ${dir}`}>
          <div className="page">
            <p className="kicker">{title({ weekday: 'long' })}</p>
            <p className="bigday">{title({ day: 'numeric', month: 'long' })}</p>
            {events.length ? events.map((e, i) => <p key={i} className="line"><small>{e.kind}</small> {e.title}</p>) : <p className="line">A clear page.</p>}
          </div>
          <div className="page">
            <p className="kicker">Notes</p>
            <textarea key={`${day}${stats.loading}`} aria-label="Notes for this day" maxLength={3000} disabled={stats.loading} defaultValue={note}
              onBlur={(e) => e.target.value !== note && stats.run(supabase.from('day_stats').upsert({ log_date: day, note: e.target.value }, { onConflict: 'user_id,log_date' }))} />
          </div>
        </div>
      </div>
      {stats.error && <p role="alert">{stats.error}</p>}
    </section>
  );
}
