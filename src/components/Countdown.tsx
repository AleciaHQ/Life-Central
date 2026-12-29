import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { todayISO } from '../lib/date';

export function Countdown() {
  const [x, setX] = useState<Record<string, string>>({});
  useEffect(() => { supabase.from('profiles').select('extras').maybeSingle().then(({ data }) => setX(data?.extras ?? {})); }, []);
  if (!x.countdown) return null;
  const days = Math.round((Date.parse(x.countdown) - Date.parse(todayISO())) / 864e5);
  if (days < 0) return null;
  return <section className="center"><p className="big">{days}</p><p>days to {x.label || x.countdown}</p></section>;
}
