import { useEffect, useState } from 'react';
import { BrainDump } from './components/BrainDump';
import { Settings } from './pages/Settings';
import { Analytics } from './pages/Analytics';
import { Academics } from './pages/Academics';
import { Calendar } from './pages/Calendar';
import * as P from './pages/Personal';
import { Companion } from './pages/Companion';
import { Reminders } from './pages/Reminders';
import { NAV } from './lib/nav';

const route = () => window.location.hash.slice(1) || 'today';
const MOBILE = ['today', 'calendar', 'braindump', 'academics'];

export default function App() {
  const [page, setPage] = useState(route);
  const [collapsed, setCollapsed] = useState(false);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const onChange = () => { setPage(route()); setMore(false); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const current = NAV.find((n) => n.id === page) ?? NAV[0];
  const link = (n: (typeof NAV)[number]) => (
    <a key={n.id} href={`#${n.id}`} title={n.label} aria-current={n.id === current.id ? 'page' : undefined}>{n.label}</a>
  );

  return (
    <div className={collapsed ? 'app collapsed' : 'app'}>
      <aside>
        <button onClick={() => setCollapsed(!collapsed)} aria-expanded={!collapsed}>{collapsed ? 'Open' : 'Hide menu'}</button>
        {!collapsed && <nav><strong>Life Central</strong>{NAV.map(link)}</nav>}
      </aside>
      <main>
        {current.id === 'today' ? <Analytics />
          : current.id === 'academics' ? <Academics />
          : current.id === 'calendar' ? <Calendar />
          : current.id === 'habits' ? <P.Habits />
          : current.id === 'health' ? <P.Health />
          : current.id === 'home' ? <P.Home />
          : current.id === 'reset' ? <P.Reset />
          : current.id === 'achievements' ? <P.Achievements />
          : current.id === 'companion' ? <Companion />
          : current.id === 'reminders' ? <Reminders />
          : current.id === 'settings' ? <Settings />
          : current.id === 'braindump' ? <><h1>Brain Dump</h1><BrainDump /></>
          : <><h1>{current.label}</h1><p>This section isn’t built yet. It’s planned for Phase {current.phase}.</p></>}
      </main>
      <nav className="bottom">
        {more && <div className="sheet">{NAV.filter((n) => !MOBILE.includes(n.id)).map(link)}</div>}
        {NAV.filter((n) => MOBILE.includes(n.id)).map((n) => link(n))}
        <button onClick={() => setMore(!more)} aria-expanded={more}>More</button>
      </nav>
    </div>
  );
}
