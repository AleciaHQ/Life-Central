import { useEffect, useState } from 'react';
import { BrainDump } from './components/BrainDump';
import { Home } from './pages/Home';
import { Academics } from './pages/Academics';
import { Calendar } from './pages/Calendar';
import { Reminders } from './pages/Reminders';
import { Settings } from './pages/Settings';
import { Books } from './pages/Books';
import { DayPage } from './pages/DayPage';
import { Achieve } from './pages/Achieve';
import * as P from './pages/Personal';
import { Wheel } from './components/Wheel';
import { Celebration } from './components/Avatar';
import { Side } from './components/Dash';
import { NAV } from './lib/nav';

const route = () => window.location.hash.slice(1) || 'today';
const PAGES: Record<string, () => JSX.Element> = {
  today: () => <Home />, calendar: () => <Calendar />, academics: () => <Academics />, habits: () => <P.Habits />,
  page: () => <DayPage />, books: () => <Books />, health: () => <P.Health />, home: () => <P.Home />,
  braindump: () => <><h1>Brain Dump</h1><BrainDump {...{}} /></>, reminders: () => <Reminders />, reset: () => <P.Reset />,
  achievements: () => <><Achieve /><P.Achievements /></>, settings: () => <Settings />,
};
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export default function App() {
  const [page, setPage] = useState(route);
  useEffect(() => {
    const onChange = () => { setPage(route()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const id = PAGES[page] ? page : 'today';
  // Keeps the open tab in view on narrow screens.
  useEffect(() => { document.querySelector('.topnav [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, [id]);
  const clean = id === 'today';
  const railed = !clean && id !== 'calendar' && id !== 'reminders';
  useEffect(() => { document.body.classList.toggle('clean', clean); }, [clean]);
  const link = (n: (typeof NAV)[number]) => <a key={n.id} href={`#${n.id}`} aria-label={n.label} aria-current={n.id === id ? 'page' : undefined}><Icon d={n.icon} /><span>{n.label}</span></a>;
  return (
    <>
      <header className="topnav"><nav aria-label="Sections">{NAV.map(link)}</nav></header>
      <div className={railed ? 'shell' : 'shell norail'}>
        <aside className="menu"><a className="brand" href="#today"><b>LC</b><span>Life Central</span></a><nav>{NAV.map(link)}</nav></aside>
        <main className={id === 'today' ? 'pane' : 'pane cards'} key={id}>{PAGES[id]()}</main>
        {railed && <div className="rail"><Side /></div>}
      </div>
      {!clean && <Wheel page={id} />}
      <Celebration />
    </>
  );
}
