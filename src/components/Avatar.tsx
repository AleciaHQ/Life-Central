import { useEffect, useState } from 'react';
import { Emoji } from './Emoji';

// Celebrations only: the avatar was removed at the owner's request.
export const celebrate = (message = 'You did it!') => window.dispatchEvent(new CustomEvent('celebrate', { detail: message }));

export function Celebration() {
  const [show, setShow] = useState({ at: 0, message: '' });
  useEffect(() => {
    const on = (e: Event) => setShow({ at: Date.now(), message: (e as CustomEvent<string>).detail });
    window.addEventListener('celebrate', on);
    return () => window.removeEventListener('celebrate', on);
  }, []);
  useEffect(() => {
    if (!show.at) return;
    const timer = setTimeout(() => setShow({ at: 0, message: '' }), 3500);
    return () => clearTimeout(timer);
  }, [show.at]);
  if (!show.at) return null;
  return (
    <div className="party" key={show.at} role="status" onClick={() => setShow({ at: 0, message: '' })}>
      {Array.from({ length: 70 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#af52de'][i % 6], animationDelay: `${(i % 14) * 0.08}s` }} />)}
      <div className="cheer"><Emoji e="🎉" size={80} />Congratulations!<br />{show.message}</div>
    </div>
  );
}
