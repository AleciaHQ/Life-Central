import { useState } from 'react';
import { Bars } from './Trackers';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';

const PERIODS = { Week: 7, Month: 30, Quarter: 91, Year: 365 };
const shift = (n: number) => new Date(Date.parse(todayISO()) + n * 864e5).toISOString().slice(0, 10);

export function Report() {
  const [period, setPeriod] = useState<keyof typeof PERIODS>('Week');
  const tasks = useRows<any>('tasks').rows;
  const work = useRows<any>('assessments').rows;
  const logs = useRows<any>('habit_logs').rows;
  const habits = useRows<any>('habits').rows;
  const fitness = useRows<any>('fitness_logs').rows;
  const days = PERIODS[period];
  const from = shift(1 - days);
  const local = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Jamaica' }).format(new Date(iso));
  const inside = (d: string) => d >= from && d <= todayISO();
  const checks = logs.filter((l) => inside(l.log_date)).length;
  const finished = work.filter((w) => ['Submitted', 'Done'].includes(w.status)).length;
  const upcoming = (d: string | null) => !!d && d >= todayISO() && d <= shift(7);
  const rows: [string, string | number][] = [
    ['Tasks completed', tasks.filter((t) => t.completed_at && inside(local(t.completed_at))).length],
    ['Tasks still open', tasks.filter((t) => !t.completed_at).length],
    ['Assignments and exams finished (all time)', `${finished} of ${work.length}`],
    ['Habit check-ins', checks],
    ['Habit consistency', habits.length ? `${Math.min(100, Math.round(checks / (habits.length * days) * 100))}%` : 'no habits yet'],
    ['Activity minutes', fitness.filter((f) => inside(f.log_date)).reduce((a, f) => a + (f.minutes ?? 0), 0)],
    ['Due in the next 7 days', tasks.filter((t) => !t.completed_at && upcoming(t.due_date)).length + work.filter((w) => !['Submitted', 'Done'].includes(w.status) && upcoming(w.due_date)).length],
  ];
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([['Measure,Value', ...rows.map(([k, v]) => `"${k}","${v}"`)].join('\n')], { type: 'text/csv' }));
    a.download = `life-central-${period.toLowerCase()}-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <section>
      <h2>Progress report</h2>
      <div className="row">{Object.keys(PERIODS).map((p) => <button key={p} aria-pressed={p === period} onClick={() => setPeriod(p as keyof typeof PERIODS)}>{p}</button>)}</div>
      <Bars title="At a glance" data={rows.filter((r) => typeof r[1] === 'number').map(([k, v]) => [k.replace('Tasks ', '').replace('Habit ', '').replace('Activity ', '').replace('Due in the next 7 days', 'due soon'), v as number])} />
      <ul>{rows.map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}</ul>
      <button onClick={download}>Download CSV</button>
      <p className="muted">GPA by semester is on the Academics page.</p>
    </section>
  );
}
