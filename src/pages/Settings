import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { applyTheme } from '../lib/theme';

export function Settings() {
  const [name, setName] = useState('');
  const [theme, setTheme] = useState('system');
  const [message, setMessage] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.from('profiles').select('display_name, theme').maybeSingle().then(({ data, error }) => {
      if (error) return setMessage('Could not load your settings. Reload to try again.');
      if (data) { setName(data.display_name ?? ''); setTheme(data.theme); }
      setReady(true);
    });
  }, []);

  const save = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return setMessage('Please log in again.');
    const { error } = await supabase.from('profiles').upsert({ id: data.user.id, display_name: name.trim(), theme });
    if (error) return setMessage('Could not save. Please try again.');
    applyTheme(theme); setMessage('Settings saved.');
  };

  return (
    <>
      <h1>Settings</h1>
      <section>
        <label>Your name<input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
        <label>Theme<select value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="system">Match my device</option><option value="light">Light</option><option value="dark">Dark</option>
        </select></label>
        <button className="primary" onClick={save} disabled={!ready}>Save settings</button>
        {message && <p role="status">{message}</p>}
      </section>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
    </>
  );
}
