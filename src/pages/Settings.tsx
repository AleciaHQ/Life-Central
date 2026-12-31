import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { applyTheme } from '../lib/theme';

type Appearance = {
  theme: string;
  palette: string;
  font: string;
  extras: Record<string, string>;
};

const APPEARANCE_KEY = 'home-central-appearance-v1';
const START: Appearance = { theme: 'light', palette: 'blush', font: 'poppins', extras: {} };
const PALETTES = [
  ['blush', 'Blush', '#e9b4b4', '#b04a50'], ['plum', 'Plum night', '#3a0f22', '#ff8fab'],
  ['mint', 'Mint', '#cfe8d6', '#2f6b4f'], ['latte', 'Latte', '#ead9c3', '#8a5a36'],
  ['olive', 'Olive', '#3d451f', '#f0585d'], ['ocean', 'Sky', '#19a7e8', '#06357a'],
  ['blossom', 'Rose', '#ffc9e4', '#f2046f'], ['sunshine', 'Sunshine', '#ffae3b', '#c0601c'],
  ['sage', 'Sage', '#8dbb8d', '#4f7a4a'], ['sepia', 'Sepia', '#d2691e', '#7a3f26'],
  ['lavender', 'Lavender', '#a99be8', '#5a47a8'],
];
const FONTS = [['poppins', 'Poppins'], ['inter', 'Inter'], ['dm-sans', 'DM Sans'], ['nunito', 'Nunito']];
const MODES = [['light', 'Light'], ['dark', 'Dark'], ['system', 'Auto']];
const BACKGROUNDS = [['tint', 'Tinted'], ['cream', 'Cream'], ['white', 'White']];

function readAppearance(): Appearance {
  try {
    const value = localStorage.getItem(APPEARANCE_KEY);
    if (!value) return START;
    const parsed = JSON.parse(value) as Partial<Appearance>;
    return {
      ...START,
      ...parsed,
      font: FONTS.some(([key]) => key === parsed.font) ? parsed.font! : 'poppins',
      extras: { ...(parsed.extras || {}) },
    };
  } catch {
    return START;
  }
}

function saveAppearance(value: Appearance) {
  try { localStorage.setItem(APPEARANCE_KEY, JSON.stringify(value)); } catch { /* Browser storage may be unavailable. */ }
}

