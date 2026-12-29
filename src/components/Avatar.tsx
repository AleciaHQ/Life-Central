import { useEffect, useState } from 'react';
import happy from '../assets/happy.webp';
import sad from '../assets/sad.webp';
import explaining from '../assets/explaining.webp';
import encouraging from '../assets/encouraging.webp';
import thinking from '../assets/thinking.webp';
import calm from '../assets/calm.webp';

const FACES = { happy, sad, explaining, encouraging, thinking, calm };

export const Avatar = ({ mood, say }: { mood: keyof typeof FACES; say?: string }) => (
  <div className="avatar">
    <img key={mood} src={FACES[mood]} alt={`My avatar looking ${mood}`} />
    {say && <p>{say}</p>}
  </div>
);

export const celebrate = (message = 'You did it!') => window.dispatchEvent(new CustomEvent('celebrate', { detail: message }));

export function Celebration() {
  const [show, setShow] = useState(0);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const on = (e: Event) => { setMessage((e as CustomEvent<string>).detail); setShow(Date.now()); };
    window.addEventListener('celebrate', on);
    return () => window.removeEventListener('celebrate', on);
  }, []);
  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => setShow(0), 3500);
    return () => clearTimeout(timer);
  }, [show]);
  if (!show) return null;
  return (
    <div className="party" key={show} role="status" onClick={() => setShow(0)}>
      {Array.from({ length: 70 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#af52de'][i % 6], animationDelay: `${(i % 14) * 0.08}s` }} />)}
      <Avatar mood="happy" say={`Congratulations! ${message}`} />
    </div>
  );
}
