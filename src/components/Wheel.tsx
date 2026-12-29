import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { greeting } from '../lib/date';

const SPOKES = [['today', 'Home', 'Dashboard'], ['calendar', 'Calendar', 'Month'], ['academics', 'School', 'Classes'], ['habits', 'Habits', 'Daily'], ['page', 'My Page', 'Hourly'], ['books', 'Books', 'Reading'], ['health', 'Health', 'Wellbeing'], ['home', 'To-do', 'Errands'], ['braindump', 'Notes', 'Thoughts'], ['reminders', 'Remind', 'Alerts'], ['reset', 'Reset', 'Weekly'], ['achievements', 'Wins', 'Milestones'], ['settings', 'You', 'Settings']];
const point = (deg: number, r: number) => [200 + r * Math.sin(deg * Math.PI / 180), 200 - r * Math.cos(deg * Math.PI / 180)];

export function Wheel({ page }: { page: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  useEffect(() => {
    if (open) supabase.from('profiles').select('display_name').maybeSingle().then(({ data }) => setName(data?.display_name ?? ''));
  }, [open]);
  useEffect(() => {
    const close = () => setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('hashchange', close);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('hashchange', close); window.removeEventListener('keydown', key); };
  }, []);
  return (
    <>
      <button className="fab" aria-label="Life wheel" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '✕' : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /></svg>}</button>
      {open && (
        <div className="wheel" role="dialog" aria-label="Life wheel">
          <div>
            <p className="kicker">{greeting()}{name && `, ${name}`}</p>
            <p className="yours">Your <em>2027</em></p>
            <svg viewBox="0 0 400 400">
              <circle className="rim" cx="200" cy="200" r="198" />
              {SPOKES.map(([id, label, sub], i) => {
                const step = 360 / SPOKES.length, a = i * step - step * 0.48, b = i * step + step * 0.48;
                const [x, y] = point(i * step, 138);
                return (
                  <a key={id} href={`#${id}`} className={id === page ? 'on' : ''} onClick={() => setOpen(false)}>
                    <path d={`M${point(a, 192)} A192 192 0 0 1 ${point(b, 192)} L${point(b, 80)} A80 80 0 0 0 ${point(a, 80)} Z`} />
                    <text x={x} y={y}>{label}</text>
                    <text x={x} y={y + 13} className="sub">{sub.toUpperCase()}</text>
                  </a>
                );
              })}
              <circle className="core" cx="200" cy="200" r="72" />
              <text x="200" y="197" className="hub">Life Central</text>
              <text x="200" y="220" className="year">2027</text>
            </svg>
            <p className="muted">Tap a part of your year</p>
            <a className="wheelopen" href="#today" onClick={() => setOpen(false)}>Open today →</a>
          </div>
        </div>
      )}
    </>
  );
}
