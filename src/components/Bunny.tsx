import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';

// One new outfit for every finished book.
export const OUTFITS = ['Reading glasses', 'Bow', 'Scholar cap', 'Santa hat', 'Beret', 'Crown'];
export function Bunny({ wear = '', happy = false, size = 120, act = '' }: { wear?: string; happy?: boolean; size?: number; act?: string }) {
  const line = '#2c5578';
  return (
    <svg className={`bunny ${act || (happy ? 'hop' : '')}`} viewBox="0 0 120 140" width={size} role="img" aria-label={`Bunny ${wear}`}>
      <g fill="#fff" stroke={line} strokeWidth="3">
        <ellipse cx="46" cy="34" rx="10" ry="29" transform="rotate(-10 46 34)" /><ellipse cx="76" cy="34" rx="10" ry="29" transform="rotate(10 76 34)" />
        <ellipse cx="60" cy="112" rx="30" ry="18" /><ellipse cx="60" cy="78" rx="36" ry="32" />
        <ellipse className="paw" cx="24" cy="102" rx="9" ry="12" /><ellipse className="paw" cx="96" cy="102" rx="9" ry="12" />
      </g>
      <ellipse cx="46" cy="32" rx="4" ry="19" fill="#d8dff5" transform="rotate(-10 46 32)" /><ellipse cx="76" cy="32" rx="4" ry="19" fill="#f6d5da" transform="rotate(10 76 32)" />
      <path d="M32 103 Q60 120 88 103 L88 111 Q60 128 32 111Z" fill="var(--accent)" /><text x="70" y="124" fontSize="15" fill="#f4c94e">★</text>
      {[46, 74].map((x) => happy ? <path key={x} d={`M${x - 6} 78 q6 -8 12 0`} fill="none" stroke={line} strokeWidth="3" /> : <circle className="eye" key={x} cx={x} cy="76" r="4.5" fill={line} />)}
      {[36, 84].map((x) => <ellipse key={x} cx={x} cy="88" rx="7" ry="4.5" fill="#f4bfc2" />)}
      <path d="M56 86 h8 l-4 4z M52 93 q4 5 8 0 q4 5 8 0" fill={line} stroke={line} strokeWidth="1.5" />
      {wear === 'Reading glasses' && <g fill="none" stroke={line} strokeWidth="2.5"><circle cx="46" cy="76" r="11" /><circle cx="74" cy="76" r="11" /><path d="M57 76h6" /></g>}
      {wear === 'Bow' && <path d="M82 50 l-15 -9 v18z M82 50 l15 -9 v18z" fill="var(--accent)" />}
      {wear === 'Scholar cap' && <path d="M60 36 l34 12 -34 12 -34 -12z M90 49 v18" fill="#222" stroke="#222" strokeWidth="3" />}
      {wear === 'Santa hat' && <><path d="M34 52 Q58 8 96 40 L86 52Z" fill="#d8404f" /><rect x="32" y="48" width="58" height="10" rx="5" fill="#fff" stroke={line} strokeWidth="2" /><circle cx="96" cy="40" r="7" fill="#fff" stroke={line} strokeWidth="2" /></>}
      {wear === 'Beret' && <><ellipse cx="58" cy="50" rx="30" ry="11" fill="var(--accent)" /><path d="M58 40v-7" stroke={line} strokeWidth="4" /></>}
      {wear === 'Crown' && <path d="M40 54 L38 30 L50 42 L60 24 L70 42 L82 30 L80 54Z" fill="#f4c94e" stroke="#b58a1f" strokeWidth="2" />}
    </svg>
  );
}
export function useOutfit() {
  const done = useRows<{ shelf: string }>('books').rows.filter((b) => b.shelf === 'Finished').length;
  return { done, wear: done ? OUTFITS[Math.min(done, OUTFITS.length) - 1] : '' };
}

const ACTS = ['wave', 'blink', 'hop', 'wiggle'];
export function Buddy() {
  const { done } = useOutfit();
  const [chosen, setChosen] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => { supabase.from('profiles').select('extras').maybeSingle().then(({ data }) => setChosen(data?.extras?.outfit ?? null)); }, []);
  const unlocked = OUTFITS.slice(0, done);
  const wear = chosen === '' ? '' : chosen && unlocked.includes(chosen) ? chosen : unlocked[unlocked.length - 1] ?? '';
  const pick = async (outfit: string) => {
    const id = (await supabase.auth.getUser()).data.user?.id;
    const current = await supabase.from('profiles').select('extras').maybeSingle();
    if (!id || current.error) return setError('Could not save the outfit.');
    const { error } = await supabase.from('profiles').upsert({ id, extras: { ...current.data?.extras, outfit } });
    if (error) return setError('Could not save the outfit.');
    setChosen(outfit); setError('');
  };
  return (
    <section className="buddy">
      <button key={turn} className="quiet" aria-label="Play with bunny" onClick={() => setTurn(turn + 1)}><Bunny wear={wear} act={turn ? ACTS[(turn - 1) % ACTS.length] : 'blink'} /></button>
      <div>
        <p className="bubble"><b>Hello! Ready when you are.</b><br />Tap me, then pick one small thing.</p>
        <label>Outfit<select value={wear} onChange={(e) => pick(e.target.value)}>
          <option value="">No outfit</option>
          {OUTFITS.map((o, i) => <option key={o} value={o} disabled={i >= done}>{i < done ? o : `🔒 ${o} (finish ${i + 1} book${i ? 's' : ''})`}</option>)}
        </select></label>
        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  );
}
