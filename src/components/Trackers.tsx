import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { celebrate } from './Avatar';

export function Water() {
  const water = useRows<{ log_date: string; cups: number }>('water_logs');
  const today = todayISO();
  const cups = water.rows.find((r) => r.log_date === today)?.cups ?? 0;
  const set = async (n: number) => {
    const ok = await water.run(supabase.from('water_logs').upsert({ log_date: today, cups: n }, { onConflict: 'user_id,log_date' }));
    if (ok && n === 8 && cups < 8) celebrate('You drank all 8 cups!');
  };
  return (
    <section>
      <h2>💧 Water today: {cups} of 8 cups</h2>
      <div className="cups">{Array.from({ length: 8 }, (_, i) => (
        <button key={i} className={i < cups ? 'cup full' : 'cup'} aria-label={`${i + 1} cups`} aria-pressed={i < cups} onClick={() => set(cups === i + 1 ? i : i + 1)}><i /></button>))}</div>
      <p className="muted">Tap a cup to fill it. Tap the last full cup to empty it.</p>
      {water.error && <p role="alert">{water.error}</p>}
    </section>
  );
}

export function Bars({ title, data }: { title: string; data: [string, number][] }) {
  const max = Math.max(1, ...data.map(([, v]) => v));
  return (
    <>
      <h2>{title}</h2>
      <div className="bars" style={{ gridTemplateColumns: `repeat(${data.length || 1},1fr)` }}>
        {data.map(([label, v]) => <div key={label}><b>{v}</b><div className="bar"><i style={{ height: `${v / max * 100}%` }} /></div><small>{label}</small></div>)}
      </div>
    </>
  );
}

export function WaterWeek() {
  const rows = useRows<{ log_date: string; cups: number }>('water_logs').rows;
  const days = [6, 5, 4, 3, 2, 1, 0].map((n) => new Date(Date.parse(todayISO()) - n * 864e5).toISOString().slice(0, 10));
  return <section><Bars title="Water this week (cups)" data={days.map((d) => [d.slice(8), rows.find((r) => r.log_date === d)?.cups ?? 0])} /></section>;
}
