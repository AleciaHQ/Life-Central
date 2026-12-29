import { useEffect, useState } from 'react';
import { Mascot, OPTIONS, DEFAULT, type Look } from '../components/Mascot';
import { supabase } from '../lib/supabase';

type Saved = { look: Look; favourites: Look[] };
const fetchSaved = async (): Promise<Saved | null> => {
  const { data, error } = await supabase.from('profiles').select('mascot').maybeSingle();
  return error ? null : { look: DEFAULT, favourites: [], ...data?.mascot };
};

export function Companion() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => { fetchSaved().then((s) => s ? setSaved(s) : setMessage('Could not load your companion. Reload to try again.')); }, []);
  if (!saved) return <p>{message || 'Loading'}</p>;
  const { look, favourites } = saved;
  const save = async (next: Saved, note: string) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return setMessage('Please log in again.');
    const { error } = await supabase.from('profiles').upsert({ id: data.user.id, mascot: next });
    if (error) return setMessage('Could not save. Please try again.');
    setSaved(next); setMessage(note);
  };
  return (
    <>
      <h1>My companion</h1>
      <section style={{ textAlign: 'center' }}>
        <Mascot look={look} size={220} />
        {(Object.keys(OPTIONS) as (keyof Look)[]).map((k) => (
          <label key={k} style={{ textTransform: 'capitalize', textAlign: 'left' }}>{k}
            <select value={look[k]} onChange={(e) => setSaved({ look: { ...look, [k]: e.target.value }, favourites })}>{OPTIONS[k].map((o) => <option key={o}>{o}</option>)}</select>
          </label>))}
        <button className="primary" onClick={() => save(saved, 'Saved. Your companion is ready.')}>Wear this</button>{' '}
        <button onClick={() => save({ look, favourites: [...favourites, look] }, 'Outfit added to favourites.')}>Save as favourite</button>
        {message && <p role="status">{message}</p>}
      </section>
      {favourites.length > 0 && <section><h2>Favourite outfits</h2><div className="row">{favourites.map((f, i) => (
        <div key={i}><Mascot look={f} size={100} />
          <button onClick={() => save({ look: f, favourites }, 'Outfit on.')}>Wear</button>
          <button onClick={() => save({ look, favourites: favourites.filter((_, j) => j !== i) }, 'Removed.')}>Remove</button>
        </div>))}</div></section>}
    </>
  );
}

export function Buddy({ happy }: { happy: boolean }) {
  const [look, setLook] = useState<Look | null>(null);
  const [name, setName] = useState('');
  useEffect(() => { supabase.from('profiles').select('extras').maybeSingle().then(({ data }) => setName(data?.extras?.buddy ?? '')); }, []);
  useEffect(() => { fetchSaved().then((s) => s && setLook(s.look)); }, []);
  if (!look) return null;
  return <a href="#companion" aria-label="Change my companion" style={{ float: 'right' }}><Mascot look={look} happy={happy} size={110} /><br />{name}</a>;
}
