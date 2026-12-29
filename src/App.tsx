import { useEffect, useState } from 'react';
import { BrainDump } from './components/BrainDump';
import { Analytics } from './pages/Analytics';
import { Academics } from './pages/Academics';
import { Calendar } from './pages/Calendar';
import { Reminders } from './pages/Reminders';
import { Settings } from './pages/Settings';
import * as P from './pages/Personal';
import { Celebration } from './components/Avatar';
import { Books } from './pages/Books';
import { NAV } from './lib/nav';

const route = () => window.location.hash.slice(1) || 'today';
const PAGES: Record<string, () => JSX.Element> = {
  today: () => <Analytics />, calendar: () => <Calendar />, academics: () => <Academics />, habits: () => <P.Habits />,
  books: () => <Books />, health: () => <P.Health />, home: () => <P.Home />, braindump: () => <><h1>Brain Dump</h1><BrainDump /></>,
  reminders: () => <Reminders />, reset: () => <P.Reset />, achievements: () => <P.Achievements />, settings: () => <Settings />,
};

export default function App() {
  const [page, setPage] = useState(route);
  const [open, setOpen] = useState(() => window.innerWidth > 760);

  useEffect(() => {
    const onChange = () => { setPage(route()); if (window.innerWidth <= 760) setOpen(false); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const id = PAGES[page] ? page : 'today';

  return (
    <div className={open ? 'app open' : 'app'}>
      <aside>
        <button className="toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">☰</button>
        <a className="brand" href="#today"><b>LC</b><span>Life Central</span></a>
        <nav>{NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} title={n.label} className={n.low ? 'low' : ''} aria-current={n.id === id ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={n.icon} /></svg><span>{n.label}</span>
          </a>))}</nav>
      </aside>
      <Celebration />
      <a className="fab" href="#braindump" aria-label="New thought">＋</a>
      <main key={id}>{PAGES[id]()}</main>
    </div>
  );
}
