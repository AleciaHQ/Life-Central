import { useEffect, useState, type CSSProperties, type FormEvent } from 'react';

export type ReadingBook = {
  id: string;
  title: string;
  author: string;
  description?: string;
  progress: number;
  status: 'Reading' | 'Want to read' | 'Completed';
  category?: string;
  totalPages?: number | null;
  page?: number | null;
  colour?: string;
  coverUrl?: string;
  bookUrl?: string;
  rating?: number;
  favourite?: boolean;
  quotes?: string[];
  personalTakeaway?: string;
  finishedAt?: string | null;
};

export type ReadingSession = {
  id: string;
  date: string;
  minutes: number;
  bookId: string;
  bookTitle: string;
};

export type ReadingPreferences = {
  defaultMinutes: number;
  dailyGoalMinutes: number;
  annualGoalBooks: number;
};

export type ReadingTimer = {
  durationSeconds: number;
  remainingSeconds: number;
  endsAt: number | null;
  startedAt: number | null;
  paused: boolean;
  bookId: string | null;
};

export type ReadingRoomData = {
  books: ReadingBook[];
  readingPreferences: ReadingPreferences;
  readingSessions: ReadingSession[];
  readingTimer: ReadingTimer;
};

type BookDraft = {
  title: string;
  author: string;
  description: string;
  category: string;
  status: ReadingBook['status'];
  totalPages: string;
  page: string;
  colour: string;
  coverUrl: string;
  bookUrl: string;
  personalTakeaway: string;
};

