import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { Bunny, useOutfit } from './Bunny';

export function HomeTop({ verse, reference }: { verse: string; reference: string }) {
  const tasks = useRows<any>('tasks').rows, stats = useRows<any>('day_stats').rows, work = useRows<any>('assessments').rows;
  const { wear } = useOutfit();
  const [x, setX] = useState<Record<string, string>>({});
  useEffect(() => { supabase.from('profiles').select('extras').maybeSingle().then(({ data }) => setX(data?.extras ?? {})); }, []);
  const today = todayISO();
  const week = new Date(Date.parse(today) + 7 * 864e5).toISOString().slice(0, 10);
  const open = tasks.filter((t) => !t.completed_at);
  const soon = (d: string | null) => !!d && d >= today && d <= week;
  const target = x.countdown || '2027-12-31';
  const days = Math.max(0, Math.round((Date.parse(target) - Date.parse(today)) / 864e5));
  const tiles: [string, string | number, string][] = [
    ['Priorities left', open.filter((t) => t.priority === 1).length, 'calendar'],
    ['Me time', `${stats.find((s) => s.log_date === today)?.me_minutes ?? 0} min`, 'today'],
    ['Waiting on me', open.length, 'calendar'],
    ['Due this week', open.filter((t) => soon(t.due_date)).length + work.filter((w) => soon(w.due_date) && !['Done', 'Submitted'].includes(w.status)).length, 'academics'],
  ];
  return (
    <div className="hometop">
      <section className="verse"><p className="kicker">Today’s verse · KJV</p><blockquote>“{verse}”</blockquote><b>{reference}</b></section>
      <div className="fourup">{tiles.map(([label, value, to]) => <a key={label} href={`#${to}`} className="card"><span className="kicker">{label}</span><strong>{value}</strong></a>)}</div>
      <section className="buddy"><Bunny wear={wear} /><div><p className="bubble"><b>Hello! Ready when you are.</b><br />Pick one small thing to begin with.</p>{wear && <small className="muted">Wearing: {wear}</small>}</div></section>
      <a className="datecard" href="#settings"><em className="kicker">Days until {x.label || (x.countdown ? target : '31 December 2027')}</em><span>{days}</span></a>
    </div>
  );
}
