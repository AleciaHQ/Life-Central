import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Thought = { id: string; content: string; created_at: string };
const OLD = 'lc-braindump';
const oldItems = (): { text: string; at: string }[] => {
  try { return JSON.parse(localStorage.getItem(OLD) ?? '[]'); } catch { return []; }
};

export function BrainDump({ limit }: { limit?: number }) {
  const [items, setItems] = useState<Thought[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [local, setLocal] = useState(oldItems);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data, error } = await supabase.from('brain_dump_entries').select('id, content, created_at').order('created_at', { ascending: false });
    if (error) setError('Could not load your thoughts. Check your connection.');
    else setItems(data);
  };
  useEffect(() => { load(); }, []);

  const run = async (action: PromiseLike<{ error: unknown }>) => {
    setBusy(true);
    const { error } = await action;
    setBusy(false);
    setError(error ? 'That didn’t save. Please try again.' : '');
    if (!error) await load();
    return !error;
  };
  const add = async () => {
    if (await run(supabase.from('brain_dump_entries').insert({ content: text.trim() }))) setText('');
  };
  const move = async () => {
    const rows = local.map((t) => ({ content: t.text.slice(0, 5000), created_at: t.at }));
    if (await run(supabase.from('brain_dump_entries').insert(rows))) { localStorage.removeItem(OLD); setLocal([]); }
  };

  return (
    <div>
      <textarea rows={3} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} placeholder="What’s on your mind?" aria-label="New thought" />
      <button className="primary" onClick={add} disabled={busy || !text.trim()}>Save thought</button>
      {local.length > 0 && <p><button onClick={move} disabled={busy}>Move {local.length} saved on this device to my account</button></p>}
      {error && <p role="alert">{error}</p>}
      {[...new Set(items.slice(0, limit).map((t) => new Date(t.created_at).toLocaleDateString('en-JM', { timeZone: 'America/Jamaica', weekday: 'short', day: 'numeric', month: 'short' })))].map((date) => (
        <div key={date}>
          <h2 className="date">{date}</h2>
          <div className="notes">{items.slice(0, limit).filter((t) => new Date(t.created_at).toLocaleDateString('en-JM', { timeZone: 'America/Jamaica', weekday: 'short', day: 'numeric', month: 'short' }) === date).map((t) => (
            <article key={t.id}><textarea rows={5} aria-label="Note" maxLength={5000} defaultValue={t.content} onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== t.content) run(supabase.from('brain_dump_entries').update({ content: v }).eq('id', t.id)); }} /><button disabled={busy} onClick={() => window.confirm('Delete this thought?') && run(supabase.from('brain_dump_entries').delete().eq('id', t.id))}>Delete</button></article>))}</div>
        </div>))}
    </div>
  );
}
