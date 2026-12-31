import { useRows } from '../lib/useRows';
import { todayISO } from '../lib/date';
import { useEvents } from './Events';
import { QuickAdd } from './Today';
import { Tasks } from './Tasks';

export const HomeCard = () => (
  <section className="homecard">
    <p className="brandline">Life <em>Central</em></p>
    <QuickAdd />
    <a className="pill" href="#braindump">📝 Brain dump</a>
  </section>
);

export function ThisWeek() {
  const today = todayISO();
  const events = useEvents(Array.from({ length: 7 }, (_, i) => new Date(Date.parse(today) + i * 864e5).toISOString().slice(0, 10)))
    .sort((a, b) => a.date.localeCompare(b.date));
  return (
    <section className="s3">
      <div className="row between"><h2>This week</h2><small className="muted">Next 7 days</small></div>
      {!events.length && <p className="muted">Nothing dated in the next 7 days.</p>}
      <ul>{events.slice(0, 8).map((e, i) => <li key={i}><span>{e.title}<br /><small className="muted">{e.kind}</small></span><small>{e.date === today ? 'Today' : new Date(e.date).toLocaleDateString('en-JM', { weekday: 'short', day: 'numeric', timeZone: 'UTC' })}</small></li>)}</ul>
    </section>
  );
}

export const TopTasks = () => <section className="s3"><h2>Today’s tasks</h2><Tasks /></section>;

export function Currently() {
  const book = useRows<any>('books').rows.find((b) => b.shelf === 'Reading');
  return (
    <section className="s3">
      <h2>Currently reading</h2>
      {book ? <p><b>{book.title}</b><br /><small className="muted">{book.author}</small></p> : <p className="muted">No book on the go.</p>}
      {book?.total_pages ? <progress value={book.page ?? 0} max={book.total_pages} /> : null}
      <a className="pill" href="#books">Open my library</a>
    </section>
  );
}
