import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { celebrate } from './Avatar';

const GOAL = 5;
export const Owl = () => (
  <svg viewBox="0 0 120 120" width="96" role="img" aria-label="Owl reading">
    <path d="M28 38 L30 10 L48 24 Q60 20 72 24 L90 10 L92 38 Q104 70 86 94 Q60 108 34 94 Q16 70 28 38Z" fill="#d9a866" />
    <ellipse cx="60" cy="76" rx="24" ry="24" fill="#f6e2bd" />
    {[45, 75].map((x) => <g key={x}><circle cx={x} cy="46" r="14" fill="#fff" stroke="#8a5a20" strokeWidth="4" /><circle cx={x} cy="49" r="5" fill="#2b1a10" /></g>)}
    <path d="M58 46h4 M54 58h12l-6 10z" stroke="#e8902c" strokeWidth="3" fill="#e8902c" />
    <path d="M12 88 Q36 80 60 94 Q84 80 108 88 V108 Q84 100 60 114 Q36 100 12 108Z" fill="#fff8e8" stroke="#7a4a2a" strokeWidth="4" />
    <path d="M60 94V114" stroke="#7a4a2a" strokeWidth="2" />
  </svg>
);

export function ReadingNow() {
  const logs = useRows<{ log_date: string; minutes: number }>('reading_logs');
  const book = useRows<any>('books').rows.find((b) => b.shelf === 'Reading');
  const [start, setStart] = useState(() => Number(localStorage.getItem('reading-start')) || 0);
  const [, tick] = useState(0);
  const [word, setWord] = useState('');
  const [chat, setChat] = useState<[string, string][]>([['owl', 'Hoo! Stuck on a word? Type it and I’ll look it up.']]);
  useEffect(() => { if (!start) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [start]);
  const day = (n: number) => new Date(Date.parse(todayISO()) - n * 864e5).toISOString().slice(0, 10);
  const minutes = (d: string) => logs.rows.filter((l) => l.log_date === d).reduce((a, l) => a + l.minutes, 0);
  const today = minutes(todayISO());
  let streak = 0;
  for (let n = today >= GOAL ? 0 : 1; minutes(day(n)) >= GOAL; n++) streak++;
  const secs = start ? Math.floor((Date.now() - start) / 1000) : 0;
  const begin = () => { localStorage.setItem('reading-start', String(Date.now())); setStart(Date.now()); };
  const finish = async () => {
    const m = Math.min(1440, Math.max(1, Math.round(secs / 60)));
    if (!(await logs.run(supabase.from('reading_logs').insert({ log_date: todayISO(), minutes: m })))) return;
    localStorage.removeItem('reading-start'); setStart(0);
    if (today < GOAL && today + m >= GOAL) celebrate('Reading goal reached today!');
  };
  const ask = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    const q = word.trim().toLowerCase();
    if (!q) return;
    setWord('');
    let answer = 'I couldn’t find that one. Try a single word.';
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(q)}`);
      const meaning = res.ok ? (await res.json())[0]?.meanings?.[0] : null;
      if (meaning) answer = `(${meaning.partOfSpeech}) ${meaning.definitions[0].definition}`;
    } catch { answer = 'I can’t reach the dictionary right now.'; }
    setChat((c) => [...c, ['me', q], ['owl', answer]]);
  };
  return (
    <>
      <section>
        <div className="row between"><div><h2>🔥 {streak ? `${streak} day streak` : 'Start a streak today'}</h2><p className="muted">{today} of {GOAL} minutes · {today >= GOAL ? 'goal reached' : `${GOAL - today} to go`}</p></div><Owl /></div>
        <progress value={Math.min(today, GOAL)} max={GOAL} />
        <div className="center">
          <p><b>{book ? book.title : 'Pick a book for your nightstand'}</b><br /><small className="muted">{book?.author}</small></p>
          <p className="timer" role="timer">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</p>
          {start ? <button className="primary" onClick={finish}>🏁 Finish</button> : <button className="primary" onClick={begin}>▶ Start reading</button>}
        </div>
        {logs.error && <p role="alert">{logs.error}</p>}
      </section>
      <section>
        <h2>Ask the owl</h2>
        <div className="chat">{chat.map(([who, text], i) => <p key={i} className={who}>{text}</p>)}</div>
        <form className="row" onSubmit={ask}><input aria-label="Word to explain" placeholder="A word you don’t understand" value={word} onChange={(e) => setWord(e.target.value)} /><button>Send</button></form>
      </section>
    </>
  );
}
