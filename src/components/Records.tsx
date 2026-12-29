import { useState, type FormEvent, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { celebrate } from './Avatar';
import { useRows } from '../lib/useRows';

export type Field = [key: string, label: string, type: 'text' | 'number' | 'date' | 'time' | string[], required?: boolean];
export type Row = Record<string, any> & { id: string };

export function Records({ table, title, fields, summary }: { table: string; title: string; fields: Field[]; summary?: (rows: Row[]) => ReactNode }) {
  const { rows, error, run } = useRows<Row>(table);
  const blank = () => Object.fromEntries(fields.map(([k, , t]) => [k, Array.isArray(t) ? t[0] : '']));
  const [form, setForm] = useState<Record<string, string>>(blank);
  const [edit, setEdit] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // Empty boxes are left to the database default when adding, and cleared when editing.
    const values = Object.fromEntries(Object.entries(form).filter(([, v]) => edit || v !== '').map(([k, v]) => [k, v === '' ? null : v]));
    const ok = await run(edit ? supabase.from(table).update(values).eq('id', edit) : supabase.from(table).insert(values));
    const scored = table === 'assessments' && form.result && form.result !== rows.find((r) => r.id === edit)?.result;
    const finished = ['Done', 'Submitted'].includes(form.status) && form.status !== rows.find((r) => r.id === edit)?.status;
    if (ok && table === 'achievements' && !edit) celebrate('A new achievement.');
    else if (ok && (table === 'assessments' || table === 'home_items') && finished) celebrate('Another one complete.');
    else if (ok && scored) celebrate('Your result is in.');
    if (ok) { setForm(blank()); setEdit(''); }
  };
  return (
    <section>
      <h2>{title}</h2>
      {summary?.(rows)}
      <form onSubmit={submit}>
        {fields.map(([k, label, type, required]) => (
          <label key={k}>{label}
            {Array.isArray(type)
              ? <select value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}>{type.map((o) => <option key={o}>{o}</option>)}</select>
              : <input type={type} step={type === 'number' ? 'any' : undefined} required={required} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}
          </label>))}
        <button className="primary">{edit ? 'Save changes' : 'Add'}</button>
        {edit && <button type="button" onClick={() => { setEdit(''); setForm(blank()); }}>Cancel</button>}
      </form>
      {error && <p role="alert">{error}</p>}
      <ul>{rows.map((r) => (
        <li key={r.id}>
          <span>{fields.map(([k]) => r[k]).filter((v) => v !== null && v !== '').join(', ')}</span>
          <button onClick={() => { setEdit(r.id); setForm(Object.fromEntries(fields.map(([k]) => [k, String(r[k] ?? '')]))); }}>Edit</button>
          <button onClick={() => window.confirm('Delete this entry?') && run(supabase.from(table).delete().eq('id', r.id))}>Delete</button>
        </li>))}</ul>
    </section>
  );
}
