import { useState } from 'react';

type Thought = { id: string; text: string; at: string };
const KEY = 'lc-braindump';
const load = (): Thought[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
};

export function BrainDump({ limit }: { limit?: number }) {
  const [items, setItems] = useState<Thought[]>(load);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const save = (next: Thought[]) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setItems(next); setError(''); return true;
    } catch {
      setError('Could not save. Check that this browser allows storage.'); return false;
    }
  };
  const add = () => {
    if (!text.trim()) return;
    if (save([{ id: crypto.randomUUID(), text: text.trim(), at: new Date().toISOString() }, ...load()])) setText('');
  };

  return (
    <div>
      <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)}
        placeholder="What’s on your mind?" aria-label="New thought" />
      <button className="primary" onClick={add} disabled={!text.trim()}>Save thought</button>
      <p className="muted">Saved on this device only until sign-in arrives.</p>
      {error && <p role="alert">{error}</p>}
      <ul>
        {items.slice(0, limit).map((t) => (
          <li key={t.id}>
            <span>{t.text}</span>
            <button onClick={() => save(load().filter((x) => x.id !== t.id))}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