export function Settings() {
  const [s, setS] = useState<Appearance>(readAppearance);
  const [ready, setReady] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const userEdited = useRef(false);

  useEffect(() => {
    applyTheme(s.theme, s.palette, s.font, s.extras);
    let active = true;
    const loadRemoteAppearance = async () => {
      let hasLocalPreference = false;
      try { hasLocalPreference = Boolean(localStorage.getItem(APPEARANCE_KEY)); } catch { /* Continue with account preferences. */ }
      try {
        const { data, error } = await supabase.from('profiles').select('theme, palette, font, extras').maybeSingle();
        if (!active) return;
        if (data && !hasLocalPreference && !userEdited.current) {
          const next: Appearance = {
            theme: data.theme || START.theme,
            palette: data.palette || START.palette,
            font: FONTS.some(([key]) => key === data.font) ? data.font : 'poppins',
            extras: data.extras || {},
          };
          setS(next);
          saveAppearance(next);
          applyTheme(next.theme, next.palette, next.font, next.extras);
        } else if (error) {
          setMessage('Your appearance is being kept on this device.');
        }
      } catch {
        if (active) setMessage('Your appearance is being kept on this device.');
      } finally {
        if (active) setReady(true);
      }
    };
    void loadRemoteAppearance();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    applyTheme(s.theme, s.palette, s.font, s.extras);
    saveAppearance(s);
  }, [s]);

  const change = (patch: Partial<Appearance>) => {
    userEdited.current = true;
    const next = { ...s, ...patch };
    setS(next);
    applyTheme(next.theme, next.palette, next.font, next.extras);
    saveAppearance(next);
    setMessage('Preview updated. Save to sync your preferences to your account.');
  };
  const extra = (key: string, value: string) => change({ extras: { ...s.extras, [key]: value } });

  const chips = (value: string, options: string[][], pick: (v: string) => void) => (
    <div className="settings-option-row">
      {options.map(([key, label]) => (
        <button type="button" key={key} aria-pressed={value === key} onClick={() => pick(key)}>{label}</button>
      ))}
    </div>
  );

  const signOut = async () => {
    setSaving(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setMessage('You have signed out.');
    } catch {
      setMessage('Unable to sign out at the moment. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const save = async () => {
    setSaving(true);
    saveAppearance(s);
    applyTheme(s.theme, s.palette, s.font, s.extras);
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setMessage('Saved on this device. Sign in to sync appearance across devices.');
        return;
      }
      const { error } = await supabase.from('profiles').upsert({
        id: data.user.id,
        theme: s.theme,
        palette: s.palette,
        font: s.font,
        extras: s.extras,
      });
      if (error) throw error;
      setMessage('Appearance saved to your account and this device.');
    } catch {
      setMessage('Saved on this device. Account sync was unavailable, but your choices are kept here.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel settings-look-panel">
      <div className="settings-look-heading">
        <span className="eyebrow">PERSONALISE YOUR SPACE</span>
        <h2>Look &amp; Feel</h2>
        <p>Choose the colours, typeface and atmosphere used throughout Life Central.</p>
      </div>
      <div className="settings-control-group">
        <div><h3>Colour palette</h3><p>Choose the overall colour mood for your workspace.</p></div>
        <div className="settings-palette-grid">
          {PALETTES.map(([key, label, first, second]) => (
            <button type="button" key={key} aria-pressed={s.palette === key} onClick={() => change({ palette: key, extras: { ...s.extras, accent: '' } })}>
              <span className="settings-palette-swatch"><i style={{ background: first }}/><i style={{ background: second }}/></span>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <label className="settings-field">Custom accent colour
          <input type="color" value={s.extras.accent || '#9679a4'} onChange={(event) => extra('accent', event.target.value)}/>
        </label>
        <button type="button" className="settings-reset-accent" onClick={() => extra('accent', '')}>Use selected palette colour</button>
      </div>
      <div className="settings-control-group">
        <div><h3>Font throughout the app</h3><p className="settings-font-note">This changes headings, paragraphs, menus, buttons, forms and pop-ups on every screen.</p></div>
        {chips(s.font, FONTS, (font) => change({ font }))}
      </div>
      <div className="settings-control-group">
        <div><h3>Text size</h3><p>Adjust the general reading size.</p></div>
        {chips(s.extras.size || 'normal', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']], (value) => extra('size', value))}
      </div>
      <div className="settings-control-group">
        <div><h3>Display mode</h3><p>Choose a light, dark or device-matched appearance.</p></div>
        {chips(s.theme, MODES, (theme) => change({ theme }))}
      </div>
      <div className="settings-control-group">
        <div><h3>Glass style</h3><p>Control how frosted the cards and panels appear.</p></div>
        {chips(s.extras.glass || 'frosted', [['clear', 'Clear'], ['frosted', 'Frosted'], ['blur', 'Blur']], (value) => extra('glass', value))}
      </div>
      <div className="settings-control-group">
        <div><h3>Background shapes</h3><p>Keep the soft shapes or choose a quieter backdrop.</p></div>
        {chips(s.extras.backdrop || 'circles', [['circles', 'Circles'], ['stars', 'Stars'], ['hearts', 'Hearts'], ['none', 'Plain']], (value) => extra('backdrop', value))}
      </div>
      <div className="settings-control-group">
        <div><h3>Page background</h3><p>Set the base surface behind your cards.</p></div>
        {chips(s.extras.background || 'tint', BACKGROUNDS, (value) => extra('background', value))}
      </div>
      <div className="settings-save-row">
        <button type="button" className="button button-plum" disabled={!ready || saving} onClick={save}>{saving ? 'Saving…' : 'Save appearance'} <span>✓</span></button>
        <p role="status">{message || 'Your choices preview immediately and are saved on this device.'}</p>
      </div>
      <div className="settings-account-row">
        <div><h3>Account</h3><p>Sign out when you are finished with Life Central on this device.</p></div>
        <button type="button" className="settings-signout" disabled={saving} onClick={signOut}>Sign out ↗</button>
      </div>
    </section>
  );
}
