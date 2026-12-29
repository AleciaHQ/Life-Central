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
      <div className="logo" aria-hidden="true"><i /><i /><i /></div>
      <h1>Life Central</h1>
      <p className="muted">Your Life, Organized. Your Goals, in Motion.</p>
      {mode !== 'reset' && <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>}
      {mode !== 'forgot' && <label>{mode === 'reset' ? 'New password' : 'Password'}<input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>}
      <button className="primary" disabled={busy}>{TITLE[mode]}</button>
      {message && <p role="status">{message}</p>}
      {mode === 'login' && <><button type="button" onClick={() => go('register')}>Create an account</button><button type="button" onClick={() => go('forgot')}>Forgot password</button></>}
      {(mode === 'register' || mode === 'forgot') && <button type="button" onClick={() => go('login')}>Back to log in</button>}
    </form></div>
  );
}
