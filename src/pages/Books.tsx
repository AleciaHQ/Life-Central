import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { Bunny, OUTFITS, useOutfit } from '../components/Bunny';
import { celebrate } from '../components/Avatar';

type Book = { id: string; title: string; author: string | null; category: string; shelf: string; total_pages: number | null; page: number | null; colour: string; cover_url: string | null; book_url: string | null; rating: number; favourite: boolean; quotes: string[]; finished_at: string | null };
const SHELVES = ['Want to read', 'Reading', 'Finished'];
const TYPES = ['Fiction', 'Life story', 'Self-growth', 'Faith', 'Business', 'Tech & data', 'Study', 'Romance', 'Other'];
const COLOURS = [['#3b8fd0', 'Cobalt'], ['#465c2f', 'Olive'], ['#c2607a', 'Rose'], ['#7b68c4', 'Lavender'], ['#d9803a', 'Tangerine'], ['#2b2926', 'Charcoal'], ['#9a2f3f', 'Cherry']];
const BLANK = { title: '', author: '', category: 'Fiction', shelf: 'Want to read', total_pages: '', page: '', colour: '#3b8fd0', cover_url: '', book_url: '' };

// The cover picture wraps the side of the book, with a shade so the title stays readable.
const spine = (b: Book) => (b.cover_url ? `linear-gradient(rgb(0 0 0 / .42), rgb(0 0 0 / .42)), url("${encodeURI(b.cover_url)}") center / cover, ${b.colour}` : b.colour);
const Cover = ({ b }: { b: Book }) => (
  <span className="cover" style={{ background: b.colour }}>
    <b>{b.title}</b>
    {b.cover_url && <img key={b.cover_url} src={b.cover_url} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
  </span>
);

export function Books() {
  const books = useRows<Book>('books');
  const [openId, setOpenId] = useState('');
  const [form, setForm] = useState<typeof BLANK | null>(null);
  const [quote, setQuote] = useState('');
  const open = books.rows.find((b) => b.id === openId);
  const finished = books.rows.filter((b) => b.shelf === 'Finished');
  const update = (b: Book, values: Partial<Book>) => books.run(supabase.from('books').update(values).eq('id', b.id));
  const move = async (b: Book, shelf: string) => { if (await update(b, { shelf }) && shelf === 'Finished' && b.shelf !== 'Finished') celebrate(`You finished ${b.title}.`); };
  const close = () => { setOpenId(''); setForm(null); setQuote(''); };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const values = { ...form, title: form.title.trim(), author: form.author || null, total_pages: Number(form.total_pages) || null, page: form.page === '' ? null : Number(form.page), cover_url: form.cover_url.trim() || null, book_url: form.book_url.trim() || null };
    if (await books.run(open ? supabase.from('books').update(values).eq('id', open.id) : supabase.from('books').insert(values))) close();
  };
  const field = (key: keyof typeof BLANK, label: string, type = 'text') => (
    <label>{label}<input type={type} required={key === 'title'} min={type === 'number' ? 0 : undefined} pattern={type === 'url' ? 'https://.*' : undefined} value={form![key]} onChange={(e) => setForm({ ...form!, [key]: e.target.value })} /></label>
  );
  const choose = (key: keyof typeof BLANK, label: string, options: string[][]) => (
    <label>{label}<select value={form![key]} onChange={(e) => setForm({ ...form!, [key]: e.target.value })}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  );

  return (
    <>
      <h1>My <em>books</em></h1>
      <Buddy />
      <Goal done={books.rows.filter((b) => b.finished_at?.startsWith(todayISO().slice(0, 4))).length} />
      <section>
        <h2>My finished <em>pile</em></h2>
        <p className="muted">{finished.length ? `${finished.length} finished. Tap a spine to open the book.` : 'Finish a book and it lands here.'}</p>
        <div className="pile">{finished.map((b, i) => (
          <button key={b.id} onClick={() => setOpenId(b.id)} style={{ background: spine(b), width: `${94 - (i * 7) % 16}%`, minHeight: Math.min(58, 34 + (b.total_pages ?? 200) / 25), marginLeft: `${((i * 5) % 9) - 4}%` }}>
            <b>{b.title}</b><small>{b.author}</small>
          </button>))}</div>
        <button onClick={() => setForm({ ...BLANK, shelf: 'Finished' })}>＋ Add a finished book</button>
      </section>
      {['Reading'].map((shelf) => {
        const list = books.rows.filter((b) => b.shelf === shelf);
        return (
          <section key={shelf}>
            <div className="row between"><h2>{shelf === 'Reading' ? 'On my nightstand' : 'Up next'}</h2><button onClick={() => setForm({ ...BLANK, shelf })}>＋ Add</button></div>
            {!list.length && <p className="muted">Nothing here yet.</p>}
            <ul>{list.map((b) => (
              <li key={b.id}>
                <button className="bookline" onClick={() => setOpenId(b.id)}>
                  <Cover b={b} />
                  <span><strong>{b.favourite ? '♥ ' : ''}{b.title}</strong><small className="muted">{b.author} · {b.category}</small>
                    {shelf === 'Reading' && b.total_pages ? <><progress value={b.page ?? 0} max={b.total_pages} /><small className="muted">Page {b.page ?? 0} of {b.total_pages}</small></> : null}</span>
                </button>
              </li>))}</ul>
          </section>
        );
      })}
      <section>
        <div className="row between"><h2>Want to <em>read</em></h2><button onClick={() => setForm({ ...BLANK, shelf: 'Want to read' })}>＋ Add</button></div>
        <div className="bookshelf">{books.rows.filter((b) => b.shelf === 'Want to read').map((b, i) => (
          <button key={b.id} title={b.title} onClick={() => setOpenId(b.id)} style={{ background: spine(b), height: 150 + (i * 23) % 46, width: Math.min(52, 30 + (b.total_pages ?? 250) / 30) }}><span>{b.title}</span></button>))}</div>
      </section>
      {books.error && !form && <p role="alert">{books.error}</p>}
      {(open || form) && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={form ? 'Edit book' : open!.title}>
          <div>
            <button onClick={close}>✕ Close</button>
            {form ? (
              <form onSubmit={save}>
                <h2>{open ? 'Edit' : 'Add'} <em>book</em></h2>
                {field('title', 'Title')}{field('author', 'Author')}
                {choose('category', 'Type of book', TYPES.map((t) => [t, t]))}
                {choose('shelf', 'Shelf', SHELVES.map((t) => [t, t]))}
                {field('total_pages', 'Total pages (optional)', 'number')}{field('page', 'Page I’m on (optional)', 'number')}
                {choose('colour', 'Cover colour', COLOURS)}
                {field('cover_url', 'Cover picture link (optional, https://)', 'url')}
                {field('book_url', 'Book link (optional, https://)', 'url')}
                <button className="primary">Save</button>
                {books.error && <p role="alert">{books.error}</p>}
              </form>
            ) : open && (
              <>
                <div className="bookhead"><Cover b={open} /><div>
                  <h2>{open.title}</h2><p className="muted">{open.author} · {open.category}</p>
                  <div>{[1, 2, 3, 4, 5].map((n) => <button key={n} className="star" aria-label={`${n} stars`} onClick={() => update(open, { rating: n })}>{n <= open.rating ? '★' : '☆'}</button>)}</div>
                  <button aria-pressed={open.favourite} onClick={() => update(open, { favourite: !open.favourite })}>♥ Favourite</button>
                </div></div>
                <div className="row">{SHELVES.map((s) => <button key={s} aria-pressed={open.shelf === s} onClick={() => move(open, s)}>{s}</button>)}</div>
                {open.total_pages ? <progress value={open.page ?? 0} max={open.total_pages} /> : null}
                <label>I’m on page<input type="number" min={0} key={open.id} defaultValue={open.page ?? ''} onBlur={(e) => update(open, { page: e.target.value === '' ? null : Number(e.target.value) })} /></label>
                <h2>Quotes</h2>
                {open.quotes.map((q, i) => <blockquote key={i}>“{q}”</blockquote>)}
                <form className="row" onSubmit={async (e) => { e.preventDefault(); if (quote.trim() && await update(open, { quotes: [...open.quotes, quote.trim()] })) setQuote(''); }}><input aria-label="Quote" placeholder="Add a quote you loved" value={quote} onChange={(e) => setQuote(e.target.value)} /><button>Add</button></form>
                <div className="row">
                  {open.book_url && <a className="pill" href={open.book_url} target="_blank" rel="noreferrer">Open book link</a>}
                  <button onClick={() => setForm(Object.fromEntries(Object.keys(BLANK).map((k) => [k, String(open[k as keyof Book] ?? '')])) as typeof BLANK)}>Edit details</button>
                  <button onClick={async () => { if (window.confirm('Delete this book?') && await books.run(supabase.from('books').delete().eq('id', open.id))) close(); }}>Delete</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Goal({ done }: { done: number }) {
  const [extras, setExtras] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { supabase.from('profiles').select('extras').maybeSingle().then(({ data, error }) => error ? setError('Could not load your goal.') : setExtras(data?.extras ?? {})); }, []);
  const goal = Number(extras?.bookGoal) || 12;
  const save = async (value: string) => {
    const id = (await supabase.auth.getUser()).data.user?.id;
    const current = await supabase.from('profiles').select('extras').maybeSingle();
    if (!id || current.error) return setError('Could not save your goal.');
    const next = { ...current.data?.extras, bookGoal: value };
    const { error } = await supabase.from('profiles').upsert({ id, extras: next });
    if (error) setError('Could not save your goal.'); else { setExtras(next); setError(''); }
  };
  return (
    <section className="readgoal">
      <div className="row between"><div><p className="kicker">{todayISO().slice(0, 4)} reading goal</p><p className="bigday">{done} of {goal} books</p></div>
        <label className="goal">Goal<input type="number" min={1} key={goal} defaultValue={goal} disabled={!extras} onBlur={(e) => Number(e.target.value) > 0 && save(e.target.value)} /></label></div>
      <progress value={done} max={goal} />
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

function Buddy() {
  const { done, wear } = useOutfit();
  // Hops whenever another book joins the pile during this visit.
  const [start, setStart] = useState<number | null>(null);
  useEffect(() => { if (start === null && done) setStart(done); }, [done, start]);
  return <div className="center"><Bunny wear={wear} happy={start !== null && done > start} /><p className="muted">{done < OUTFITS.length ? 'Finish a book to unlock a new outfit.' : 'Every outfit unlocked!'}</p></div>;
}
