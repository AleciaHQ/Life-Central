import { useEffect, useState } from 'react';

const SPOKES = [['calendar', '🗓️', 'Calendar'], ['academics', '🎓', 'School'], ['habits', '🔁', 'Habits'], ['books', '📚', 'Books'], ['health', '💪', 'Health'], ['home', '✅', 'To-do'], ['braindump', '📝', 'Notes'], ['reminders', '🔔', 'Remind'], ['reset', '🌿', 'Reset'], ['achievements', '🏆', 'Wins'], ['settings', '⚙️', 'Settings']];
const point = (deg: number, r: number) => `${200 + r * Math.sin(deg * Math.PI / 180)} ${200 - r * Math.cos(deg * Math.PI / 180)}`;

export function Wheel() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = () => setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('hashchange', close);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('hashchange', close); window.removeEventListener('keydown', key); };
  }, []);
  const step = 360 / SPOKES.length;
  return (
    <>
      <button className="fab" aria-label="Life wheel" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '✕' : '☸'}</button>
      {open && (
        <div className="wheel" role="dialog" aria-label="Life wheel" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 400 400">
            {SPOKES.map(([id, emoji, label], i) => {
              const a = i * step - step / 2 + 0.8, b = a + step - 1.6, mid = i * step;
              const [x, y] = point(mid, 135).split(' ').map(Number);
              return (
                <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
                  <path className={i % 2 ? 'alt' : ''} d={`M${point(a, 196)} A196 196 0 0 1 ${point(b, 196)} L${point(b, 74)} A74 74 0 0 0 ${point(a, 74)} Z`} />
                  <text x={x} y={y - 4} className="icon">{emoji}</text>
                  <text x={x} y={y + 19}>{label}</text>
                </a>
              );
            })}
            <a href="#today" onClick={() => setOpen(false)}><circle cx="200" cy="200" r="66" /><text x="200" y="195" className="hub">🏠</text><text x="200" y="224" className="hub">Home</text></a>
          </svg>
        </div>
      )}
    </>
  );
}
