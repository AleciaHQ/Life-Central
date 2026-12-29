import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { celebrate } from './Avatar';
import { useEvents } from './Events';
import { todayISO } from '../lib/date';

function AddLine({ label, onAdd }: { label: string; onAdd: (v: string) => Promise<boolean> }) {
  const [v, setV] = useState('');
  return <form className="row" onSubmit={async (e) => { e.preventDefault(); if (v.trim() && await onAdd(v.trim())) setV(''); }}><input aria-label={label} placeholder={label} maxLength={100} value={v} onChange={(e) => setV(e.target.value)} /><button aria-label={label}>＋</button></form>;
}

export function Tracks() {
  const tracks = useRows<{ id: string; name: string }>('study_tracks');
  const steps = useRows<{ id: string; track_id: string; title: string; done: boolean }>('study_steps');
  const tick = async (id: string, done: boolean, last: boolean) => { if (await steps.run(supabase.from('study_steps').update({ done }).eq('id', id)) && done && last) celebrate('You completed a study track.'); };
  return (
    <section>
      <h2>Study tracks</h2>
      <p className="muted">One track per course or skill. Ticking steps moves the bar.</p>
      {tracks.rows.map((t) => {
        const list = steps.rows.filter((s) => s.track_id === t.id);
        const done = list.filter((s) => s.done).length;
        return (
          <div key={t.id} className="track-card">
            <div className="row between"><b>{t.name}</b><small className="muted">{done} of {list.length} steps</small><button onClick={() => window.confirm('Delete this track and its steps?') && tracks.run(supabase.from('study_tracks').delete().eq('id', t.id))}>Delete</button></div>
            <progress value={done} max={list.length || 1} />
            <ul>{list.map((s) => <li key={s.id}><label className="check"><input type="checkbox" checked={s.done} onChange={(e) => tick(s.id, e.target.checked, done === list.length - 1)} /><span>{s.title}</span></label><button aria-label={`Delete ${s.title}`} onClick={() => steps.run(supabase.from('study_steps').delete().eq('id', s.id))}>✕</button></li>)}</ul>
            <AddLine label="Add a step" onAdd={(title) => steps.run(supabase.from('study_steps').insert({ track_id: t.id, title }))} />
          </div>
        );
      })}
      <AddLine label="Add a study track" onAdd={(name) => tracks.run(supabase.from('study_tracks').insert({ name }))} />
      {(tracks.error || steps.error) && <p role="alert">{tracks.error || steps.error}</p>}
    </section>
  );
}

export function ModuleCards() {
  const modules = useRows<any>('modules');
  const work = useRows<any>('assessments').rows;
  const slots = useRows<any>('timetable_entries').rows;
  // Keeps only a small copy of the picture.
  const picture = async (id: string, file?: File) => {
    if (!file) return;
    const img = await createImageBitmap(file);
    const c = document.createElement('canvas');
    const s = Math.min(1, 480 / img.width);
    c.width = img.width * s; c.height = img.height * s;
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    modules.run(supabase.from('modules').update({ image: c.toDataURL('image/jpeg', 0.75) }).eq('id', id));
  };
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (!modules.rows.length) return <p className="muted">Add a module below and its card appears here.</p>;
  return (
    <div className="modcards">{modules.rows.map((m) => {
      const names = [m.name, m.code].filter(Boolean).map((n: string) => n.toLowerCase());
      const due = work.filter((w) => names.includes((w.module ?? '').trim().toLowerCase()) && !['Done', 'Submitted'].includes(w.status) && (!w.due_date || w.due_date >= todayISO())).sort((a, b) => (a.due_date ?? '9').localeCompare(b.due_date ?? '9'));
      const time = m.class_time || slots.filter((s) => names.includes(s.title.toLowerCase())).map((s) => `${days[s.weekday]} ${s.start_time.slice(0, 5)}`).join(', ');
      return (
        <section key={m.id} className="modcard">
          <label className="modpic">{m.image ? <img src={m.image} alt="" /> : <span>📘<small>Add a picture</small></span>}<input type="file" accept="image/*" onChange={(e) => picture(m.id, e.target.files?.[0])} /></label>
          <h2>{m.name}</h2>
          <p className="muted">{m.code}</p><p>🕒 {time || 'No time yet'}</p><p>👩‍🏫 {m.lecturer || 'No lecturer yet'}</p>
          <p className={due.length ? 'duetag' : 'muted'}>{due.length ? `${due.length} upcoming: ${due[0].title}${due[0].due_date ? `, ${due[0].due_date}` : ''}` : 'Nothing due'}</p>
        </section>
      );
    })}</div>
  );
}
