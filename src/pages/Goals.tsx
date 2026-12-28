import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows, type Goal } from '../lib/useRows';
import { Tasks } from '../components/Tasks';

const CATEGORIES = ['Education', 'Career', 'Finance', 'Business', 'Health', 'Personal development', 'Spiritual growth', 'Lifestyle', 'Home'];

export function Goals() {
  const { rows, error, loading, run } = useRows<Goal>('goals');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [open, setOpen] = useState('');
  const update = (id: string, values: Partial<Goal>) => run(supabase.from('goals').update(values).eq('id', id));
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (title.trim() && await run(supabase.from('goals').insert({ title: title.trim(), category }))) setTitle('');
  };
  return (
    <>
      <h1>Redirection 2027</h1>
      <p className="muted">{rows.filter((g) => g.completed_at).length} of {rows.length} goals completed</p>
      <form onSubmit={add}>
        <input aria-label="New goal" placeholder="Add a goal" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="row"><select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select><button disabled={!title.trim()}>Add goal</button></div>
      </form>
      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading</p>}
      {rows.map((g) => (
        <section key={g.id}>
          <label className="check"><input type="checkbox" checked={!!g.completed_at} onChange={(e) => update(g.id, { completed_at: e.target.checked ? new Date().toISOString() : null })} /><strong>{g.title}</strong></label>
          <p className="muted">{g.category}{g.deadline ? `, due ${g.deadline}` : ''}</p>
          <button onClick={() => setOpen(open === g.id ? '' : g.id)} aria-expanded={open === g.id}>{open === g.id ? 'Close' : 'Details and actions'}</button>
          {open === g.id && <>
            <label>Goal<input defaultValue={g.title} maxLength={200} onBlur={(e) => e.target.value.trim() && e.target.value !== g.title && update(g.id, { title: e.target.value.trim() })} /></label>
            <label>Deadline<input type="date" defaultValue={g.deadline ?? ''} onBlur={(e) => update(g.id, { deadline: e.target.value || null })} /></label>
            <label>Progress notes<textarea rows={3} maxLength={2000} defaultValue={g.notes ?? ''} onBlur={(e) => update(g.id, { notes: e.target.value })} /></label>
            <p className="muted">Changes save when you click outside a box.</p>
            <Tasks goalId={g.id} />
            <button onClick={() => window.confirm('Delete this goal?') && run(supabase.from('goals').delete().eq('id', g.id))}>Delete goal</button>
          </>}
        </section>
      ))}
    </>
  );
}
