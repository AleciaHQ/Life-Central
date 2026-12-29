import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { applyTheme } from '../lib/theme';

const PALETTES = [['ocean', 'Sky', '#19a7e8', '#06357a'], ['blossom', 'Rose', '#ffc9e4', '#f2046f'], ['sunshine', 'Autumn', '#ffae3b', '#c0601c'], ['sage', 'Sage', '#8dbb8d', '#4f7a4a'], ['sepia', 'Sepia', '#d2691e', '#7a3f26'], ['lavender', 'Lavender', '#a99be8', '#5a47a8']];
const MODES = [['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']];
const FONTS = [['system', 'iPhone'], ['poppins', 'Poppins'], ['book', 'Book Antiqua'], ['arial', 'Arial']];
const BACKGROUNDS = [['tint', 'Tinted'], ['cream', 'Cream'], ['white', 'White']];
const TABLES = ['habit_logs', 'habits', 'tasks', 'goals', 'brain_dump_entries', 'timetable_entries', 'study_sessions', 'modules', 'assessments', 'grade_scale', 'money', 'budgets', 'savings', 'debts', 'bills', 'fitness_logs', 'home_items', 'weekly_reviews', 'achievements', 'reminders'];
const START = { display_name: '', theme: 'system', palette: 'ocean', font: 'system', extras: {} as Record<string, string> };

export function Settings() {
  const [s, setS] = useState(START);
  const [saved, setSaved] = useState(START);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const extra = (k: string, v: string) => setS({ ...s, extras: { ...s.extras, [k]: v } });
  const paint = (v: typeof START) => applyTheme(v.theme, v.palette, v.font, v.extras);

  useEffect(() => {
    supabase.from('profiles').select('display_name, theme, palette, font, extras').maybeSingle().then(({ data, error }) => {
      if (error) return setMessage('Could not load your settings. Reload to try again.');
      if (data) { const v = { ...data, display_name: data.display_name ?? '', extras: data.extras ?? {} }; setS(v); setSaved(v); }
      setReady(true);
    });
  }, []);
  useEffect(() => { if (ready) paint(s); }, [s, ready]);
  useEffect(() => () => { if (ready) paint(saved); }, [saved, ready]);

  const save = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return setMessage('Please log in again.');
    const { error } = await supabase.from('profiles').upsert({ id: data.user.id, ...s });
    if (error) return setMessage('Could not save. Please try again.');
    setSaved(s); setMessage('Saved.');
  };
  const backup = async () => {
    setBusy(true);
    const out: Record<string, unknown> = { exported: new Date().toISOString() };
    for (const table of ['profiles', 'reminder_preferences', ...TABLES]) {
      const { data, error } = await supabase.from(table).select('*');
      if (error) { setBusy(false); return setMessage(`Backup stopped: could not read ${table}. Please try again.`); }
      out[table] = data;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
    a.download = 'life-central-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    setBusy(false); setMessage('Backup downloaded. Keep it somewhere private.');
  };
  const erase = async () => {
    if (window.prompt('This permanently removes your entries. Type ERASE to continue.') !== 'ERASE') return;
    setBusy(true);
    for (const table of TABLES) {
      const { error } = await supabase.from(table).delete().not('id', 'is', null);
      if (error) { setBusy(false); return setMessage(`Stopped at ${table}. Some entries remain.`); }
    }
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      await supabase.from('reminder_preferences').delete().eq('user_id', data.user.id);
      const files = (await supabase.storage.from('timetables').list(data.user.id)).data ?? [];
      if (files.length) await supabase.storage.from('timetables').remove(files.map((f) => `${data.user!.id}/${f.name}`));
    }
    setBusy(false); setMessage('Your entries are erased. Your account and settings remain.');
  };
  const chips = (value: string, options: string[][], pick: (v: string) => void) => (
    <div className="row">{options.map(([v, label]) => <button key={v} aria-pressed={value === v} onClick={() => pick(v)}>{label}</button>)}</div>
  );
  const input = (label: string, key: string, type = 'text') => (
    <label>{label}<input type={type} maxLength={60} value={s.extras[key] ?? ''} onChange={(e) => extra(key, e.target.value)} /></label>
  );

  return (
    <>
      <div className="hero center"><h1>Settings &amp; you</h1><p>Make Life Central yours.</p></div>
      <section>
        <h2>About you</h2>
        <label>Your name<input value={s.display_name} maxLength={60} onChange={(e) => setS({ ...s, display_name: e.target.value })} /></label>
      </section>
      <section>
        <h2>Look &amp; Feel</h2>
        <div className="swatches">{PALETTES.map(([v, label, a, b]) => (
          <button key={v} aria-pressed={s.palette === v} onClick={() => setS({ ...s, palette: v })}>
            <span><i style={{ background: a }} /><i style={{ background: b }} /></span>{label}
          </button>))}</div>
        <label>Or pick any accent colour<input type="color" value={s.extras.accent || '#007aff'} onChange={(e) => extra('accent', e.target.value)} /></label>
        <button onClick={() => extra('accent', '')}>Use theme colour</button>
        <h2>Text size</h2>{chips(s.extras.size ?? 'normal', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']], (v) => extra('size', v))}
        <h2>Background</h2>{chips(s.extras.background ?? 'tint', BACKGROUNDS, (v) => extra('background', v))}
        <h2>Mode</h2>{chips(s.theme, MODES, (v) => setS({ ...s, theme: v }))}
        <h2>Font</h2>{chips(s.font, FONTS, (v) => setS({ ...s, font: v }))}
      </section>
      <section>
        <h2>How to use Life Central</h2>
        {[['Home', 'Your daily verse, activity, reports and today’s tasks.'], ['Calendar', 'Everything with a date, colour-coded. Tap a day to see it or add a task.'], ['School', 'Add classes or upload your timetable, then modules, assignments and exams.'], ['Habits', 'Add a habit, then tick it off each day to build a streak.'], ['To-do', 'Errands, shopping and jobs around the house.'], ['Brain Dump', 'Write a thought and save it. Tap a note to edit it.'], ['Reminders', 'Turn on emails or set a one-off reminder.']].map(([t, d]) => <details key={t}><summary>{t}</summary><p>{d}</p></details>)}
      </section>
      <section>
        <h2>Countdown</h2>
        {input('Count down to', 'countdown', 'date')}
        {input('Label', 'label')}
      </section>
      <button className="primary" disabled={!ready} onClick={save}>Save settings</button>
      {message && <p role="status">{message}</p>}
      <section>
        <h2>Reminders</h2>
        <a href="#reminders">Choose emails and reminders</a>
      </section>
      <section>
        <h2>Backup and data</h2>
        <div className="row"><button disabled={busy} onClick={backup}>Export backup</button><button disabled={busy} onClick={erase}>Erase my entries</button></div>
      </section>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
    </>
  );
}
