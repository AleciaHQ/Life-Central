import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export const supabase = createClient(url, key, { auth: { flowType: 'pkce' } });

export async function checkConnection(): Promise<boolean> {
  try {
    const res = await fetch(`${url}/auth/v1/health`, { headers: { apikey: key } });
    return res.ok;
  } catch {
    return false;
  }
}
