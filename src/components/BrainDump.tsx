import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Mic } from './Mic';
import { useRows } from '../lib/useRows';

type Note = { id: string; content: string; created_at: string; focus: number | null };

export function BrainDump(_props: { limit?: number }) {
  const notes = useRows<Note>('brain_dump_entries');
  const [text, setText] = useState('');
  const focus = notes.rows.filter((n) => n.focus).sort((a, b) => a.focus! - b.focus!);
  const parked = notes.rows.filter((n) => !n.focus).reverse();
  const order = (ids: string[]) => notes.run(supabase.rpc('set_focus', { ids }));
  const ids = focus.map((n) => n.id);
  const swap = (i: number, j: number) => { const next = [...ids]; [next[i], next[j]] = [next[j], next[i]]; order(next); };
  const add = async () => {
    if (text.trim() && await notes.run(supabase.from('brain_dump_entries').insert({ content: text.trim() }))) setText('');
  };
  const body = (n: Note) => (
    <textarea rows={4} aria-label="Note" maxLength={5000} defaultValue={n.content} onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== n.content) notes.run(supabase.from('brain_dump_entries').update({ content: v }).eq('id', n.id)); }} />
  );
  const remove = (n: Note) => window.confirm('Delete this note?') && notes.run(supabase.from('brain_dump_entries').delete().eq('id', n.id));

  return (
    <>
      <section>
        <form className="capture" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <input aria-label="New thought" placeholder="What’s on your mind?" maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} />
          <Mic onText={(t) => setText((v) => `${v} ${t}`.trim())} />
          <button className="go" aria-label="Pin this thought" disabled={!text.trim()}>›</button>
        </form>
        {notes.error && <p role="alert">{notes.error}</p>}
      </section>
      <section>
        <h2>First 2 hours of focus</h2>
        <p className="muted">{focus.length} of 3. {focus.length === 3 ? 'That’s plenty. The rest can wait.' : 'Move your most important notes here, in order.'}</p>
        <ol className="pins">{focus.map((n, i) => (
          <li key={n.id} className={`pinned tint${i}`}>
            <b>0{i + 1}</b>{body(n)}
            <div className="row">
              <button disabled={i === 0} aria-label="Move earlier" onClick={() => swap(i, i - 1)}>↑</button>
              <button disabled={i === focus.length - 1} aria-label="Move later" onClick={() => swap(i, i + 1)}>↓</button>
              <button onClick={() => order(ids.filter((id) => id !== n.id))}>Park</button>
              <button onClick={() => remove(n)}>Delete</button>
            </div>
          </li>))}</ol>
      </section>
      <section>
        <h2>Parked thoughts</h2>
        {!notes.loading && !parked.length && <p className="muted">Nothing parked.</p>}
        <ul className="pins">{parked.map((n, i) => (
          <li key={n.id} className={`pinned tint${i % 3}`}>
            <small>{new Date(n.created_at).toLocaleDateString('en-JM', { timeZone: 'America/Jamaica', day: 'numeric', month: 'short' })}</small>{body(n)}
            <div className="row">
              <button disabled={focus.length >= 3} onClick={() => order([...ids, n.id])}>Focus</button>
              <button onClick={() => remove(n)}>Delete</button>
            </div>
          </li>))}</ul>
      </section>
    </>
  );
}