const CATEGORIES = ['Fiction', 'Life story', 'Self-growth', 'Faith', 'Business', 'Tech & data', 'Study', 'Romance', 'Other'];
const EMPTY_TIMER = (): ReadingTimer => ({ durationSeconds: 0, remainingSeconds: 0, endsAt: null, startedAt: null, paused: false, bookId: null });
const BLANK_BOOK: BookDraft = { title: '', author: '', description: '', category: 'Self-growth', status: 'Want to read', totalPages: '', page: '', colour: '#8f789d', coverUrl: '', bookUrl: '', personalTakeaway: '' };
const uid = () => `read-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const shiftDate = (iso: string, amount: number) => {
  const date = new Date(`${iso}T12:00:00-05:00`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
};
const safeMinutes = (value: number, fallback: number, max = 240) => Number.isFinite(value) ? Math.min(max, Math.max(1, Math.round(value))) : fallback;
const formatClock = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;

function BookCover({ book, compact = false }: { book: ReadingBook; compact?: boolean }) {
  const colour = book.colour || '#8f789d';
  return (
    <div className={`rr-book-cover ${compact ? 'rr-book-cover-compact' : ''}`} style={{ '--book-colour': colour } as CSSProperties}>
      {book.coverUrl && <img src={book.coverUrl} alt="" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
      <span className="rr-cover-title">{book.title}</span>
      <small>{book.author || 'Author not added'}</small>
      <i />
    </div>
  );
}

export function ReadingRoom({ data, update, today, notify }: {
  data: ReadingRoomData;
  update: (change: (current: ReadingRoomData) => ReadingRoomData) => void;
  today: string;
  notify: (message: string) => void;
}) {
  const [clock, setClock] = useState(Date.now());
  const [selectedBookId, setSelectedBookId] = useState('');
  const [openBookId, setOpenBookId] = useState('');
  const [showBookForm, setShowBookForm] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [bookDraft, setBookDraft] = useState<BookDraft>(BLANK_BOOK);
  const [quoteDraft, setQuoteDraft] = useState('');
  const [owlWord, setOwlWord] = useState('');
  const [owlBusy, setOwlBusy] = useState(false);
  const [owlChat, setOwlChat] = useState<[string, string][]>([['owl', 'Hoo! Have a word from your book you want explained? Ask me.']]);

  const timer = data.readingTimer || EMPTY_TIMER();
  const readingPreferences = data.readingPreferences || { defaultMinutes: 25, dailyGoalMinutes: 5, annualGoalBooks: 12 };
  const timerRunning = Boolean(timer.endsAt);
  const timerPaused = timer.startedAt !== null && timer.paused;
  const secondsLeft = timerRunning
    ? Math.max(0, Math.ceil((timer.endsAt! - clock) / 1000))
    : timerPaused ? Math.max(0, timer.remainingSeconds) : readingPreferences.defaultMinutes * 60;

  useEffect(() => {
    if (!timer.endsAt) return;
    const interval = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [timer.endsAt]);

  useEffect(() => {
    if (!timer.endsAt || secondsLeft > 0) return;
    const completedAt = Date.now();
    const book = data.books.find((item) => item.id === timer.bookId);
    update((current) => {
      const active = current.readingTimer;
      if (!active.endsAt || active.endsAt > completedAt) return current;
      const minutes = Math.max(1, Math.round(active.durationSeconds / 60));
      return {
        ...current,
        readingSessions: [...current.readingSessions, { id: uid(), date: today, minutes, bookId: active.bookId || '', bookTitle: book?.title || 'Reading session' }],
        readingTimer: EMPTY_TIMER(),
      };
    });
    notify('Reading time complete. Your session has been saved. ✨');
  }, [secondsLeft, timer.endsAt]);

  const minutesForDate = (date: string) => data.readingSessions.filter((session) => session.date === date).reduce((total, session) => total + session.minutes, 0);
  const minutesToday = minutesForDate(today);
  const goalMinutes = readingPreferences.dailyGoalMinutes;
  const weeklyMinutes = Array.from({ length: 7 }, (_, index) => minutesForDate(shiftDate(today, -index))).reduce((a, b) => a + b, 0);
  const annualBooks = data.books.filter((book) => book.status === 'Completed' && (book.finishedAt || '').slice(0, 4) === today.slice(0, 4)).length;
  const finishedBooks = data.books.filter((book) => book.status === 'Completed');
  const currentBooks = data.books.filter((book) => book.status === 'Reading');
  const plannedBooks = data.books.filter((book) => book.status === 'Want to read');
  let streak = 0;
  let streakDay = minutesToday >= goalMinutes ? today : shiftDate(today, -1);
  while (streak < 365 && minutesForDate(streakDay) >= goalMinutes) {
    streak += 1;
    streakDay = shiftDate(streakDay, -1);
  }
  const activeBook = data.books.find((book) => book.id === (timer.bookId || selectedBookId))
    || data.books.find((book) => book.status === 'Reading')
    || data.books[0];
  const timerProgress = timer.durationSeconds > 0 && (timerRunning || timerPaused)
    ? Math.min(100, Math.max(0, ((timer.durationSeconds - secondsLeft) / timer.durationSeconds) * 100))
    : 0;

  const setPreferences = (values: Partial<ReadingPreferences>) => update((current) => ({
    ...current,
    readingPreferences: { ...current.readingPreferences, ...values },
  }));

  const startReading = () => {
    const now = Date.now();
    update((current) => {
      const existing = current.readingTimer;
      if (existing.startedAt !== null && existing.paused) {
        return { ...current, readingTimer: { ...existing, endsAt: now + existing.remainingSeconds * 1000, paused: false } };
      }
      const seconds = safeMinutes(current.readingPreferences.defaultMinutes, 25, 180) * 60;
      const bookId = selectedBookId || current.books.find((book) => book.status === 'Reading')?.id || current.books[0]?.id || null;
      return { ...current, readingTimer: { durationSeconds: seconds, remainingSeconds: seconds, endsAt: now + seconds * 1000, startedAt: now, paused: false, bookId } };
    });
    setClock(now);
  };

  const pauseReading = () => {
    const now = Date.now();
    update((current) => {
      const active = current.readingTimer;
      if (!active.endsAt) return current;
      const remainingSeconds = Math.max(0, Math.ceil((active.endsAt - now) / 1000));
      return { ...current, readingTimer: { ...active, endsAt: null, remainingSeconds, paused: true } };
    });
  };

  const finishReading = () => {
    const active = data.readingTimer;
    if (active.startedAt === null) return;
    const remaining = active.endsAt ? Math.max(0, Math.ceil((active.endsAt - Date.now()) / 1000)) : active.remainingSeconds;
    const elapsedMinutes = Math.max(1, Math.round((active.durationSeconds - remaining) / 60));
    const book = data.books.find((item) => item.id === active.bookId);
    update((current) => ({
      ...current,
      readingSessions: [...current.readingSessions, { id: uid(), date: today, minutes: elapsedMinutes, bookId: active.bookId || '', bookTitle: book?.title || 'Reading session' }],
      readingTimer: EMPTY_TIMER(),
    }));
    notify(`Lovely work. ${elapsedMinutes} minute${elapsedMinutes === 1 ? '' : 's'} added to your reading log.`);
  };

  const discardReading = () => {
    update((current) => ({ ...current, readingTimer: EMPTY_TIMER() }));
    notify('Reading timer cleared. No time was logged.');
  };

  const openCreate = (status: ReadingBook['status']) => {
    setEditingBookId(null);
    setBookDraft({ ...BLANK_BOOK, status });
    setShowBookForm(true);
  };

  const openEdit = (book: ReadingBook) => {
    setEditingBookId(book.id);
    setBookDraft({
      title: book.title,
      author: book.author || '',
      description: book.description || '',
      category: book.category || 'Other',
      status: book.status,
      totalPages: book.totalPages ? String(book.totalPages) : '',
      page: book.page === null || book.page === undefined ? '' : String(book.page),
      colour: book.colour || '#8f789d',
      coverUrl: book.coverUrl || '',
      bookUrl: book.bookUrl || '',
      personalTakeaway: book.personalTakeaway || '',
    });
    setOpenBookId('');
    setShowBookForm(true);
  };

  const saveBook = (event: FormEvent) => {
    event.preventDefault();
    if (!bookDraft.title.trim()) return;
    const old = data.books.find((book) => book.id === editingBookId);
    const totalPages = Math.max(0, Number(bookDraft.totalPages) || 0);
    const page = Math.max(0, Math.min(totalPages || Number.MAX_SAFE_INTEGER, Number(bookDraft.page) || 0));
    const progress = bookDraft.status === 'Completed' ? 100 : totalPages > 0 ? Math.round(page / totalPages * 100) : old?.progress || 0;
    const book: ReadingBook = {
      id: editingBookId || uid(),
      title: bookDraft.title.trim(),
      author: bookDraft.author.trim() || 'Author not added',
      description: bookDraft.description.trim(),
      category: bookDraft.category,
      status: bookDraft.status,
      totalPages: totalPages || null,
      page: totalPages > 0 ? page : null,
      progress,
      colour: bookDraft.colour,
      coverUrl: bookDraft.coverUrl.trim() || undefined,
      bookUrl: bookDraft.bookUrl.trim() || undefined,
      personalTakeaway: bookDraft.personalTakeaway.trim(),
      rating: old?.rating || 0,
      favourite: old?.favourite || false,
      quotes: old?.quotes || [],
      finishedAt: bookDraft.status === 'Completed' ? old?.finishedAt || today : null,
    };
    update((current) => ({
      ...current,
      books: editingBookId ? current.books.map((item) => item.id === editingBookId ? book : item) : [...current.books, book],
    }));
    setShowBookForm(false);
    setEditingBookId(null);
    setBookDraft(BLANK_BOOK);
    notify(editingBookId ? 'Book details updated.' : 'Book added to your reading room.');
  };

  const changeStatus = (book: ReadingBook, status: ReadingBook['status']) => {
    update((current) => ({
      ...current,
      books: current.books.map((item) => item.id === book.id ? {
        ...item,
        status,
        progress: status === 'Completed' ? 100 : item.progress,
        page: status === 'Completed' && item.totalPages ? item.totalPages : item.page,
        finishedAt: status === 'Completed' ? item.finishedAt || today : null,
      } : item),
    }));
    setOpenBookId('');
    notify(status === 'Completed' ? `You finished “${book.title}”. Congratulations! 🎉` : `Moved “${book.title}” to ${status.toLowerCase()}.`);
  };

  const updateBook = (book: ReadingBook, values: Partial<ReadingBook>) => update((current) => ({
    ...current,
    books: current.books.map((item) => {
      if (item.id !== book.id) return item;
      const next = { ...item, ...values };
      if (values.page !== undefined || values.totalPages !== undefined) {
        const total = next.totalPages || 0;
        next.progress = total > 0 ? Math.round(((next.page || 0) / total) * 100) : next.progress;
      }
      return next;
    }),
  }));

  const addQuote = (event: FormEvent) => {
    event.preventDefault();
    const book = data.books.find((item) => item.id === openBookId);
    if (!book || !quoteDraft.trim()) return;
    updateBook(book, { quotes: [...(book.quotes || []), quoteDraft.trim()] });
    setQuoteDraft('');
  };

  const askOwl = async (event: FormEvent) => {
    event.preventDefault();
    const word = owlWord.trim();
    if (!word || owlBusy) return;
    setOwlBusy(true);
    setOwlWord('');
    setOwlChat((chat) => [...chat, ['me', word]]);
    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      const results = response.ok ? await response.json() : [];
      const meaning = results[0]?.meanings?.[0];
      const answer = meaning?.definitions?.[0]?.definition
        ? `(${meaning.partOfSpeech}) ${meaning.definitions[0].definition}`
        : 'I could not find that word. Try checking the spelling or asking me about one word at a time.';
      setOwlChat((chat) => [...chat, ['owl', answer]]);
    } catch {
      setOwlChat((chat) => [...chat, ['owl', 'I cannot reach the dictionary right now. Try again in a little while.']]);
    } finally {
      setOwlBusy(false);
    }
  };

  const selectedBook = data.books.find((book) => book.id === openBookId);
  const bookSummaryLines = (selectedBook?.description || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map(line => line.trim()).filter(Boolean);
  const bookSummaryMain = bookSummaryLines.slice(0, Math.min(2, bookSummaryLines.length)).join(' ');
  const bookSummaryDetails = bookSummaryLines.slice(2, 5);
  const bookSummaryTakeaway = bookSummaryLines.length > 2 ? bookSummaryLines[bookSummaryLines.length - 1] : 'As you read, notice the idea, choice or question that stays with you afterwards.';
  const dailyProgress = Math.min(100, (minutesToday / Math.max(1, goalMinutes)) * 100);
  const finishProgress = Math.min(100, (annualBooks / Math.max(1, readingPreferences.annualGoalBooks)) * 100);

  return (
    <div className="rr-room">
      <section className="page-intro rr-page-intro">
        <div><span className="eyebrow">YOUR PERSONAL LIBRARY</span><h1>The reading room.</h1><p>A little space to collect stories, learn new things and make reading part of your routine.</p></div>
        <button className="button button-plum" onClick={() => openCreate('Want to read')}>＋ Add a book</button>
      </section>

      <section className="rr-focus-hero">
        <div className="rr-focus-copy">
          <span className="eyebrow">A MOMENT FOR YOURSELF</span>
          <h2>Settle in. Turn a page.</h2>
          <p>Protect a little time for the words you want to carry with you.</p>
          <div className="rr-focus-book">
            <span className="rr-focus-book-icon">▤</span>
            <label>Reading now
              <select value={activeBook?.id || ''} onChange={(event) => setSelectedBookId(event.target.value)} disabled={timer.startedAt !== null}>
                <option value="">Choose a book</option>
                {data.books.filter((book) => book.status !== 'Completed').map((book) => <option value={book.id} key={book.id}>{book.title}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="rr-timer-card">
          <div className="rr-timer-top"><span className="eyebrow">READING TIMER</span><span className={timerRunning ? 'rr-live-dot' : 'rr-idle-dot'}>{timerRunning ? 'IN SESSION' : timerPaused ? 'PAUSED' : 'READY'}</span></div>
          <div className="rr-timer-dial" style={{ background: `conic-gradient(from -90deg, #886b99 ${timerProgress}%, #eee8f1 ${timerProgress}% 100%)` }}>
            <div><strong role="timer" aria-live="off">{formatClock(secondsLeft)}</strong><small>{timerRunning ? 'time remaining' : timerPaused ? 'paused session' : 'your focus time'}</small></div>
          </div>
          <div className="rr-timer-controls">
            {!timerRunning && <button className="button button-plum" onClick={startReading}>{timerPaused ? '▶ Resume reading' : '▶ Start reading'}</button>}
            {timerRunning && <button className="button button-soft" onClick={pauseReading}>Ⅱ Pause</button>}
            {timer.startedAt !== null && <button className="rr-finish-button" onClick={finishReading}>Finish & save</button>}
            {timer.startedAt !== null && <button className="rr-discard-button" onClick={discardReading}>Discard</button>}
          </div>
        </div>
        <div className="rr-leaf rr-leaf-one">✦</div><div className="rr-leaf rr-leaf-two">✧</div>
      </section>

      <div className="rr-summary-grid">
        <section className="rr-summary-card">
          <span className="eyebrow">TODAY'S READING</span><strong>{minutesToday}<small> min</small></strong>
          <div className="rr-summary-progress"><span style={{ width: `${dailyProgress}%` }}/></div>
          <p>{minutesToday >= goalMinutes ? 'Daily goal reached. Lovely work.' : `${Math.max(0, goalMinutes - minutesToday)} minutes to your daily goal`}</p>
        </section>
        <section className="rr-summary-card">
          <span className="eyebrow">READING STREAK</span><strong>{streak}<small> {streak === 1 ? 'day' : 'days'}</small></strong>
          <p>{streak ? 'Keep your gentle rhythm going.' : 'A few minutes today can start a new streak.'}</p>
        </section>
        <section className="rr-summary-card">
          <span className="eyebrow">THIS WEEK</span><strong>{weeklyMinutes}<small> min</small></strong>
          <p>Time spent with your books over the last seven days.</p>
        </section>
        <section className="rr-summary-card">
          <span className="eyebrow">BOOKS FINISHED</span><strong>{annualBooks}<small> / {readingPreferences.annualGoalBooks}</small></strong>
          <div className="rr-summary-progress"><span style={{ width: `${finishProgress}%` }}/></div>
          <p>Your yearly reading goal.</p>
        </section>
      </div>

      <section className="rr-preferences panel">
        <div><span className="eyebrow">MAKE IT YOURS</span><h2>Reading preferences</h2><p>Choose the session length and goals that fit your day. You can change them whenever you need.</p></div>
        <div className="rr-preference-fields">
          <label>Default session
            <div className="rr-input-suffix"><input type="number" min={1} max={180} value={readingPreferences.defaultMinutes} onChange={(event) => setPreferences({ defaultMinutes: safeMinutes(Number(event.target.value), 25, 180) })}/><span>minutes</span></div>
          </label>
          <label>Daily reading goal
            <div className="rr-input-suffix"><input type="number" min={1} max={240} value={readingPreferences.dailyGoalMinutes} onChange={(event) => setPreferences({ dailyGoalMinutes: safeMinutes(Number(event.target.value), 5, 240) })}/><span>minutes</span></div>
          </label>
          <label>Yearly book goal
            <div className="rr-input-suffix"><input type="number" min={1} max={100} value={readingPreferences.annualGoalBooks} onChange={(event) => setPreferences({ annualGoalBooks: safeMinutes(Number(event.target.value), 12, 100) })}/><span>books</span></div>
          </label>
        </div>
        <div className="rr-presets"><span>Quick timer</span>{[10, 15, 25, 30, 45, 60].map((minutes) => <button type="button" key={minutes} className={readingPreferences.defaultMinutes === minutes ? 'selected' : ''} onClick={() => setPreferences({ defaultMinutes: minutes })}>{minutes}m</button>)}</div>
      </section>

      <div className="rr-shelves-heading"><div><span className="eyebrow">YOUR COLLECTION</span><h2>Bookshelves</h2></div><div className="rr-shelf-heading-side"><span>{data.books.length} books in your library</span><div className="rr-library-blooms" aria-hidden="true"><i>🌸</i><b/><i>🌼</i><b/><i>🌿</i><b/></div></div></div>

      <section className="rr-shelf-section">
        <div className="rr-shelf-title"><div><span className="eyebrow">CURRENTLY READING</span><h2>On my nightstand</h2><p>Books you are spending time with right now.</p></div><button className="button button-soft" onClick={() => openCreate('Reading')}>＋ Add to this shelf</button></div>
        {currentBooks.length ? <div className="rr-current-grid">{currentBooks.map((book) => <button className="rr-current-book" key={book.id} onClick={() => setOpenBookId(book.id)}><BookCover book={book}/><span className="rr-current-book-info"><strong>{book.favourite ? '♥ ' : ''}{book.title}</strong><small>{book.author}</small>{book.description && <small className="rr-book-blurb">{book.description}</small>}<span className="rr-page-progress"><i style={{ width: `${Math.max(0, Math.min(100, book.progress))}%` }}/></span><small>{book.progress}% read{book.totalPages ? ` · page ${book.page || 0} of ${book.totalPages}` : ''}</small></span></button>)}</div> : <div className="rr-empty-shelf"><span>☕</span><strong>Your nightstand is waiting.</strong><p>Add a book you are currently reading and it will appear here.</p><button className="button button-soft" onClick={() => openCreate('Reading')}>Add a current read</button></div>}
      </section>

      <section className="rr-shelf-section">
        <div className="rr-shelf-title"><div><span className="eyebrow">UP NEXT</span><h2>Want to read</h2><p>Your little stack of books for the days ahead.</p></div><button className="button button-soft" onClick={() => openCreate('Want to read')}>＋ Add to this shelf</button></div>
        {plannedBooks.length ? <div className="rr-wishlist-shelf">{plannedBooks.map((book, index) => <button className="rr-spine-book" key={book.id} style={{ '--book-colour': book.colour || '#8f789d', '--spine-height': `${145 + (index % 4) * 13}px` } as CSSProperties} onClick={() => setOpenBookId(book.id)} title={book.title}><span>{book.title}</span><small>{book.author}</small></button>)}</div> : <div className="rr-empty-shelf"><span>✧</span><strong>Your next favourite could go here.</strong><p>Add books you want to read when you find them.</p><button className="button button-soft" onClick={() => openCreate('Want to read')}>Add a book to read later</button></div>}
      </section>

      <section className="rr-shelf-section rr-finished-section">
        <div className="rr-shelf-title"><div><span className="eyebrow">COMPLETED</span><h2>My finished pile</h2><p>Every finished book is another little milestone.</p></div><button className="button button-soft" onClick={() => openCreate('Completed')}>＋ Add a finished book</button></div>
        {finishedBooks.length ? <div className="rr-finished-pile">{finishedBooks.map((book, index) => <button key={book.id} className="rr-finished-book" onClick={() => setOpenBookId(book.id)} style={{ '--book-colour': book.colour || '#8f789d', '--pile-offset': `${(index % 3) * 8}px` } as CSSProperties}><span className="rr-pile-spine"/><strong>{book.title}</strong><small>{book.author}</small><span className="rr-finished-rating">{'★'.repeat(Math.max(0, Math.min(5, book.rating || 0)))}</span></button>)}</div> : <div className="rr-empty-shelf"><span>♧</span><strong>Your finished pile starts with one.</strong><p>Move a book to Completed when you reach the final page.</p></div>}
      </section>

      <section className="rr-reading-goal panel">
        <div className="rr-goal-owl" aria-hidden="true">🦉</div><div className="rr-goal-copy"><span className="eyebrow">A GENTLE REMINDER</span><h2>Small chapters still count.</h2><p>You do not have to finish a book in a day. Five quiet minutes can be a beautiful beginning.</p></div>
        <div className="rr-goal-progress"><strong>{minutesToday} <small>/ {goalMinutes} min</small></strong><div className="rr-summary-progress"><span style={{ width: `${dailyProgress}%` }}/></div><small>{streak ? `${streak}-day reading streak` : 'Your reading journey is yours to shape.'}</small></div>
      </section>

      <section className="rr-owl-panel panel">
        <div className="rr-owl-header"><div className="rr-owl-avatar">🦉</div><div><span className="eyebrow">YOUR LITTLE READING COMPANION</span><h2>Ask the owl</h2><p>Look up a word you came across while reading.</p></div></div>
        <div className="rr-owl-chat" aria-live="polite">{owlChat.slice(-6).map(([who, message], index) => <p key={index} className={who === 'me' ? 'rr-owl-me' : 'rr-owl-answer'}>{message}</p>)}</div>
        <form className="rr-owl-form" onSubmit={askOwl}><input value={owlWord} onChange={(event) => setOwlWord(event.target.value)} placeholder="Type a word from your book..." aria-label="Word to explain"/><button className="button button-plum" disabled={owlBusy || !owlWord.trim()}>{owlBusy ? 'Looking…' : 'Explain word'}</button></form>
      </section>

      <section className="rr-history-panel panel">
        <div className="rr-shelf-title"><div><span className="eyebrow">YOUR READING TRAIL</span><h2>Recent sessions</h2></div><span>{data.readingSessions.length} saved sessions</span></div>
        {data.readingSessions.length ? <div className="rr-session-list">{[...data.readingSessions].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 8).map((session) => <div className="rr-session-row" key={session.id}><span className="rr-session-icon">◷</span><div><strong>{session.bookTitle || 'Reading session'}</strong><small>{session.date === today ? 'Today' : session.date}</small></div><b>{session.minutes} min</b></div>)}</div> : <div className="rr-empty-history">Your completed reading sessions will be recorded here.</div>}
      </section>

      {showBookForm && <div className="rr-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowBookForm(false); }}><form className="rr-book-modal" onSubmit={saveBook}><div className="rr-modal-heading"><div><span className="eyebrow">YOUR BOOK COLLECTION</span><h2>{editingBookId ? 'Edit book details' : 'Add a book'}</h2></div><button type="button" className="icon-button" onClick={() => setShowBookForm(false)}>×</button></div><div className="rr-form-grid">
        <label>Book title<input autoFocus required value={bookDraft.title} onChange={(event) => setBookDraft({ ...bookDraft, title: event.target.value })} placeholder="Enter the book title"/></label>
        <label>Author<input value={bookDraft.author} onChange={(event) => setBookDraft({ ...bookDraft, author: event.target.value })} placeholder="Author's name"/></label>
        <label className="rr-full-field">Book summary or publisher synopsis<textarea rows={4} maxLength={1200} value={bookDraft.description} onChange={(event) => setBookDraft({ ...bookDraft, description: event.target.value })} placeholder="Paste a short synopsis or write what the book is about. The owl will organise this into a plain-language guide…"/></label>
        <label className="rr-full-field">What I want to take from this book<textarea rows={3} maxLength={900} value={bookDraft.personalTakeaway} onChange={(event) => setBookDraft({ ...bookDraft, personalTakeaway: event.target.value })} placeholder="What are you hoping this book will help you understand, practise or change in your own life?"/></label>
        <label>Category<select value={bookDraft.category} onChange={(event) => setBookDraft({ ...bookDraft, category: event.target.value })}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label>Shelf<select value={bookDraft.status} onChange={(event) => setBookDraft({ ...bookDraft, status: event.target.value as ReadingBook['status'] })}><option value="Want to read">Want to read</option><option value="Reading">Currently reading</option><option value="Completed">Finished</option></select></label>
        <label>Total pages<input type="number" min={1} value={bookDraft.totalPages} onChange={(event) => setBookDraft({ ...bookDraft, totalPages: event.target.value })} placeholder="Optional"/></label>
        <label>Current page<input type="number" min={0} value={bookDraft.page} onChange={(event) => setBookDraft({ ...bookDraft, page: event.target.value })} placeholder="0"/></label>
        <label>Cover colour<input type="color" value={bookDraft.colour} onChange={(event) => setBookDraft({ ...bookDraft, colour: event.target.value })}/></label>
        <label>Cover image URL<input type="url" value={bookDraft.coverUrl} onChange={(event) => setBookDraft({ ...bookDraft, coverUrl: event.target.value })} placeholder="https://… (optional)"/></label>
        <label className="rr-full-field">Book link<input type="url" value={bookDraft.bookUrl} onChange={(event) => setBookDraft({ ...bookDraft, bookUrl: event.target.value })} placeholder="https://… (optional)"/></label>
      </div><div className="rr-modal-actions"><button type="button" className="button button-soft" onClick={() => setShowBookForm(false)}>Cancel</button><button className="button button-plum" type="submit">Save book <span>✓</span></button></div></form></div>}

      {selectedBook && <div className="rr-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpenBookId(''); }}><section className="rr-book-detail-modal" role="dialog" aria-modal="true" aria-label={selectedBook.title}><div className="rr-modal-heading"><div><span className="eyebrow">{selectedBook.category || 'BOOK'} · YOUR LIBRARY</span><h2>{selectedBook.title}</h2></div><button type="button" className="icon-button" onClick={() => setOpenBookId('')}>×</button></div><div className="rr-book-detail-head"><BookCover book={selectedBook}/><div><p>{selectedBook.author}</p>{selectedBook.description && <p className="rr-book-description">{selectedBook.description}</p>}<span className="rr-detail-status">{selectedBook.status === 'Completed' ? 'Finished' : selectedBook.status === 'Reading' ? 'Currently reading' : 'Want to read'}</span><div className="rr-rating" aria-label={`Rated ${selectedBook.rating || 0} out of 5`}>{[1, 2, 3, 4, 5].map((star) => <button type="button" key={star} aria-label={`Rate ${star} stars`} onClick={() => updateBook(selectedBook, { rating: star })}>{star <= (selectedBook.rating || 0) ? '★' : '☆'}</button>)}</div><button className={selectedBook.favourite ? 'rr-favourite active' : 'rr-favourite'} onClick={() => updateBook(selectedBook, { favourite: !selectedBook.favourite })}>{selectedBook.favourite ? '♥ In favourites' : '♡ Add to favourites'}</button></div></div>
        <section className="rr-book-owl-guide">
          <div className="rr-book-owl-avatar">🦉</div>
          <div className="rr-book-owl-copy">
            <span className="eyebrow">THE READING OWL · BOOK EXPLAINER</span>
            <h3>Let me break this book down.</h3>
            {bookSummaryMain ? <>
              <div className="rr-owl-explanation-block"><strong>In a nutshell</strong><p>{bookSummaryMain}</p></div>
              {bookSummaryDetails.length > 0 && <div className="rr-owl-explanation-block"><strong>What to look out for</strong><ul>{bookSummaryDetails.map((line,index)=><li key={index}>{line}</li>)}</ul></div>}
              <div className="rr-owl-explanation-block"><strong>Something to take with you</strong><p>{bookSummaryTakeaway}</p></div>
              <div className="rr-owl-explanation-block rr-owl-personal-takeaway"><strong>What this could mean in your life</strong>{selectedBook.personalTakeaway ? <p>{selectedBook.personalTakeaway}</p> : <><p>Your personal reflection has not been added yet. Think about one idea from this book that you could use in your studies, relationships, faith, work or daily routine.</p><button type="button" className="button button-soft" onClick={() => openEdit(selectedBook)}>Write my takeaway</button></>}</div>
              <p className="rr-owl-disclaimer">This guide is organised from the synopsis you provide. Your personal reflection is saved separately, so the owl does not pretend to know what a book means to you.</p>
            </> : <div className="rr-owl-explanation-empty"><p>Add a short synopsis or publisher description in <strong>Edit details</strong>, and the owl will break it into the main idea, details and a takeaway.</p><button type="button" className="button button-soft" onClick={() => openEdit(selectedBook)}>Add book summary</button></div>}
          </div>
        </section>
        {selectedBook.totalPages ? <div className="rr-page-editor"><div><strong>{selectedBook.progress}% complete</strong><small>Page {selectedBook.page || 0} of {selectedBook.totalPages}</small></div><input aria-label="Current page" type="number" min={0} max={selectedBook.totalPages} defaultValue={selectedBook.page || 0} key={`${selectedBook.id}-page-${selectedBook.page}`} onBlur={(event) => { const page = Math.min(selectedBook.totalPages || 0, Math.max(0, Number(event.target.value) || 0)); updateBook(selectedBook, { page, progress: Math.round(page / (selectedBook.totalPages || 1) * 100) }); }}/></div> : <p className="rr-no-pages">Add the total page count in Edit details to track your page progress.</p>}
        <div className="rr-status-actions">{(['Want to read', 'Reading', 'Completed'] as const).map((status) => <button type="button" key={status} className={selectedBook.status === status ? 'active' : ''} onClick={() => changeStatus(selectedBook, status)}>{status === 'Completed' ? 'Finished' : status === 'Reading' ? 'Currently reading' : status}</button>)}</div>
        <div className="rr-quotes"><h3>Favourite quotes</h3>{(selectedBook.quotes || []).length ? (selectedBook.quotes || []).map((quote, index) => <blockquote key={index}>“{quote}”</blockquote>) : <p className="rr-no-pages">Save a line or passage you want to remember.</p>}<form onSubmit={addQuote}><input value={quoteDraft} onChange={(event) => setQuoteDraft(event.target.value)} placeholder="Add a quote you loved…"/><button className="button button-soft" type="submit" disabled={!quoteDraft.trim()}>Save quote</button></form></div>
        <div className="rr-detail-actions">{selectedBook.bookUrl && <a href={selectedBook.bookUrl} target="_blank" rel="noreferrer" className="button button-soft">Open book link ↗</a>}<button type="button" className="button button-soft" onClick={() => openEdit(selectedBook)}>Edit details</button><button type="button" className="rr-delete-book" onClick={() => { if (window.confirm(`Remove “${selectedBook.title}” from your reading room?`)) { update((current) => ({ ...current, books: current.books.filter((book) => book.id !== selectedBook.id) })); setOpenBookId(''); notify('Book removed from your reading room.'); } }}>Remove book</button></div>
      </section></div>}
    </div>
  );
}
