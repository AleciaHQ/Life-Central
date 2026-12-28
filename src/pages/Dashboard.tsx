import { useEffect, useState } from 'react';
import { BrainDump } from '../components/BrainDump';
import { checkConnection } from '../lib/supabase';
import { greeting, isWeekend, today } from '../lib/date';

const EMPTY = [
  ['Priorities', 'Your top tasks for today will appear here in Phase 3.'],
  ['Deadlines and appointments', 'Arrives with the calendar in Phase 3.'],
  ['Goal progress', 'Your Redirection 2027 goals arrive in Phase 3.'],
];

export function Dashboard() {
  const [online, setOnline] = useState<boolean | null>(null);
  useEffect(() => { checkConnection().then(setOnline); }, []);
  const work = !isWeekend();

  return (
    <>
      <h1>{greeting()}</h1>
      <p className="muted">{today()}</p>

      <section>
        <h2>{work ? 'Your time today' : 'The weekend is open'}</h2>
        <div className="ribbon" aria-hidden="true">
          {work ? <><i style={{ flex: 3 }} /><i className="busy" style={{ flex: 8 }} /><i style={{ flex: 5 }} /></> : <i style={{ flex: 1 }} />}
        </div>
        <p>{work ? 'Work is 9 a.m. to 5 p.m. Before and after are yours to plan.' : 'No work hours today. Leave room for study and rest.'}</p>
      </section>

      <div className="grid">
        <section><h2>Brain Dump</h2><BrainDump limit={3} /></section>
        <div>
          {EMPTY.map(([title, note]) => <section key={title}><h2>{title}</h2><p className="muted">{note}</p></section>)}
        </div>
      </div>
      <p className="muted" role="status">
        {online === null ? 'Checking Supabase connection' : online ? 'Supabase connected' : 'Supabase unreachable. Check your internet connection.'}
      </p>
    </>
  );
}
