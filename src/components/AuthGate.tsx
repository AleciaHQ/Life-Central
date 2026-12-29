import { useEffect, useState, type ReactNode, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { applyTheme } from '../lib/theme';

type Mode = 'login' | 'register' | 'forgot' | 'reset';
const TITLE = { login: 'Log in', register: 'Create account', forgot: 'Send reset link', reset: 'Save new password' };
const here = () => window.location.origin + window.location.pathname;

export function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>();
  const [mode, setMode] = useState<Mode>(new URLSearchParams(location.search).has('reset') ? 'reset' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setMode('reset');
      setSession(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) { applyTheme('system'); return; }
    supabase.from('profiles').select('theme, palette, font, extras').eq('id', userId).maybeSingle()
      .then(({ data }) => applyTheme(data?.theme ?? 'system', data?.palette, data?.font, data?.extras));
  }, [userId]);

  if (session === undefined) return <p className="auth">Loading</p>;
  if (session && mode !== 'reset') return <>{children}</>;

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setMessage('');
    const { data, error } =
      mode === 'login' ? await supabase.auth.signInWithPassword({ email, password })
      : mode === 'register' ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: here() } })
      : mode === 'forgot' ? await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${here()}?reset=1` })
      : await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMessage(error.message);
    if (mode === 'register' && data && 'session' in data && !data.session) setMessage('Check your email and open the confirmation link in this browser.');
    if (mode === 'forgot') setMessage('If that email has an account, a reset link is on its way.');
    if (mode === 'reset') { history.replaceState(null, '', here()); setMode('login'); }
  };
  const go = (m: Mode) => { setMode(m); setMessage(''); };

  return (
    <div className="login"><form className="auth" onSubmit={submit}>
      <div className="row between"><span>Life Central</span>
        <button type="button" className="textlink" onClick={() => go(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Sign up' : 'Log in'}</button></div>
      <h1>{mode === 'login' ? 'Log in' : mode === 'register' ? 'Sign up' : mode === 'forgot' ? 'Reset' : 'New password'}</h1>
      <p className="muted">Your Life, Organized. Your Goals, in Motion.</p>
      {mode !== 'reset' && <label className="field"><span aria-hidden="true">@</span><input type="email" aria-label="Email" placeholder="E-mail address" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>}
      {mode !== 'forgot' && <label className="field"><span aria-hidden="true">🔑</span><input type="password" aria-label="Password" placeholder={mode === 'reset' ? 'New password' : 'Password'} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        {mode === 'login' && <button type="button" onClick={() => go('forgot')}>I forgot</button>}</label>}
      <div className="row between"><small>{TITLE[mode]}</small><button className="go" aria-label={TITLE[mode]} disabled={busy}>›</button></div>
      {message && <p role="status">{message}</p>}
    </form></div>
  );
}
