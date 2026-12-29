import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

export function useRows<T>(table: string) {
  const [rows, setRows] = useState<T[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select('*').order('created_at');
    if (error) setError('Could not load. Check your connection and reload.');
    else setRows(data as T[]);
    setLoading(false);
  }, [table]);
  // Every list and calendar showing this table refreshes after a change.
  useEffect(() => {
    load();
    window.addEventListener(`changed:${table}`, load);
    return () => window.removeEventListener(`changed:${table}`, load);
  }, [load, table]);
  const run = async (action: PromiseLike<{ error: unknown }>) => {
    const { error } = await action;
    setError(error ? 'That didn’t save. Please try again.' : '');
    if (!error) window.dispatchEvent(new Event(`changed:${table}`));
    return !error;
  };
  return { rows, error, loading, run };
}
export type Goal = { id: string; title: string; category: string | null; deadline: string | null; completed_at: string | null; notes: string | null };
export type Task = { id: string; goal_id: string | null; title: string; priority: number; due_date: string | null; due_time: string | null; completed_at: string | null };
export type Slot = { id: string; title: string; weekday: number; start_time: string; end_time: string; location: string | null };
