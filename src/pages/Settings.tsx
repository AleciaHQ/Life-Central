import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { GoalSettings } from '../components/Goals';
import { applyTheme } from '../lib/theme';

const PALETTES = [['blush', 'Blush', '#e9b4b4', '#b04a50'], ['plum', 'Plum night', '#3a0f22', '#ff8fab'], ['mint', 'Mint', '#cfe8d6', '#2f6b4f'], ['latte', 'Latte', '#ead9c3', '#8a5a36'], ['olive', 'Olive', '#3d451f', '#f0585d'], ['ocean', 'Sky', '#19a7e8', '#06357a'], ['blossom', 'Rose', '#ffc9e4', '#f2046f'], ['sunshine', 'Autumn', '#ffae3b', '#c0601c'], ['sage', 'Sage', '#8dbb8d', '#4f7a4a'], ['sepia', 'Sepia', '#d2691e', '#7a3f26'], ['lavender', 'Lavender', '#a99be8', '#5a47a8']];
const MODES = [['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']];
const FONTS = [['poppins', 'Poppins'], ['inter', 'Inter'], ['dm-sans', 'DM Sans'], ['nunito', 'Nunito']];
const BACKGROUNDS = [['tint', 'Tinted'], ['cream', 'Cream'], ['white', 'White']];
const TABLES = ['habit_logs', 'habits', 'tasks', 'goals', 'brain_dump_entries', 'timetable_entries', 'study_sessions', 'modules', 'assessments', 'grade_scale', 'money', 'budgets', 'savings', 'debts', 'bills', 'fitness_logs', 'home_items', 'weekly_reviews', 'achievements', 'reminders', 'books', 'day_stats', 'pantry', 'mood_logs', 'water_logs'];
const START = { display_name: '', theme: 'system', palette: 'blush', font: 'poppins', extras: {} as Record<string, string> };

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
      if (data) { const v = { ...data, display_name: data.display_name ?? '', font: ['poppins', 'inter', 'dm-sans', 'nunito'].includes(data.font) ? data.font : 'poppins', extras: data.extras ?? {} }; setS(v); setSaved(v); }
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
      <div className="hero center"><h1>Settings &amp; <em>you</em></h1><p>Make Life Central yours.</p></div>
      <section>
        <h2>About you</h2>
        <label>Your name<input value={s.display_name} maxLength={60} onChange={(e) => setS({ ...s, display_name: e.target.value })} /></label>
      </section>
      <section>
        <h2>Look &amp; Feel</h2>
        <div className="swatches">{PALETTES.map(([v, label, a, b]) => (
          <button key={v} aria-pressed={s.palette === v} onClick={() => setS({ ...s, palette: v, extras: { ...s.extras, accent: '' } })}>
            <span><i style={{ background: a }} /><i style={{ background: b }} /></span>{label}
          </button>))}</div>
        <label>Or pick any accent colour<input type="color" value={s.extras.accent || '#007aff'} onChange={(e) => extra('accent', e.target.value)} /></label>
        <button onClick={() => extra('accent', '')}>Use theme colour</button>
        <h2>Text size</h2>{chips(s.extras.size ?? 'normal', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']], (v) => extra('size', v))}
        <h2>Glass style</h2>{chips(s.extras.glass ?? 'frosted', [['clear', 'Clear'], ['frosted', 'Frosted'], ['blur', 'Blur']], (v) => extra('glass', v))}
        <h2>Background shapes</h2>{chips(s.extras.backdrop ?? 'circles', [['circles', 'Circles'], ['stars', 'Stars'], ['hearts', 'Hearts'], ['none', 'Plain']], (v) => extra('backdrop', v))}
        <h2>Background</h2>{chips(s.extras.background ?? 'tint', BACKGROUNDS, (v) => extra('background', v))}
        <h2>Mode</h2>{chips(s.theme, MODES, (v) => setS({ ...s, theme: v }))}
        <h2>Font for the whole app</h2><p className="settings-font-note">Choose a modern typeface for the entire app. Your saved choice also applies to the navigation, pop-ups, forms and Settings.</p>{chips(s.font, FONTS, (v) => setS({ ...s, font: v }))}
      </section>
      <section>
        <h2>How to use Life Central</h2>
        {[
          ['Getting around', ['Use the menu on the left. Tap ☰ to show or hide the names.', 'Tap “Life Central” at the top to return Home.']],
          ['Home', ['See your greeting, the daily verse with its explanation, and your activity.', 'Tap Daily, Weekly or Monthly to change the pie chart. It shows the share of entries you added in each area.', 'Add today’s tasks at the bottom and tick them when done.', 'Use Progress report to pick a period and download it.']],
          ['Calendar', ['Switch between Week and Month, and use the arrows to move.', 'Tap a day to see everything on it, each type in its own colour.', 'To add a task, tap the day, type it under the calendar and press Add.']],
          ['School', ['Enter your school and programme at the top and press Save.', 'Add each class with its day and time. It repeats every week.', 'Upload a timetable file if you want it close by. Classes are still typed in.', 'Enter your grading scale first, then modules. Your GPA is worked out from them.', 'Add assignments and exams with a date so they show on the calendar. Press Edit to change the status or add a result.']],
          ['Habits', ['Tap a suggestion or type your own under New habit.', 'Tick a habit each day to build a streak.', 'Tap the water cups to fill them.']],
          ['Health', ['Log an activity, date and minutes. The chart shows the last 7 days.', 'Weight is optional.']],
          ['To-do', ['Add errands, shopping or maintenance.', 'Press Edit and set the status to Done when finished.']],
          ['Brain Dump', ['Type a thought and press Save thought.', 'Tap a note’s text to change it. It saves when you tap outside the note.']],
          ['Reminders', ['Type what to remember and choose a date and time.', 'Press Save reminder.', 'Tap Google Calendar or Apple Calendar and save the event so your phone alerts you.']],
          ['Weekly Reset and Achievements', ['On Sunday, pick the date and answer any questions you like.', 'Add an achievement to see your totals and a chart by area.']],
          ['Settings', ['Changes to colours, fonts, text size and background preview straight away.', 'Press Save settings to keep them.', 'Export backup downloads your entries. Erase removes them permanently.']],
        ].map(([t, steps]) => <details key={t as string}><summary>{t}</summary><ol>{(steps as string[]).map((d) => <li key={d}>{d}</li>)}</ol></details>)}
      </section>
      <GoalSettings />
      <section>
        <h2>Countdown</h2>
        {input('Count down to', 'countdown', 'date')}
        {input('Label', 'label')}
      </section>
      <button className="primary" disabled={!ready} onClick={save}>Save settings</button>
      {message && <p role="status">{message}</p>}
      <section>
        <h2>Reminders</h2>
        <a href="#reminders">Set a reminder</a>
      </section>
      <section>
        <h2>Backup and data</h2>
        <div className="row"><button disabled={busy} onClick={backup}>Export backup</button><button disabled={busy} onClick={erase}>Erase my entries</button></div>
      </section>
      <section className="know">
        <h2>Good <em>to know</em></h2>
        {[['Your phone and computer stay in step.', 'Log in with the same account. Refresh to see changes made on the other device.'], ['Calendar entries are added by you.', 'Life Central does not connect to Google or Apple calendars.'], ['Phone alerts come from your calendar.', 'Add a reminder to Google or Apple Calendar to be notified. Deleting it here does not delete it there.'], ['Add to Home Screen.', 'On iPhone, open the site in Safari, tap Share, then Add to Home Screen. On Android, use the Chrome menu.'], ['Book covers need a picture link.', 'A link to a web page or PDF will not show as a cover.']].map(([t, d]) => <p key={t}><b>{t}</b> {d}</p>)}
      </section>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
    </>
  );
}
