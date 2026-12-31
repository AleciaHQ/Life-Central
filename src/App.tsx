import { useEffect, useState, type ChangeEvent, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import './home-central.css';
import { BrainDump as OriginalBrainDump } from './components/BrainDump';
import { Dashboard as OriginalDashboard } from './pages/Dashboard';
import { Settings as OriginalSettings } from './pages/Settings';
import { ReadingRoom, type ReadingBook, type ReadingPreferences, type ReadingSession, type ReadingTimer, type ReadingRoomData } from './components/ReadingRoom';
import { Apartment, EMPTY_APARTMENT, type ApartmentData } from './components/Apartment';
import { BibleRoom, type BibleData } from './components/BibleRoom';
import { AcademicsRoom, type AcademicModule } from './components/AcademicsRoom';
import { LifeWheel, DEFAULT_LIFE_WHEEL, type LifeWheelScores } from './components/LifeWheel';

type Category = 'Personal' | 'Academic' | 'Financial' | 'Career' | 'Spiritual' | 'Travel' | 'Wellness' | 'Review';
type PageId = 'today' | 'city' | 'character' | 'calendar' | 'goals' | 'habits' | 'school' | 'library' | 'bible' | 'braindump' | 'reset' | 'reminders' | 'achievements' | 'lifewheel' | 'settings' | 'legacy';
type Task = { id: string; title: string; date: string; category: Category; done: boolean; type: 'task' | 'event' | 'calling'; priority: 'Low' | 'Medium' | 'High'; notes?: string; dueTime?: string; endDate?: string };
type Habit = { id: string; name: string; frequency: string; done: boolean; emoji?: string; weeklyTarget?: number; reminderTime?: string };
type Note = { id: string; text: string; created: string };
type Book = ReadingBook;
type CharacterMood = 'happy' | 'sad' | 'overwhelmed' | 'tired';
type Character = { name: string; preset: string; gender: 'Female' | 'Male'; skin: string; hair: string; hairColor: string; outfit: string; accessory: string; mood?: CharacterMood };
type Goal = { id: string; title: string; area: string };
type AppData = { tasks: Task[]; habits: Habit[]; habitDate: string; habitHistory: Record<string, string[]>; lifeWheel: LifeWheelScores; notes: Note[]; books: Book[]; readingPreferences: ReadingPreferences; readingSessions: ReadingSession[]; readingTimer: ReadingTimer; modules: AcademicModule[]; bible: BibleData; apartment: ApartmentData; character: Character; goals: Goal[]; resetChecks: boolean[]; reflections: string[]; currency: string };

const STORAGE_KEY = 'home-central-v1';
const todayJamaica = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Jamaica', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const categoryList: Category[] = ['Personal', 'Academic', 'Financial', 'Career', 'Spiritual', 'Travel', 'Wellness', 'Review'];
const categoryClass = (value: string) => value.toLowerCase().replace(/[^a-z]+/g, '-');
const habitEmojis = ['🌱', '💧', '📖', '🏃', '🙏', '📵', '😴', '🥗', '🧘', '📚', '🧹', '🎨', '💰', '🧠', '✨', '☀️', '🐾', '💗'];
const habitEmojiFor = (name: string) => {
  const value = name.toLowerCase();
  if (value.includes('water')) return '💧';
  if (value.includes('read') || value.includes('book')) return '📖';
  if (value.includes('pray') || value.includes('faith')) return '🙏';
  if (value.includes('exercise') || value.includes('move') || value.includes('walk')) return '🏃';
  if (value.includes('sleep')) return '😴';
  if (value.includes('study')) return '📚';
  if (value.includes('stretch')) return '🧘';
  return '🌱';
};
const formatDate = (iso: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  if (!iso) return 'No date';
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('en-JM', { ...options, timeZone: 'America/Jamaica' }).format(new Date(y, m - 1, d, 12));
};
const monthKey = (iso: string) => iso.slice(0, 7);
const pageFromHash = (value: string): PageId => value === 'academics' ? 'school' : navGroups.flatMap(g => g.items).some(i => i.id === value) ? value as PageId : 'today';

const initialTasks: Task[] = [
  ['2026-12-31', 'Sort out JN account', 'Financial', 'High'],
  ['2027-01-04', 'Follow up with lecturer if no reply', 'Academic', 'High'],
  ['2027-01-04', 'Church setup starts', 'Spiritual', 'Medium'],
  ['2027-01-08', 'Confirm modules and summer classes', 'Academic', 'High'],
  ['2027-01-08', 'JP stamp', 'Personal', 'Medium'],
  ['2027-01-10', 'Church setup done', 'Spiritual', 'Medium'],
  ['2027-01-11', 'School starts', 'Academic', 'High'],
  ['2027-01-15', 'Renew permit', 'Personal', 'High'],
  ['2027-01-15', 'Check visa requirements', 'Travel', 'High'],
  ['2027-01-16', 'Choose faith practice', 'Spiritual', 'Medium'],
  ['2027-01-16', 'Set weight goal', 'Wellness', 'Medium'],
  ['2027-01-29', 'Start emergency fund', 'Financial', 'High'],
  ['2027-01-29', 'Contact JMMB', 'Financial', 'High'],
  ['2027-01-31', 'Monthly review', 'Review', 'Medium'],
  ['2027-02-06', 'Book driving classes', 'Personal', 'Medium'],
  ['2027-02-12', 'Apply for visa', 'Travel', 'High'],
  ['2027-02-26', 'Ask NHT', 'Financial', 'Medium'],
  ['2027-02-26', 'Choose travel destination and travel budget', 'Travel', 'Medium'],
  ['2027-02-27', 'Closet and room budget', 'Personal', 'Low'],
  ['2027-02-28', 'Monthly review', 'Review', 'Medium'],
  ['2027-03-05', 'Check savings', 'Financial', 'Medium'],
  ['2027-03-28', 'Quarterly review', 'Review', 'High'],
  ['2027-04-16', 'Decide on summer or December travel', 'Travel', 'Medium'],
  ['2027-04-25', 'Monthly review', 'Review', 'Medium'],
  ['2027-04-30', "List sister's passport documents", 'Personal', 'Medium'],
  ['2027-05-30', 'Monthly review', 'Review', 'Medium'],
  ['2027-05-31', 'Submit NHT documents', 'Financial', 'High'],
  ['2027-06-18', "Start sister's passport", 'Personal', 'Medium'],
  ['2027-06-27', 'Quarterly review', 'Review', 'High'],
  ['2027-07-01', 'Summer travel window opens', 'Travel', 'High'],
  ['2027-07-23', 'Birthday celebration', 'Personal', 'High'],
  ['2027-07-25', 'Monthly review', 'Review', 'Medium'],
  ['2027-07-30', 'Driving test', 'Personal', 'High'],
  ['2027-08-29', 'Monthly review', 'Review', 'Medium'],
  ['2027-08-31', 'Data Project 1', 'Academic', 'High'],
  ['2027-09-10', 'List what other business needs', 'Career', 'Medium'],
  ['2027-09-26', 'Quarterly review', 'Review', 'High'],
  ['2027-09-30', 'Update CV and apply for jobs', 'Career', 'High'],
  ['2027-10-08', 'Choose business growth target', 'Career', 'Medium'],
  ['2027-10-15', 'Data Project 2', 'Academic', 'High'],
  ['2027-10-31', 'Monthly review', 'Review', 'Medium'],
  ['2027-11-28', 'Monthly review', 'Review', 'Medium'],
  ['2027-11-30', 'Degree requirements done', 'Academic', 'High'],
  ['2027-11-30', 'Weight check-in', 'Wellness', 'Medium'],
  ['2027-12-15', 'Decide on current job', 'Career', 'High'],
  ['2027-12-16', 'Backup travel window opens', 'Travel', 'Medium'],
  ['2027-12-26', 'Year-end review', 'Review', 'High'],
].map((t, i) => ({ id: `seed-${i}`, date: t[0] as string, title: t[1] as string, category: t[2] as Category, priority: t[3] as Task['priority'], done: false, type: t[2] === 'Review' ? 'event' : 'task', ...(t[1] === 'Summer travel window opens' ? { endDate: '2027-08-31' } : {}) }));

const initialData: AppData = {
  tasks: initialTasks,
  habits: [
    { id: 'h1', name: 'Read a little', frequency: 'Daily', done: false, emoji: '📖', weeklyTarget: 7, reminderTime: '20:00' },
    { id: 'h2', name: 'Drink enough water', frequency: 'Daily', done: false, emoji: '💧', weeklyTarget: 7, reminderTime: '15:00' },
    { id: 'h3', name: 'Prayer or quiet reflection', frequency: 'Daily', done: false, emoji: '🙏', weeklyTarget: 7, reminderTime: '07:00' },
    { id: 'h4', name: 'Move my body', frequency: '3 times a week', done: false, emoji: '🏃', weeklyTarget: 3, reminderTime: '17:30' },
  ],
  habitDate: todayJamaica(),
  habitHistory: {},
  lifeWheel: DEFAULT_LIFE_WHEEL,
  notes: [],
  books: [
    { id: 'b1', title: 'Atomic Habits', author: 'James Clear', category: 'Self-growth', progress: 24, status: 'Reading', totalPages: 320, page: 77, colour: '#857391', rating: 0, favourite: false, quotes: [], finishedAt: null },
    { id: 'b2', title: 'The Mountain Is You', author: 'Brianna Wiest', category: 'Self-growth', progress: 0, status: 'Want to read', totalPages: null, page: null, colour: '#b78598', rating: 0, favourite: false, quotes: [], finishedAt: null },
  ],
  readingPreferences: { defaultMinutes: 25, dailyGoalMinutes: 5, annualGoalBooks: 12 },
  readingSessions: [],
  readingTimer: { durationSeconds: 0, remainingSeconds: 0, endsAt: null, startedAt: null, paused: false, bookId: null },
  modules: [],
  bible: { bookmarks: [], planCompleted: [], prayers: [] },
  apartment: EMPTY_APARTMENT,
  character: { name: 'Alecia', preset: 'Maya', gender: 'Female', skin: '#9b654d', hair: 'Curly', hairColor: '#241a26', outfit: 'Everyday', accessory: 'Gold hoops', mood: 'happy' },
  goals: [],
  resetChecks: [false, false, false, false, false, false, false, false],
  reflections: ['', '', '', '', '', '', '', ''],
  currency: 'JMD',
};

function normalizeApartment(saved?: Partial<ApartmentData>): ApartmentData {
  const base = EMPTY_APARTMENT;
  const rooms = Object.keys(base.decor) as (keyof ApartmentData['decor'])[];
  const current = (saved?.decor ?? {}) as Partial<ApartmentData['decor']>;
  const decor = Object.fromEntries(rooms.map((room) => {
    const existing = Array.isArray(current[room]) ? current[room] : [];
    if ((saved?.layoutVersion ?? 0) >= 2) return [room, existing];
    const merged = [...base.decor[room], ...existing];
    const unique = new Map<string, (typeof merged)[number]>();
    merged.forEach((item) => { if (!unique.has(item.itemId)) unique.set(item.itemId, item); });
    return [room, [...unique.values()]];
  })) as ApartmentData['decor'];
  return {
    layoutVersion: 2,
    decor,
    unlockedItems: [...new Set([...(saved?.unlockedItems ?? []), ...base.unlockedItems])],
  };
}

function normalizeBooks(books?: Book[]): Book[] {
  const source = Array.isArray(books) ? books : initialData.books;
  return source.map(book => ({
    ...book,
    author: book.author || 'Author not added',
    category: book.category || 'Other',
    totalPages: book.totalPages ?? null,
    page: book.page ?? null,
    colour: book.colour || '#8f789d',
    rating: book.rating ?? 0,
    favourite: book.favourite ?? false,
    quotes: Array.isArray(book.quotes) ? book.quotes : [],
    finishedAt: book.finishedAt ?? null,
  }));
}

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialData;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const savedHabitDate = parsed.habitDate ?? todayJamaica();
    const savedHabits = Array.isArray(parsed.habits) ? parsed.habits : initialData.habits;
    const enrichedHabits = savedHabits.map(habit => ({
      ...habit,
      emoji: habit.emoji || habitEmojiFor(habit.name),
      weeklyTarget: habit.weeklyTarget ?? (Number(habit.frequency.match(/\d+/)?.[0]) || 7),
      reminderTime: habit.reminderTime ?? (habit.frequency === 'Daily' ? '20:00' : '17:30'),
    }));
    const habits = savedHabitDate === todayJamaica() ? enrichedHabits : enrichedHabits.map(h => ({ ...h, done: false }));
    const habitHistory: Record<string, string[]> = Object.fromEntries(Object.entries(parsed.habitHistory ?? {}).map(([id, dates]) => [id, Array.isArray(dates) ? dates : []]));
    if (savedHabitDate === todayJamaica()) savedHabits.forEach(habit => { if (habit.done) habitHistory[habit.id] = [...new Set([...(habitHistory[habit.id] ?? []), todayJamaica()])]; });
    return { ...initialData, ...parsed, tasks: Array.isArray(parsed.tasks) ? parsed.tasks : initialTasks, habits, habitDate: todayJamaica(), notes: Array.isArray(parsed.notes) ? parsed.notes : [], books: normalizeBooks(parsed.books), readingPreferences: { ...initialData.readingPreferences, ...parsed.readingPreferences }, readingSessions: Array.isArray(parsed.readingSessions) ? parsed.readingSessions : [], readingTimer: { ...initialData.readingTimer, ...parsed.readingTimer }, habitHistory, lifeWheel: { ...DEFAULT_LIFE_WHEEL, ...parsed.lifeWheel }, modules: Array.isArray(parsed.modules) ? parsed.modules : [], bible: { ...initialData.bible, ...parsed.bible, bookmarks: Array.isArray(parsed.bible?.bookmarks) ? parsed.bible.bookmarks : [], planCompleted: Array.isArray(parsed.bible?.planCompleted) ? parsed.bible.planCompleted : [], prayers: Array.isArray(parsed.bible?.prayers) ? parsed.bible.prayers : [] }, apartment: normalizeApartment(parsed.apartment), character: { ...initialData.character, ...parsed.character }, goals: Array.isArray(parsed.goals) ? parsed.goals : [], resetChecks: Array.isArray(parsed.resetChecks) ? parsed.resetChecks : initialData.resetChecks, reflections: Array.isArray(parsed.reflections) ? parsed.reflections : initialData.reflections };
  } catch { return initialData; }
}

const navGroups: { label: string; items: { id: PageId; label: string; icon: string }[] }[] = [
  { label: 'YOUR WORLD', items: [{ id: 'today', label: 'Home', icon: '🏠' }, { id: 'city', label: 'Explore city', icon: '🏙️' }, { id: 'character', label: 'My character', icon: '🧍🏽‍♀️' }] },
  { label: 'LIFE MANAGEMENT', items: [{ id: 'calendar', label: 'Calendar', icon: '📅' }, { id: 'goals', label: 'Goals & quests', icon: '🏆' }, { id: 'habits', label: 'Habits', icon: '🌱' }, { id: 'school', label: 'Academics', icon: '🎓' }, { id: 'library', label: 'Reading room', icon: '📚' }, { id: 'bible', label: 'Bible & prayer', icon: '✝️' }, { id: 'braindump', label: 'Brain dump', icon: '🧠' }, { id: 'reset', label: 'Weekly reset', icon: '🔄' }, { id: 'reminders', label: 'Reminders', icon: '🔔' }] },
  { label: 'YOUR PROGRESS', items: [{ id: 'achievements', label: 'Achievements', icon: '🥇' }, { id: 'lifewheel', label: 'Life Wheel', icon: '🎯' }, { id: 'settings', label: 'Settings', icon: '⚙️' }, { id: 'legacy', label: 'Original Life Central', icon: '📜' }] },
];
const locations = [
  { id: 'home', name: 'Your apartment', type: 'HOME BASE', icon: '⌂', desc: 'Your personal headquarters. Rest, plan, get dressed and celebrate your wins.', activity: 'Reset your space, check your calendar and prepare for the day.', color: 'lilac' },
  { id: 'campus', name: 'University campus', type: 'LEARNING', icon: '▤', desc: 'A place to study, attend classes and work towards your degree.', activity: 'Review modules, organise assignments and start a focused study session.', color: 'blue' },
  { id: 'library', name: 'City library', type: 'KNOWLEDGE', icon: '▥', desc: 'A quiet corner of the city for reading, reflection and new ideas.', activity: 'Choose a book, start a reading session or update your reading list.', color: 'sage' },
  { id: 'finance', name: 'Financial district', type: 'MONEY & PLANNING', icon: '＄', desc: 'Build a stronger financial foundation one thoughtful decision at a time.', activity: 'Review your savings goal, plan a budget or learn about saving options.', color: 'peach' },
  { id: 'career', name: 'Career district', type: 'WORK & BUSINESS', icon: '↗', desc: 'Grow your professional life and make room for new opportunities.', activity: 'Work on your CV, career skills, job applications or business plans.', color: 'blue' },
  { id: 'wellness', name: 'Wellness centre', type: 'WELLBEING', icon: '☼', desc: 'A gentle space for movement, rest and looking after yourself.', activity: 'Plan movement, hydration, sleep and personal care routines.', color: 'sage' },
  { id: 'spiritual', name: 'Quiet sanctuary', type: 'SPIRITUAL LIFE', icon: '✧', desc: 'Slow down and make space for faith, gratitude and reflection.', activity: 'Choose a scripture, set a prayer intention or write a reflection.', color: 'lilac' },
  { id: 'shopping', name: 'Shopping avenue', type: 'STYLE & HOME', icon: '◇', desc: 'Explore fashion, beauty and home items using your virtual rewards.', activity: 'Browse outfits, accessories and apartment decorations.', color: 'peach' },
  { id: 'cafe', name: 'The city café', type: 'SOCIAL & REST', icon: '☕', desc: 'A cosy place to pause, recharge and meet the city characters.', activity: 'Take a break, make a note or collect a side quest.', color: 'sage' },
  { id: 'travel', name: 'Travel terminal', type: 'YOUR NEXT ADVENTURE', icon: '✈', desc: 'Turn future travel ideas into clear plans and achievable steps.', activity: 'Explore destinations, budgets, documents and travel dates.', color: 'blue' },
  { id: 'quest', name: 'Calling board', type: 'SPECIAL QUESTS', icon: '✦', desc: 'See the next meaningful challenge connected to your real-life goals.', activity: 'Review your active calling and choose your next step.', color: 'lilac' },
];
const presetCharacters: Record<string, Partial<Character>> = {
  Maya: { gender: 'Female', skin: '#9b654d', hair: 'Curly', hairColor: '#241a26', outfit: 'Everyday', accessory: 'Gold hoops' },
  Amara: { gender: 'Female', skin: '#d99b72', hair: 'Braids', hairColor: '#4b2c22', outfit: 'Church', accessory: 'Necklace' },
  Zuri: { gender: 'Female', skin: '#704532', hair: 'Afro', hairColor: '#171717', outfit: 'Campus', accessory: 'Silver studs' },
  Noah: { gender: 'Male', skin: '#b87958', hair: 'Short', hairColor: '#241a26', outfit: 'Everyday', accessory: 'Watch' },
  Kai: { gender: 'Male', skin: '#f1c6a5', hair: 'Wavy', hairColor: '#733f2d', outfit: 'Work', accessory: 'Glasses' },
  Jordan: { gender: 'Male', skin: '#704532', hair: 'Locs', hairColor: '#171717', outfit: 'Weekend', accessory: 'Necklace' },
};
const suggestedGoals = [
  { area: 'Financial growth', items: ['Create a monthly budget', 'Set an emergency fund target', 'Track income and expenses', 'Build a travel savings plan', 'Complete a monthly money review'] },
  { area: 'Education', items: ['Schedule weekly study sessions', 'Build a portfolio of completed projects', 'Strengthen Excel and data analysis skills', 'Review academic performance monthly'] },
  { area: 'Career', items: ['Refresh professional profiles', 'Build a professional portfolio', 'Practise networking', 'Learn one professional skill each quarter'] },
  { area: 'Business', items: ['Identify business opportunities', 'Create a business needs checklist', 'Draft a simple business plan', 'Set a business growth target'] },
  { area: 'Personal development', items: ['Read consistently', 'Practise public speaking', 'Create morning and evening routines', 'Complete a weekly reset'] },
  { area: 'Spiritual development', items: ['Build a scripture reading routine', 'Keep a gratitude journal', 'Complete a monthly spiritual reflection'] },
  { area: 'Health & lifestyle', items: ['Create a personalised fitness routine', 'Track hydration', 'Build consistent sleep habits', 'Declutter your space regularly'] },
];

function Avatar({ character, large = false }: { character: Character; large?: boolean }) {
  const outfitColours: Record<string, string> = {
    Everyday: '#3b8c7d', Campus: '#6f719b', Work: '#455c76', Church: '#9b789d',
    Gym: '#3b907e', Sleepwear: '#8b80b5', Weekend: '#c17a83',
  };
  const outfit = outfitColours[character.outfit] || '#3b8c7d';
  const isLongHair = ['Locs', 'Braids', 'Straight', 'Wavy'].includes(character.hair);
  const curl = character.hair === 'Curly' || character.hair === 'Afro';
  const hairBack = character.hair === 'Short'
    ? 'M82 104 C72 67 97 37 132 39 C170 39 190 71 177 111 L170 144 L154 130 L107 130 L91 147Z'
    : character.hair === 'Straight'
      ? 'M82 99 C75 50 106 31 136 35 C173 38 190 67 180 112 L176 248 Q163 263 151 246 L153 127 Q125 145 97 126 L91 244 Q76 257 69 241Z'
      : character.hair === 'Locs' || character.hair === 'Braids'
        ? 'M78 102 C72 54 105 30 137 35 C173 37 190 69 180 111 L192 231 Q184 259 170 249 L160 131 Q128 145 96 128 L81 250 Q64 259 60 239 L77 116Z'
        : character.hair === 'Bun'
          ? 'M83 99 C77 53 105 34 134 35 C169 35 188 66 178 109 L164 140 Q142 123 98 131 L87 143Z'
          : character.hair === 'Wavy'
            ? 'M80 102 C73 54 105 30 137 35 C174 38 190 69 178 112 Q192 141 177 166 Q192 194 177 226 L160 242 L157 126 Q126 144 96 128 L87 241 L68 224 Q81 194 68 170 Q82 143 80 102Z'
            : 'M78 106 C68 61 96 31 131 32 C173 32 193 68 181 113 L168 163 Q147 130 129 131 Q104 129 88 160Z';
  const accessory = character.accessory;
  const mood = character.mood ?? 'happy';
  return <div className={'avatar-art ' + (large ? 'avatar-large' : '') + ' character-illustration hair-' + categoryClass(character.hair) + ' gender-' + categoryClass(character.gender) + ' mood-' + mood} aria-label={character.name + ' character illustration'}>
    <svg className="avatar-svg" viewBox="0 0 260 390" role="img" aria-label={character.name + ', a confident athletic illustrated life explorer'} style={{ '--skin': character.skin, '--hair': character.hairColor, '--outfit': outfit } as CSSProperties}>
      <defs>
        <linearGradient id="avatarSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="color-mix(in srgb, var(--skin) 82%, white)"/><stop offset=".55" stopColor="var(--skin)"/><stop offset="1" stopColor="color-mix(in srgb, var(--skin) 82%, #754b39)"/></linearGradient>
        <linearGradient id="avatarTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="color-mix(in srgb, var(--outfit) 76%, white)"/><stop offset=".5" stopColor="var(--outfit)"/><stop offset="1" stopColor="color-mix(in srgb, var(--outfit) 70%, #263747)"/></linearGradient>
        <linearGradient id="avatarTrousers" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#283349"/><stop offset=".48" stopColor="#49566c"/><stop offset="1" stopColor="#283349"/></linearGradient>
        <linearGradient id="avatarHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="color-mix(in srgb, var(--hair) 74%, #785a60)"/><stop offset=".55" stopColor="var(--hair)"/><stop offset="1" stopColor="#19151c"/></linearGradient>
      </defs>
      <ellipse cx="130" cy="373" rx="62" ry="9" fill="rgba(42,31,48,.13)"/>
      <path className="avatar-leg-left" d="M105 243 L130 247 L125 292 L111 355 Q104 366 89 358 L93 326Z" fill="url(#avatarTrousers)"/><path className="avatar-leg-right" d="M130 247 L155 243 L167 326 L172 358 Q158 367 145 355 L135 292Z" fill="url(#avatarTrousers)"/>
      <path d="M111 252 L130 289 L148 252" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="3"/>
      <path className="avatar-shoe-left" d="M98 348 Q92 359 78 365 Q68 374 81 378 L124 377 Q131 371 121 363 L116 350Z" fill="#f4f1f4"/><path className="avatar-shoe-right" d="M148 350 Q144 363 148 370 Q160 378 195 376 Q202 371 190 364 L171 350Z" fill="#f4f1f4"/>
      <path d="M77 374 Q99 382 122 375 M149 375 Q170 382 197 373" fill="none" stroke="#9c8fa3" strokeWidth="3" strokeLinecap="round"/>
      <path className="avatar-arm-left" d="M104 213 L91 246 L76 276 Q70 290 83 296 L98 289 L119 251Z" fill="url(#avatarSkin)"/><path className="avatar-arm-right" d="M156 214 L172 244 L190 277 Q196 292 181 298 L167 287 L143 250Z" fill="url(#avatarSkin)"/>
      <path d="M84 280 Q77 290 84 300 Q93 308 100 297 L99 286Z M180 281 Q188 291 181 301 Q172 307 165 297 L166 286Z" fill="url(#avatarSkin)"/>
      <path d="M96 158 Q110 148 130 148 Q151 148 166 159 L170 247 Q131 263 90 247Z" fill="url(#avatarTop)"/>
      <path d="M104 159 L130 180 L156 159 L165 176 L153 197 L160 244 Q132 254 101 244 L108 197 L95 176Z" fill="rgba(255,255,255,.12)"/>
      <path d="M118 157 L130 181 L142 157" fill="#f6ece8" opacity=".96"/>
      <path d="M130 182 L130 246" stroke="rgba(255,255,255,.65)" strokeWidth="2"/>
      <path d="M109 205 L115 229 M151 205 L145 229" stroke="rgba(255,255,255,.34)" strokeWidth="3" strokeLinecap="round"/>
      <circle cx="130" cy="220" r="3" fill="#e9d6bd"/><circle cx="130" cy="232" r="3" fill="#e9d6bd"/>
      <path d="M99 242 Q130 252 161 242 L158 261 Q130 270 102 261Z" fill="#34475a"/>
      <path d="M110 151 L110 137 L150 137 L150 154 Q130 169 110 151Z" fill="url(#avatarSkin)"/>
      <path d={hairBack} fill="url(#avatarHair)"/>
      {character.hair === 'Bun' && <><circle cx="162" cy="39" r="24" fill="url(#avatarHair)"/><path d="M150 28 Q165 17 177 33" stroke="rgba(255,255,255,.16)" strokeWidth="4" fill="none"/></>}
      <path d="M83 78 Q87 46 113 40 Q142 25 165 45 Q187 63 178 103 Q169 137 147 148 Q130 158 109 146 Q85 133 81 105Z" fill="url(#avatarSkin)"/>
      <path d="M82 93 Q68 49 104 27 Q139 8 169 32 Q197 55 180 103 Q171 71 157 64 Q129 51 104 70 Q94 79 82 93Z" fill="url(#avatarHair)"/>
      {curl && <g fill="url(#avatarHair)">
        <circle cx="88" cy="63" r="17"/><circle cx="105" cy="39" r="17"/><circle cx="128" cy="30" r="18"/><circle cx="151" cy="36" r="17"/><circle cx="172" cy="58" r="17"/><circle cx="79" cy="87" r="15"/><circle cx="180" cy="88" r="15"/>
        <circle cx="95" cy="51" r="9" fill="rgba(255,255,255,.08)"/><circle cx="142" cy="27" r="8" fill="rgba(255,255,255,.08)"/>
      </g>}
      {isLongHair && <g fill="none" stroke="var(--hair)" strokeWidth={character.hair === 'Braids' ? 5 : 7} strokeLinecap="round">
        <path d="M91 77 Q79 138 91 207 Q94 226 86 239"/><path d="M103 70 Q93 131 105 208 Q109 222 101 234"/>
        <path d="M154 70 Q169 135 155 206 Q152 222 161 237"/><path d="M166 78 Q183 133 170 205 Q168 222 179 232"/>
      </g>}
      {character.hair === 'Afro' && <path d="M78 85 Q70 38 111 23 Q148 5 182 37 Q202 62 182 106 Q172 71 147 67 Q113 57 89 97Z" fill="url(#avatarHair)"/>}
      {mood === 'sad' ? <path d="M103 94 Q112 84 122 93 M139 93 Q149 84 159 94" stroke="#402b2c" strokeWidth="3.5" fill="none" strokeLinecap="round"/> : mood === 'overwhelmed' ? <path d="M103 88 Q112 78 122 88 M139 88 Q149 78 159 88" stroke="#402b2c" strokeWidth="3.5" fill="none" strokeLinecap="round"/> : <path d="M103 91 Q112 85 121 91 M140 91 Q150 85 159 91" stroke="#402b2c" strokeWidth="3.5" fill="none" strokeLinecap="round"/>}
      {mood === 'tired' ? <g stroke="#38272c" strokeWidth="2.8" fill="none" strokeLinecap="round"><path d="M104 103 Q113 109 122 103 M139 103 Q149 109 158 103"/></g> : <g><path d="M105 100 Q112 94 120 101 M140 101 Q148 94 156 100" stroke="#38272c" strokeWidth="2.5" fill="none" strokeLinecap="round"/><ellipse cx="114" cy="103" rx={mood === 'overwhelmed' ? 4.1 : 3.5} ry={mood === 'overwhelmed' ? 6 : 5} fill="#241c25"/><ellipse cx="147" cy="103" rx={mood === 'overwhelmed' ? 4.1 : 3.5} ry={mood === 'overwhelmed' ? 6 : 5} fill="#241c25"/><circle cx="115" cy="101" r="1.2" fill="white"/><circle cx="148" cy="101" r="1.2" fill="white"/></g>}
      <path d="M130 105 L126 118 L132 120" stroke="#a66d61" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {mood === 'sad' ? <path d="M119 138 Q130 126 143 138" stroke="#8e4d59" strokeWidth="2.8" fill="none" strokeLinecap="round"/> : mood === 'overwhelmed' ? <ellipse cx="131" cy="135" rx="5.5" ry="7" fill="#754752" stroke="#8e4d59" strokeWidth="1.5"/> : mood === 'tired' ? <path d="M121 135 Q130 134 140 135" stroke="#8e4d59" strokeWidth="2.5" fill="none" strokeLinecap="round"/> : <><path d="M119 130 Q130 138 143 129" stroke="#8e4d59" strokeWidth="2.8" fill="none" strokeLinecap="round"/><path d="M121 130 Q130 133 140 130" stroke="#fff" strokeWidth="1.5" fill="none"/></>}
      <ellipse cx="101" cy="119" rx="8" ry="4.5" fill="#d97f83" opacity=".24"/><ellipse cx="159" cy="119" rx="8" ry="4.5" fill="#d97f83" opacity=".24"/>
      <path d="M88 101 Q77 121 92 137 M172 100 Q183 122 168 137" fill="none" stroke="rgba(49,35,51,.17)" strokeWidth="3"/>
      {accessory === 'Gold hoops' && <g fill="none" stroke="#d7ad59" strokeWidth="3.5"><circle cx="88" cy="130" r="8"/><circle cx="172" cy="130" r="8"/></g>}
      {accessory === 'Silver studs' && <g fill="#e5e8ed" stroke="#aab0bb"><circle cx="89" cy="130" r="3.5"/><circle cx="171" cy="130" r="3.5"/></g>}
      {accessory === 'Glasses' && <g fill="rgba(255,255,255,.13)" stroke="#544655" strokeWidth="2.5"><rect x="98" y="92" width="29" height="20" rx="7"/><rect x="133" y="92" width="29" height="20" rx="7"/><path d="M127 101 H133"/></g>}
      {accessory === 'Necklace' && <path d="M109 157 Q130 184 151 157" fill="none" stroke="#d5b36e" strokeWidth="2.5"/ >}
      {accessory === 'Watch' && <rect x="181" y="282" width="10" height="18" rx="3" fill="#d4b46d"/>}
      <path d="M107 156 Q130 166 153 156" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2"/>
      <path d="M93 171 L84 205 M167 171 L177 205" stroke="rgba(255,255,255,.16)" strokeWidth="3"/>
    </svg>
  </div>;
}
type CakeColours = { body: string; icing: string; base: string; candle: string };

function AchievementCake({ candles }: { candles: number }) {
  const count = Math.max(0, Math.min(12, candles));
  const [colours, setColours] = useState<CakeColours>(() => {
    try {
      const saved = localStorage.getItem('life-central-cake-style-v1');
      return saved ? { body: '#bd9ac7', icing: '#f1dce8', base: '#896e9e', candle: '#b69ac7', ...JSON.parse(saved) } : { body: '#bd9ac7', icing: '#f1dce8', base: '#896e9e', candle: '#b69ac7' };
    } catch {
      return { body: '#bd9ac7', icing: '#f1dce8', base: '#896e9e', candle: '#b69ac7' };
    }
  });
  useEffect(() => {
    try { localStorage.setItem('life-central-cake-style-v1', JSON.stringify(colours)); } catch { /* Keep the current cake even when storage is unavailable. */ }
  }, [colours]);
  const updateColour = (key: keyof CakeColours, value: string) => setColours((current: CakeColours) => ({ ...current, [key]: value }));
  return <div className="achievement-cake-wrap">
    <div className="achievement-cake-copy"><span className="eyebrow">A LITTLE CELEBRATION</span><h2>Every win deserves a candle.</h2><p>Each achievement you unlock lights another candle. Choose the colours and make your celebration cake your own.</p><strong>{candles} {candles === 1 ? 'candle' : 'candles'} lit</strong>
      <div className="cake-customizer" aria-label="Customize your achievement cake">
        <label>Cake <input aria-label="Cake colour" type="color" value={colours.body} onChange={event => updateColour('body', event.target.value)}/></label>
        <label>Icing <input aria-label="Icing colour" type="color" value={colours.icing} onChange={event => updateColour('icing', event.target.value)}/></label>
        <label>Base <input aria-label="Base colour" type="color" value={colours.base} onChange={event => updateColour('base', event.target.value)}/></label>
        <label>Candles <input aria-label="Candle colour" type="color" value={colours.candle} onChange={event => updateColour('candle', event.target.value)}/></label>
      </div>
    </div>
    <svg className="achievement-cake-art" viewBox="0 0 540 255" role="img" aria-label={count + ' achievement candles on a customized celebration cake'}>
      <ellipse cx="270" cy="224" rx="205" ry="18" fill="rgba(75,54,83,.10)"/>
      {Array.from({ length: count }, (_, i) => {
        const x = count === 1 ? 270 : 150 + i * (240 / Math.max(1, count - 1));
        return <g key={i} className="cake-candle" transform={'translate(' + x + ' 0)'}>
          <path d="M0 77 C-12 63 -3 48 0 39 C10 51 12 64 0 77Z" fill="#f4bd65" className="cake-flame"/>
          <path d="M0 71 C-5 63 -1 56 1 52 C6 61 5 67 0 71Z" fill="#fff2bb"/>
          <rect x="-5" y="78" width="10" height="57" rx="4" fill={colours.candle}/>
          <path d="M-4 91 H4 M-4 107 H4 M-4 123 H4" stroke="rgba(255,255,255,.75)" strokeWidth="2"/>
        </g>;
      })}
      <path d="M88 143 Q270 114 452 143 L435 211 Q270 238 105 211Z" fill={colours.body}/>
      <path d="M88 143 Q270 114 452 143 L447 166 Q270 194 93 166Z" fill={colours.icing}/>
      <path d="M88 143 Q120 127 145 139 Q170 150 195 138 Q220 126 245 138 Q270 150 295 138 Q320 126 345 138 Q370 150 395 138 Q425 126 452 143" fill="none" stroke="#fff8fb" strokeWidth="9" strokeLinecap="round"/>
      <path d="M108 183 Q270 210 432 183" fill="none" stroke={colours.icing} strokeWidth="7" strokeLinecap="round"/>
      <path d="M104 207 Q270 231 436 207 L427 226 Q270 252 113 226Z" fill={colours.base}/>
      <path d="M143 211 Q270 230 397 211" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="5" strokeLinecap="round"/>
      <path d="M250 128 Q270 91 290 128" fill="none" stroke="#e6b66e" strokeWidth="4"/>
      <circle cx="270" cy="112" r="7" fill="#d8a96c"/>
      <path d="M270 104 Q253 88 243 99 Q250 111 270 112 Q290 111 297 98 Q283 87 270 104Z" fill="#d98c9e"/>
    </svg>
  </div>;
}

function Icon({ children }: { children: ReactNode }) { return <span className="icon-glyph" aria-hidden="true">{children}</span>; }
function ProgressBar({ value, tone = 'plum' }: { value: number; tone?: string }) { return <div className="progress-track"><span className={`progress-fill ${tone}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>; }
function Pill({ children, tone = '' }: { children: ReactNode; tone?: string }) { return <span className={`pill ${tone}`}>{children}</span>; }

export default function App() {
  const [data, setData] = useState<AppData>(loadData);
  const [page, setPage] = useState<PageId>(() => pageFromHash(window.location.hash.slice(1)));
  const [showAdd, setShowAdd] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayJamaica());
  const [calendarMonth, setCalendarMonth] = useState(monthKey(todayJamaica()));
  const [selectedLocation, setSelectedLocation] = useState('home');
  const [openLocation, setOpenLocation] = useState(false);
  const [apartmentOpen, setApartmentOpen] = useState(false);
  const [calendarView, setCalendarView] = useState<'Month' | 'Week' | 'Day'>('Month');
  const [noteText, setNoteText] = useState('');
  const [newHabit, setNewHabit] = useState('');
  const [newHabitEmoji, setNewHabitEmoji] = useState('🌱');
  const [newHabitTarget, setNewHabitTarget] = useState(7);
  const [newHabitReminderTime, setNewHabitReminderTime] = useState('20:00');
  const [habitNow, setHabitNow] = useState(() => Date.now());
  const [taskForm, setTaskForm] = useState({ title: '', date: todayJamaica(), time: '', category: 'Personal' as Category, priority: 'Medium' as Task['priority'], notes: '' });
  const [toast, setToast] = useState('');
  const [characterDraft, setCharacterDraft] = useState<Character>(data.character);
  const [goalFilter, setGoalFilter] = useState('All');

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* storage may be disabled by the browser */ } }, [data]);
  useEffect(() => { const onHash = () => { setPage(pageFromHash(window.location.hash.slice(1))); }; window.addEventListener('hashchange', onHash); return () => window.removeEventListener('hashchange', onHash); }, []);
  useEffect(() => { if (toast) { const timer = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(timer); } return undefined; }, [toast]);
  useEffect(() => { setCharacterDraft(data.character); }, [data.character]);
  useEffect(() => { const timer = window.setInterval(() => setHabitNow(Date.now()), 30000); return () => window.clearInterval(timer); }, []);

  const today = todayJamaica();
  useEffect(() => {
    if (data.habitDate !== today) setData(current => ({ ...current, habitDate: today, habits: current.habits.map(habit => ({ ...habit, done: false })) }));
  }, [today, data.habitDate]);
  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted' || localStorage.getItem('life-central-habit-alerts') !== 'enabled') return;
    const nowText = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Jamaica', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(habitNow));
    const nowMinutes = Number(nowText.slice(0, 2)) * 60 + Number(nowText.slice(3, 5));
    data.habits.forEach(habit => {
      if (habit.done || !habit.reminderTime) return;
      const [hour, minute] = habit.reminderTime.split(':').map(Number);
      const dueMinutes = (hour || 0) * 60 + (minute || 0);
      if (nowMinutes < dueMinutes) return;
      const status = nowMinutes >= dueMinutes + 60 ? 'missed' : 'due';
      const key = 'life-central-habit-alert:' + today + ':' + habit.id + ':' + status;
      if (localStorage.getItem(key)) return;
      try {
        new Notification(status === 'missed' ? 'Habit still waiting' : 'Habit reminder', {
          body: status === 'missed' ? 'You have not checked off ' + habit.name + ' yet today.' : 'It is time for ' + habit.name + '. You can still check it off today.',
          tag: key,
        });
        localStorage.setItem(key, 'sent');
      } catch { /* Notification permission can be revoked by the browser. */ }
    });
  }, [data.habits, habitNow, today]);
  const completed = data.tasks.filter(t => t.done).length;
  const xp = completed * 25 + data.habits.filter(h => h.done).length * 10;
  const level = Math.floor(xp / 250) + 1;
  const levelXp = xp % 250;
  const coins = completed * 8 + data.habits.filter(h => h.done).length * 3;
  const pending = data.tasks.filter(t => !t.done);
  const upcoming = [...pending].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const todayTasks = data.tasks.filter(t => t.date === today);
  const completionRate = data.tasks.length ? Math.round((completed / data.tasks.length) * 100) : 0;
  const currentLocation = locations.find(l => l.id === selectedLocation) ?? locations[0];
  const activeCalling = [...pending].sort((a, b) => a.date.localeCompare(b.date))[0];
  const pageTitle = navGroups.flatMap(g => g.items).find(i => i.id === page)?.label ?? 'Home';

  const navigate = (id: PageId) => { setOpenLocation(false); setPage(id); window.location.hash = id; setMobileMenu(false); setShowNotifications(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const notify = (message: string) => setToast(message);
  const enterApartment = () => { setOpenLocation(false); setApartmentOpen(true); };
  const addTask = (event?: FormEvent) => {
    event?.preventDefault();
    if (!taskForm.title.trim()) return;
    if (editingTaskId) {
      setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === editingTaskId ? { ...t, title: taskForm.title.trim(), date: taskForm.date, dueTime: taskForm.time || undefined, category: taskForm.category, priority: taskForm.priority, notes: taskForm.notes } : t) }));
      notify('Your task details have been updated.');
    } else {
      setData(d => ({ ...d, tasks: [...d.tasks, { id: uid(), title: taskForm.title.trim(), date: taskForm.date, dueTime: taskForm.time || undefined, category: taskForm.category, priority: taskForm.priority, notes: taskForm.notes, done: false, type: 'task' }] }));
      notify('Quest added to your life calendar.');
    }
    setTaskForm({ title: '', date: today, time: '', category: 'Personal', priority: 'Medium', notes: '' }); setEditingTaskId(null); setShowAdd(false);
  };
  const completeTask = (id: string) => setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t) }));
  const deleteTask = (id: string) => setData(d => ({ ...d, tasks: d.tasks.filter(t => t.id !== id) }));
  const addQuickTask = (title: string, category: Category = 'Personal', date = today) => setData(d => ({ ...d, tasks: [...d.tasks, { id: uid(), title, category, date, done: false, type: 'task', priority: 'Medium' }] }));
  const saveCharacter = () => { setData(d => ({ ...d, character: characterDraft })); notify('Your look has been saved.'); };
  const addGoal = (title: string, area: string) => { if (data.goals.some(g => g.title === title)) return; setData(d => ({ ...d, goals: [...d.goals, { id: uid(), title, area }] })); notify('Suggested goal saved. You can edit it any time.'); };
  const exportData = () => { const blob = new Blob([JSON.stringify({ ...data, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'home-central-backup.json'; a.click(); URL.revokeObjectURL(url); notify('Your backup has been downloaded.'); };
  const importData = (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { try { const parsed = JSON.parse(String(reader.result)) as AppData; setData({ ...initialData, ...parsed, books: normalizeBooks(parsed.books), readingPreferences: { ...initialData.readingPreferences, ...parsed.readingPreferences }, readingSessions: Array.isArray(parsed.readingSessions) ? parsed.readingSessions : [], readingTimer: { ...initialData.readingTimer, ...parsed.readingTimer }, habitHistory: Object.fromEntries(Object.entries(parsed.habitHistory ?? {}).map(([id, dates]) => [id, Array.isArray(dates) ? dates : []])), lifeWheel: { ...DEFAULT_LIFE_WHEEL, ...parsed.lifeWheel }, modules: Array.isArray(parsed.modules) ? parsed.modules : [], bible: { ...initialData.bible, ...parsed.bible, bookmarks: Array.isArray(parsed.bible?.bookmarks) ? parsed.bible.bookmarks : [], planCompleted: Array.isArray(parsed.bible?.planCompleted) ? parsed.bible.planCompleted : [], prayers: Array.isArray(parsed.bible?.prayers) ? parsed.bible.prayers : [] }, apartment: normalizeApartment(parsed.apartment), character: { ...initialData.character, ...parsed.character } }); notify('Backup restored successfully.'); } catch { notify('That file could not be read as a Home Central backup.'); } }; reader.readAsText(file); event.target.value = ''; };
  const downloadReminderCalendar = (items: Task[]) => {
    if (!items.length) { notify('There are no reminders to add to your calendar yet.'); return; }
    const escapeText = (value: string) => value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
    const dateOnly = (value: string) => value.replace(/-/g, '');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const events = items.map(task => {
      const startDate = dateOnly(task.date);
      const details = escapeText([task.category + ' reminder', task.notes || ''].filter(Boolean).join('\n'));
      const uidValue = escapeText(task.id) + '@life-central';
      if (!task.dueTime) {
        const [year, month, day] = task.date.split('-').map(Number);
        const tomorrow = new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
        return [
          'BEGIN:VEVENT',
          'UID:' + uidValue,
          'DTSTAMP:' + stamp,
          'DTSTART;VALUE=DATE:' + startDate,
          'DTEND;VALUE=DATE:' + dateOnly(tomorrow),
          'SUMMARY:' + escapeText(task.title),
          'DESCRIPTION:' + details,
          'END:VEVENT',
        ].join('\r\n');
      }
      const [year, month, day] = task.date.split('-').map(Number);
      const [hour, minute] = task.dueTime.split(':').map(Number);
      const startTotal = (hour || 0) * 60 + (minute || 0);
      const endTotal = startTotal + 30;
      const endDate = new Date(Date.UTC(year, month - 1, day + Math.floor(endTotal / 1440))).toISOString().slice(0, 10);
      const endTime = String(Math.floor((endTotal % 1440) / 60)).padStart(2, '0') + String(endTotal % 60).padStart(2, '0') + '00';
      const startTime = String(hour || 0).padStart(2, '0') + String(minute || 0).padStart(2, '0') + '00';
      return [
        'BEGIN:VEVENT',
        'UID:' + uidValue,
        'DTSTAMP:' + stamp,
        'DTSTART;TZID=America/Jamaica:' + startDate + 'T' + startTime,
        'DTEND;TZID=America/Jamaica:' + dateOnly(endDate) + 'T' + endTime,
        'SUMMARY:' + escapeText(task.title),
        'DESCRIPTION:' + details,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:-PT15M',
        'DESCRIPTION:' + escapeText('Reminder: ' + task.title),
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n');
    });
    const calendar = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Life Central//Phone Calendar Export//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',...events,'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = items.length === 1 ? 'life-central-reminder.ics' : 'life-central-reminders.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify('Calendar file downloaded. Open the .ics file on your phone and choose Calendar to add the reminder.');
  };

  const askNotificationPermission = async () => { if (!('Notification' in window)) { notify('Browser notifications are not supported in this browser.'); return; } const permission = await Notification.requestPermission(); if (permission === 'granted') { localStorage.setItem('life-central-habit-alerts', 'enabled'); new Notification('Life Central', { body: 'Habit reminders are enabled while the app is open.' }); notify('Habit reminders enabled on this device.'); } else { localStorage.removeItem('life-central-habit-alerts'); notify('Notification permission was not granted.'); } };

  const renderTask = (task: Task, compact = false) => <div className={`task-row ${task.done ? 'is-done' : ''} ${compact ? 'task-compact' : ''}`} key={task.id}>
    <button className={`task-check ${task.done ? 'checked' : ''}`} onClick={() => completeTask(task.id)} aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}>{task.done ? '✓' : ''}</button>
    <div className="task-main"><div className="task-title">{task.title}</div><div className="task-meta"><span className={`category-dot ${categoryClass(task.category)}`} />{task.category}<span className="meta-divider">·</span>{formatDate(task.date, { day: 'numeric', month: 'short' })}{task.dueTime && <><span className="meta-divider">·</span>{task.dueTime}</>}{task.endDate && <span className="meta-divider">· through {formatDate(task.endDate, { day: 'numeric', month: 'short' })}</span>}</div></div>
    {!compact && <div className="task-actions"><Pill tone={task.priority.toLowerCase()}>{task.priority}</Pill><button className="icon-button subtle" title="Edit task" onClick={() => { setTaskForm({ title: task.title, date: task.date, time: task.dueTime ?? '', category: task.category, priority: task.priority, notes: task.notes ?? '' }); setEditingTaskId(task.id); setShowAdd(true); }}>✎</button><button className="icon-button subtle" title="Delete task" onClick={() => deleteTask(task.id)}>×</button></div>}
  </div>;

  const renderHome = () => <>
    <section className="welcome-strip"><div><div className="eyebrow light-eyebrow">THURSDAY, {formatDate(today, { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</div><h1>Your world is waiting, {data.character.name}.</h1><p>One thoughtful step at a time. Your next chapter starts right here.</p><button className="button button-cream" onClick={() => navigate('city')}>Explore your city <span>↗</span></button></div><div className="welcome-art"><div className="sun-disc"/><div className="welcome-plant plant-one">✿</div><div className="welcome-plant plant-two">✧</div><Avatar character={data.character} large /></div><div className="welcome-bottom-note"><span className="sparkle">✦</span> Make today a little more yours.</div></section>
    <div className="stat-grid">
      <div className="stat-card"><span className="stat-icon plum-icon">✦</span><div><span className="stat-label">PLAYER LEVEL</span><strong>Level {level}</strong><small>{levelXp} / 250 XP to next level</small><ProgressBar value={(levelXp / 250) * 100}/></div></div>
      <div className="stat-card"><span className="stat-icon gold-icon">◈</span><div><span className="stat-label">VIRTUAL COINS</span><strong>{coins.toLocaleString()}</strong><small>Earned through real progress</small></div></div>
      <div className="stat-card"><span className="stat-icon sage-icon">✓</span><div><span className="stat-label">QUESTS COMPLETED</span><strong>{completed}</strong><small>{pending.length} still in your story</small></div></div>
      <div className="stat-card"><span className="stat-icon pink-icon">♡</span><div><span className="stat-label">HABITS TODAY</span><strong>{data.habits.filter(h => h.done).length}<span className="stat-muted"> / {data.habits.length}</span></strong><small>Consistency over perfection</small></div></div>
    </div>
    <div className="content-grid home-grid">
      <section className="panel today-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR DAILY STORY</span><h2>Today's focus</h2></div><button className="text-link" onClick={() => navigate('calendar')}>Open calendar ↗</button></div>
        {todayTasks.length ? <div className="task-list">{todayTasks.map(t => renderTask(t, true))}</div> : <div className="empty-state slim"><span>☼</span><strong>A little breathing room.</strong><p>No tasks are scheduled for today. Enjoy the space or plan your next step.</p></div>}
        <button className="button button-soft full-button" onClick={() => { setEditingTaskId(null); setTaskForm({ title: '', date: today, time: '', category: 'Personal', priority: 'Medium', notes: '' }); setShowAdd(true); }}>＋ Add a task</button>
      </section>
      <section className="panel calling-panel"><div className="calling-top"><Pill tone="calling">✧ THE NEXT CALLING</Pill><span className="tiny-muted">A gentle nudge</span></div><div className="calling-symbol">✦</div><h2>{activeCalling ? activeCalling.title : 'Make room for something new.'}</h2><p>{activeCalling ? `Your next step is waiting in your ${activeCalling.category.toLowerCase()} journey. Complete the real-life task to move your story forward.` : 'You have completed every task currently on your list. Choose a fresh goal when you are ready.'}</p>{activeCalling ? <><div className="calling-detail"><span>YOUR NEXT STEP</span><strong>{formatDate(activeCalling.date)}</strong></div><button className="button button-plum full-button" onClick={() => completeTask(activeCalling.id)}>{activeCalling.done ? 'Completed' : 'Mark quest complete'} <span>✦</span></button></> : <button className="button button-plum full-button" onClick={() => navigate('goals')}>Explore goals</button>}</section>
    </div>
    <div className="content-grid lower-grid">
      <section className="panel"><div className="panel-heading"><div><span className="eyebrow">COMING UP</span><h2>On your horizon</h2></div><button className="text-link" onClick={() => navigate('goals')}>View all ↗</button></div><div className="upcoming-list">{upcoming.map(t => <div className="upcoming-item" key={t.id}><div className="date-tile"><strong>{formatDate(t.date, { day: 'numeric' })}</strong><span>{formatDate(t.date, { month: 'short' }).toUpperCase()}</span></div><div className="upcoming-copy"><strong>{t.title}</strong><small>{t.category}</small></div><span className={`category-dot ${categoryClass(t.category)}`} /></div>)}</div></section>
      <section className="panel progress-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR MOMENTUM</span><h2>Little wins add up</h2></div><span className="round-soft-icon">↗</span></div><div className="progress-big"><strong>{completionRate}%</strong><span>of your life tasks completed</span></div><ProgressBar value={completionRate}/><div className="progress-foot"><span>{completed} completed</span><span>{pending.length} to go</span></div><div className="mini-habit-row"><span>Today's habits</span><strong>{data.habits.filter(h => h.done).length} / {data.habits.length}</strong><button onClick={() => navigate('habits')}>Review →</button></div></section>
    </div>
  </>;

  const continueToLocation = () => {
    setOpenLocation(false);
    if (currentLocation.id === 'home') navigate('today');
    else if (currentLocation.id === 'campus') navigate('school');
    else if (currentLocation.id === 'library') navigate('library');
    else if (currentLocation.id === 'quest') navigate('goals');
    else if (currentLocation.id === 'wellness') navigate('habits');
    else if (currentLocation.id === 'spiritual') navigate('bible');
    else if (currentLocation.id === 'shopping') navigate('character');
    else if (currentLocation.id === 'career') navigate('school');
    else if (currentLocation.id === 'cafe') navigate('library');
    else if (currentLocation.id === 'travel') navigate('calendar');
    else navigate('goals');
  };

  const renderCity = () => <>
    <section className="page-intro city-page-intro">
      <div><span className="eyebrow">YOUR WORLD, YOUR PACE</span><h1>Welcome to your city.</h1><p>Choose a place to step inside. Your city connects the different parts of your real life.</p></div>
      <Pill tone="active">{locations.length} places to explore</Pill>
    </section>
    <section className="city-banner">
      <div className="city-sky"><div className="city-sun"/><div className="sky-cloud cloud-a"/><div className="sky-cloud cloud-b"/><div className="city-skyline"><span/><span/><span/><span/><span/><span/><span/></div><div className="city-walker" aria-label="Your character walking through the city"><Avatar character={data.character} large/></div><div className="city-road"/></div>
      <div className="city-banner-copy"><span className="eyebrow">HOME CENTRAL · DISTRICT MAP</span><h2>A city built around your life.</h2><p>One world. Every part of your next chapter.</p></div>
      <div className="city-world-orbit" role="img" aria-label="A softly rotating illustrated world with orbital rings">
        <div className="orbit-ring orbit-ring-back"/>
        <div className="orbit-planet"><i className="planet-continent continent-one"/><i className="planet-continent continent-two"/><i className="planet-continent continent-three"/><span className="planet-latitude"/><span className="planet-longitude"/><i className="planet-shine"/></div>
        <div className="orbit-ring orbit-ring-front"/>
        <span className="orbit-spark orbit-spark-one">✦</span><span className="orbit-spark orbit-spark-two">✧</span>
      </div>
    </section>
    <div className="city-section-heading"><div><span className="eyebrow">YOUR DISTRICTS</span><h2>Where would you like to go?</h2></div><span>Tap any place to open it ↗</span></div>
    <div className="location-grid">{locations.map(loc => <button type="button" key={loc.id} className={'location-card ' + (selectedLocation === loc.id ? 'selected' : '')} aria-label={'Open ' + loc.name} onClick={() => { setSelectedLocation(loc.id); setOpenLocation(true); }}><div className={'location-illustration ' + loc.color}><span>{loc.icon}</span><i className="building-window w1"/><i className="building-window w2"/><i className="building-window w3"/><i className="location-illustration-ground"/></div><div className="location-card-copy"><span className="eyebrow">{loc.type}</span><h3>{loc.name}</h3><p>{loc.desc}</p><span className="location-enter">Open this place <b>↗</b></span></div></button>)}</div>
    <section className="location-detail panel"><div className={'location-detail-icon ' + currentLocation.color}>{currentLocation.icon}</div><div className="location-detail-copy"><span className="eyebrow">READY WHEN YOU ARE · {currentLocation.type}</span><h2>{currentLocation.name}</h2><p>{currentLocation.activity}</p></div><button className="button button-plum" onClick={() => setOpenLocation(true)}>Open location <span>↗</span></button></section>
    {openLocation && <div className="city-location-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setOpenLocation(false); }}>
      <section className="city-location-modal" role="dialog" aria-modal="true" aria-labelledby="city-location-title">
        <header className="city-location-heading"><div><span className="eyebrow">{currentLocation.type} · YOUR CITY</span><h2 id="city-location-title">{currentLocation.name}</h2><p>{currentLocation.desc}</p></div><button type="button" className="city-location-close" aria-label="Close location" onClick={() => setOpenLocation(false)}>×</button></header>
        <div className={'city-scene-illustration scene-' + currentLocation.id + (currentLocation.id === 'home' ? ' apartment-scene-entry' : '')} role="button" tabIndex={0} aria-label={'Enter ' + currentLocation.name} onClick={() => { if (currentLocation.id === 'home') enterApartment(); else continueToLocation(); }} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (currentLocation.id === 'home') enterApartment(); else continueToLocation(); } }}>
          <div className="scene-window"><span/></div><div className="scene-shelves"/>
          <div className="scene-feature"><span>{currentLocation.icon}</span></div>
          <div className="scene-plant scene-plant-left"/><div className="scene-plant scene-plant-right"/>
          <div className="scene-table"/><div className="scene-floor"/>
          <div className="scene-light-wash"/><span className="scene-stamp">{currentLocation.type}</span>
          <span className="scene-enter-apartment">{currentLocation.id === 'home' ? 'Enter your apartment' : 'Enter ' + currentLocation.name} <b>↗</b></span>
        </div>
        <div className="city-location-footer"><div><span className="eyebrow">YOUR NEXT STEP</span><p>{currentLocation.id === 'home' ? 'Step inside, move between rooms and make this one-bedroom flat yours.' : currentLocation.activity}</p></div><div className="city-location-actions"><button type="button" className="button button-soft" onClick={() => setOpenLocation(false)}>Back to city</button>{currentLocation.id === 'home' ? <button type="button" className="button button-plum" onClick={enterApartment}>Enter apartment <span>↗</span></button> : <button type="button" className="button button-plum" onClick={continueToLocation}>Enter {currentLocation.name} <span>↗</span></button>}</div></div>
      </section>
    </div>}
    <Apartment open={apartmentOpen} onClose={() => setApartmentOpen(false)} data={data.apartment} update={change => setData(current => ({ ...current, apartment: change(current.apartment) }))} completedTasks={completed} />
  </>;
  const renderCharacter = () => <>
    <section className="page-intro"><div><span className="eyebrow">YOUR AVATAR, YOUR STYLE</span><h1>Character studio.</h1><p>Make this little world feel like yours. Your changes are saved on this device.</p></div><Pill tone="active">Level {level} · {xp} XP</Pill></section>
    <div className="character-layout"><section className="character-preview panel"><div className="preview-top"><span className="eyebrow">LIVE PREVIEW</span><span className="preview-status"><i/> YOUR CHARACTER</span></div><div className="avatar-stage"><div className="avatar-stage-orb"/><Avatar character={characterDraft} large/></div><div className="character-nameplate"><strong>{characterDraft.name || 'Your character'}</strong><span>{characterDraft.preset} · {characterDraft.outfit} look</span></div><div className="character-stats"><div><span>LEVEL</span><strong>{level}</strong></div><div><span>XP EARNED</span><strong>{xp}</strong></div><div><span>COINS</span><strong>{coins}</strong></div></div></section>
      <section className="panel customizer"><div className="panel-heading"><div><span className="eyebrow">CHARACTER CUSTOMISATION</span><h2>Make it yours</h2></div><span className="round-soft-icon">✎</span></div>
        <label className="field-label">Character name<input value={characterDraft.name} onChange={e => setCharacterDraft(c => ({ ...c, name: e.target.value }))} placeholder="Name your character"/></label>
        <div className="field-row"><label className="field-label">Character style<select value={characterDraft.gender} onChange={e => { const firstPreset = e.target.value === 'Female' ? 'Maya' : 'Noah'; setCharacterDraft(c => ({ ...c, ...presetCharacters[firstPreset], name: c.name, preset: firstPreset })); }}><option>Female</option><option>Male</option></select></label><label className="field-label">Preset<select value={characterDraft.preset} onChange={e => { const preset = e.target.value; setCharacterDraft(c => ({ ...c, ...presetCharacters[preset], name: c.name, preset })); }}>{(characterDraft.gender === 'Female' ? ['Maya', 'Amara', 'Zuri'] : ['Noah', 'Kai', 'Jordan']).map(v => <option key={v}>{v}</option>)}</select></label></div>
        <div className="field-row"><label className="field-label">Skin tone<select value={characterDraft.skin} onChange={e => setCharacterDraft(c => ({ ...c, skin: e.target.value }))}><option value="#f1c6a5">Light</option><option value="#d99b72">Warm tan</option><option value="#b87958">Medium</option><option value="#9b654d">Deep warm</option><option value="#704532">Deep</option></select></label><label className="field-label">Hair style<select value={characterDraft.hair} onChange={e => setCharacterDraft(c => ({ ...c, hair: e.target.value }))}>{['Curly', 'Afro', 'Locs', 'Braids', 'Straight', 'Wavy', 'Bun', 'Short'].map(v => <option key={v}>{v}</option>)}</select></label></div>
        <div className="field-row"><label className="field-label">Hair colour<select value={characterDraft.hairColor} onChange={e => setCharacterDraft(c => ({ ...c, hairColor: e.target.value }))}><option value="#241a26">Espresso</option><option value="#4b2c22">Dark brown</option><option value="#733f2d">Chestnut</option><option value="#171717">Soft black</option><option value="#714c85">Plum</option></select></label><label className="field-label">Outfit<select value={characterDraft.outfit} onChange={e => setCharacterDraft(c => ({ ...c, outfit: e.target.value }))}>{['Everyday', 'Campus', 'Work', 'Church', 'Gym', 'Sleepwear', 'Weekend'].map(v => <option key={v}>{v}</option>)}</select></label></div>
        <label className="field-label">Accessories<select value={characterDraft.accessory} onChange={e => setCharacterDraft(c => ({ ...c, accessory: e.target.value }))}>{['Gold hoops', 'Silver studs', 'Glasses', 'Necklace', 'Watch', 'No accessory'].map(v => <option key={v}>{v}</option>)}</select></label>
        <div className="character-mood-picker"><span className="eyebrow">HOW IS SHE FEELING TODAY?</span><div>{([{ value: 'happy', label: '😊 Happy' }, { value: 'sad', label: '😔 Sad' }, { value: 'overwhelmed', label: '😵‍💫 Overwhelmed' }, { value: 'tired', label: '😴 Tired' }] as { value: CharacterMood; label: string }[]).map(item => <button type="button" key={item.value} aria-pressed={(characterDraft.mood ?? 'happy') === item.value} onClick={() => setCharacterDraft(c => ({ ...c, mood: item.value }))}>{item.label}</button>)}</div><small>Choose an expression. Your character’s face and city companion will change with it.</small></div>
        <div className="customizer-actions"><button className="button button-soft" onClick={() => setCharacterDraft(initialData.character)}>Reset preview</button><button className="button button-plum" onClick={saveCharacter}>Save character <span>✓</span></button></div>
        <p className="helper-text">This starter studio saves your character preferences. Your character has a new illustrated look. Change the hair, outfit, colours and accessories to make the explorer your own.</p>
      </section></div>
  </>;

  const renderCalendar = () => {
    const [year, month] = calendarMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1).getDay();
    const days = new Date(year, month, 0).getDate();
    const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
    while (cells.length % 7) cells.push(null);
    const asDate = (iso: string) => new Date(iso + 'T12:00:00');
    const isoDate = (date: Date) => date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
    const shiftDate = (iso: string, offset: number) => { const next = asDate(iso); next.setDate(next.getDate() + offset); return isoDate(next); };
    const selectedTasks = data.tasks.filter(t => t.date === selectedDate || (t.endDate && selectedDate >= t.date && selectedDate <= t.endDate)).sort((a, b) => (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99'));
    const selectedClasses = data.modules.flatMap(module => module.classes.filter(slot => slot.weekday === asDate(selectedDate).getDay()).map(slot => ({ ...slot, module }))).sort((a, b) => a.startTime.localeCompare(b.startTime));
    const dayEvents = [
      ...selectedTasks.map(task => ({ kind: 'task' as const, time: task.dueTime || '', title: task.title, task })),
      ...selectedClasses.map(slot => ({ kind: 'class' as const, time: slot.startTime, title: slot.module.name, slot })),
    ].sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00'));
    const visibleDays = calendarView === 'Week'
      ? Array.from({ length: 7 }, (_, index) => {
          const base = asDate(selectedDate);
          base.setDate(base.getDate() - base.getDay() + index);
          return isoDate(base);
        })
      : [];
    const changeMonth = (offset: number) => {
      const next = new Date(year, month - 1 + offset, 1);
      const nextMonth = next.getFullYear() + '-' + String(next.getMonth() + 1).padStart(2, '0');
      setCalendarMonth(nextMonth);
      setSelectedDate(nextMonth + '-01');
    };
    const moveSelected = (offset: number) => {
      const next = calendarView === 'Month'
        ? new Date(asDate(selectedDate).getFullYear(), asDate(selectedDate).getMonth() + offset, 1)
        : asDate(shiftDate(selectedDate, offset * (calendarView === 'Week' ? 7 : 1)));
      const value = isoDate(next);
      setSelectedDate(value);
      setCalendarMonth(monthKey(value));
    };
    const dateHeading = formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const timeLabel = (value: string) => value ? new Date('2027-01-01T' + value + ':00').toLocaleTimeString('en-JM', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }) : 'Anytime';
    const eventsOn = (date: string) => {
      const tasks = data.tasks.filter(task => task.date === date || (task.endDate && date >= task.date && date <= task.endDate));
      const classes = data.modules.flatMap(module => module.classes.filter(slot => slot.weekday === asDate(date).getDay()).map(slot => ({ ...slot, module })));
      return { tasks, classes };
    };
    const dayHours = Array.from({ length: 24 }, (_, index) => index);
    const timedDayEvents = dayEvents.filter(event => Boolean(event.time));
    const anytimeDayEvents = dayEvents.filter(event => !event.time);
    const renderDayEventContent = (event: typeof dayEvents[number]) => event.kind === 'class'
      ? <div className="calendar-agenda-card"><span className="calendar-event-kind">CLASS · {event.slot.module.code}</span><strong>{event.title}</strong><small>{timeLabel(event.slot.startTime)}–{timeLabel(event.slot.endTime)}{event.slot.room ? ' · ' + event.slot.room : ''}{event.slot.module.lecturer ? ' · ' + event.slot.module.lecturer : ''}</small>{event.slot.module.image && <img src={event.slot.module.image} alt=""/>}</div>
      : <div className="calendar-agenda-task">{renderTask(event.task)}</div>;
    return <>
      <section className="page-intro"><div><span className="eyebrow">PLAN WITH CLARITY</span><h1>Your calendar.</h1><p>Switch between the month, week and a day agenda with times down the side.</p></div><button className="button button-plum" onClick={() => { setEditingTaskId(null); setTaskForm({ title: '', date: selectedDate, time: '', category: 'Personal', priority: 'Medium', notes: '' }); setShowAdd(true); }}>＋ Add event</button></section>
      <section className="panel calendar-view-panel">
        <div className="calendar-view-toolbar"><div><span className="eyebrow">{calendarView.toUpperCase()} VIEW</span><h2>{calendarView === 'Day' ? dateHeading : new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(asDate(selectedDate))}</h2></div><div className="calendar-toolbar-actions"><div className="calendar-view-switch">{(['Day', 'Week', 'Month'] as const).map(view => <button key={view} className={calendarView === view ? 'active' : ''} onClick={() => setCalendarView(view)}>{view}</button>)}</div><div className="month-controls"><button onClick={() => moveSelected(-1)} aria-label="Previous period">‹</button><button onClick={() => { setCalendarMonth(monthKey(today)); setSelectedDate(today); }}>Today</button><button onClick={() => moveSelected(1)} aria-label="Next period">›</button></div></div></div>
        {calendarView === 'Month' && <><div className="calendar-grid">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div className="calendar-weekday" key={day}>{day}</div>)}{cells.map((day, index) => { const date = day ? year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0') : ''; const events = date ? eventsOn(date) : { tasks: [], classes: [] }; return <button key={index + '-' + day} type="button" disabled={!day} onClick={() => { setSelectedDate(date); setCalendarView('Day'); }} className={'calendar-day ' + (selectedDate === date ? 'selected' : '') + (today === date ? ' is-today' : '')}><span>{day ?? ''}</span><div className="day-dots">{events.tasks.slice(0, 3).map(task => <i key={task.id} className={categoryClass(task.category)}/>)}{events.classes.slice(0, 2).map(slot => <i key={slot.id} className="academic-dot"/>)}</div></button>; })}</div><div className="calendar-legend">{categoryList.slice(0, 6).map(category => <span key={category}><i className={'category-dot ' + categoryClass(category)}/>{category}</span>)}<span><i className="category-dot academic-dot"/>Classes</span></div></>}
        {calendarView === 'Week' && <div className="calendar-week-view">{visibleDays.map(date => { const events = eventsOn(date); return <button type="button" key={date} className={'calendar-week-column ' + (selectedDate === date ? 'selected' : '')} onClick={() => { setSelectedDate(date); setCalendarView('Day'); }}><strong>{formatDate(date, { weekday: 'short' })}</strong><b>{formatDate(date, { day: 'numeric', month: 'short' })}</b><span>{events.tasks.length + events.classes.length} items</span>{events.classes.slice(0, 3).map(slot => <small key={slot.id}>{slot.startTime} · {slot.module.code}</small>)}{events.tasks.slice(0, 3).map(task => <small key={task.id}>{task.dueTime ? task.dueTime + ' · ' : ''}{task.title}</small>)}</button>; })}</div>}
        {calendarView === 'Day' && <div className="calendar-day-agenda">
          <div className="calendar-agenda-top"><div><span className="eyebrow">YOUR DAILY AGENDA</span><h3>{dateHeading}</h3></div><button className="button button-soft" onClick={() => { setEditingTaskId(null); setTaskForm({ title: '', date: selectedDate, time: '', category: 'Personal', priority: 'Medium', notes: '' }); setShowAdd(true); }}>＋ Add to this day</button></div>
          {dayEvents.length ? <>
            {anytimeDayEvents.length > 0 && <div className="calendar-hour-row calendar-anytime-row"><span className="calendar-hour-label">Anytime</span><div className="calendar-hour-events">{anytimeDayEvents.map(event => <div className="calendar-timeline-event" key={event.kind === 'class' ? event.slot.id : event.task.id}>{renderDayEventContent(event)}</div>)}</div></div>}
            <div className="calendar-hours-rail">{dayHours.map(hour => {
              const hourEvents = timedDayEvents.filter(event => Number(event.time.slice(0, 2)) === hour);
              const label = new Date('2027-01-01T' + String(hour).padStart(2, '0') + ':00:00Z').toLocaleTimeString('en-JM', { hour: 'numeric', timeZone: 'UTC' });
              return <div className={'calendar-hour-row ' + (hourEvents.length ? 'has-events' : '')} key={hour}><time className="calendar-hour-label">{label}</time><div className="calendar-hour-events">{hourEvents.map(event => <div className="calendar-timeline-event" key={event.kind === 'class' ? event.slot.id : event.task.id}>{renderDayEventContent(event)}</div>)}</div></div>;
            })}</div>
          </> : <div className="empty-state"><span>☼</span><strong>Nothing scheduled for this day.</strong><p>Add a task with a time or add a class to your weekly timetable.</p></div>}
          <div className="calendar-day-footer"><span>{selectedTasks.length} tasks · {selectedClasses.length} classes</span><button className="button button-soft" onClick={() => setCalendarView('Week')}>Back to week</button></div>
        </div>}
      </section>
      {calendarView !== 'Day' && <section className="panel calendar-selected-preview"><div className="panel-heading"><div><span className="eyebrow">SELECTED DAY</span><h2>{dateHeading}</h2></div><button className="button button-soft" onClick={() => setCalendarView('Day')}>Open day agenda →</button></div><div className="calendar-selected-items">{dayEvents.length ? dayEvents.map((event, index) => <div key={event.kind === 'class' ? event.slot.id : event.task.id}><strong>{event.time ? timeLabel(event.time) : 'Anytime'}</strong><span>{event.title}</span><small>{event.kind === 'class' ? event.slot.module.code : event.task.category}</small></div>) : <p className="helper-text">No items on this date yet.</p>}</div></section>}
    </>;
  };

  const renderGoals = () => {
    const filtered = data.tasks.filter(t => goalFilter === 'All' || t.category === goalFilter);
    return <><section className="page-intro"><div><span className="eyebrow">TURN INTENTION INTO ACTION</span><h1>Goals & quests.</h1><p>Your real-life goals are the story. The game gives each step a little sparkle.</p></div><button className="button button-plum" onClick={() => { setEditingTaskId(null); setTaskForm({ title: '', date: today, time: '', category: 'Personal', priority: 'Medium', notes: '' }); setShowAdd(true); }}>＋ Create a quest</button></section>
      <div className="quest-summary-row"><div className="quest-summary-card"><span>ACTIVE QUESTS</span><strong>{pending.length}</strong><small>Small steps still count.</small></div><div className="quest-summary-card"><span>COMPLETED</span><strong>{completed}</strong><small>Look how far you've come.</small></div><div className="quest-summary-card"><span>XP EARNED</span><strong>{xp}</strong><small>25 XP per completed task.</small></div></div>
      <section className="panel"><div className="panel-heading"><div><span className="eyebrow">YOUR REAL-LIFE QUEST LOG</span><h2>Current objectives</h2></div><select className="compact-select" value={goalFilter} onChange={e => setGoalFilter(e.target.value)}><option>All</option>{categoryList.map(c => <option key={c}>{c}</option>)}</select></div>{filtered.length ? <div className="task-list">{filtered.sort((a, b) => a.date.localeCompare(b.date)).map(t => renderTask(t))}</div> : <div className="empty-state"><span>✧</span><strong>No quests in this category.</strong><p>Try another category or create a new quest.</p></div>}</section>
      <section className="panel suggested-panel"><div className="panel-heading"><div><span className="eyebrow">IDEAS FOR YOUR NEXT CHAPTER</span><h2>Optional goal inspiration</h2><p className="panel-subtitle">Nothing is added until you choose it.</p></div><Pill tone="suggested">Your choice</Pill></div><div className="suggested-grid">{suggestedGoals.map(group => <div className="suggested-group" key={group.area}><h3>{group.area}</h3>{group.items.map(item => <div className="suggested-item" key={item}><span>{item}</span><button disabled={data.goals.some(g => g.title === item)} onClick={() => addGoal(item, group.area)}>{data.goals.some(g => g.title === item) ? '✓ Added' : '+ Add'}</button></div>)}</div>)}</div>{data.goals.length > 0 && <div className="accepted-goals"><span className="eyebrow">GOALS YOU CHOSE</span>{data.goals.map(g => <div className="accepted-goal" key={g.id}><span>{g.title}<small>{g.area}</small></span><button onClick={() => setData(d => ({ ...d, goals: d.goals.filter(x => x.id !== g.id) }))}>Remove</button></div>)}</div>}</section>
    </>;
  };

  const renderHabits = () => {
    const weekDates = Array.from({ length: 7 }, (_, index) => new Date(Date.parse(today + 'T12:00:00-05:00') - (6 - index) * 86400000).toISOString().slice(0, 10));
    const weekLabels = weekDates.map(date => new Intl.DateTimeFormat('en-JM', { weekday: 'short', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z')));
    const jamaicaTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Jamaica', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(habitNow));
    const currentMinutes = Number(jamaicaTime.slice(0, 2)) * 60 + Number(jamaicaTime.slice(3, 5));
    const statusFor = (habit: Habit) => {
      if (habit.done) return { label: 'Completed today', tone: 'complete' };
      if (!habit.reminderTime) return { label: 'No reminder set', tone: 'neutral' };
      const parts = habit.reminderTime.split(':').map(Number);
      const due = (parts[0] || 0) * 60 + (parts[1] || 0);
      if (currentMinutes < due) return { label: 'Upcoming · ' + habit.reminderTime, tone: 'upcoming' };
      if (currentMinutes < due + 60) return { label: 'Due now · ' + habit.reminderTime, tone: 'due' };
      return { label: 'Missed · not checked off', tone: 'missed' };
    };
    const toggleHabit = (habit: Habit) => {
      const wasDone = habit.done;
      setData(current => {
        const existing = current.habitHistory[habit.id] ?? [];
        const dates = wasDone ? existing.filter(date => date !== today) : [...new Set([...existing, today])];
        return {
          ...current,
          habitDate: today,
          habits: current.habits.map(item => item.id === habit.id ? { ...item, done: !wasDone } : item),
          habitHistory: { ...current.habitHistory, [habit.id]: dates },
        };
      });
    };
    const setHabitTarget = (id: string, value: number) => setData(current => ({
      ...current,
      habits: current.habits.map(habit => habit.id === id ? { ...habit, weeklyTarget: value, frequency: value === 7 ? 'Daily' : value + ' times a week' } : habit),
    }));
    const setHabitReminder = (id: string, value: string) => setData(current => ({
      ...current, habits: current.habits.map(habit => habit.id === id ? { ...habit, reminderTime: value } : habit),
    }));
    const totalWeeklyCheckins = data.habits.reduce((sum, habit) => sum + (data.habitHistory[habit.id] ?? []).filter(date => weekDates.includes(date)).length, 0);
    return <>
      <section className="page-intro"><div><span className="eyebrow">SHOW UP FOR YOURSELF</span><h1>Small habits, big shifts.</h1><p>Track your consistency, review your weekly pattern and get a nudge when a routine is due.</p></div><Pill tone="active">{data.habits.filter(h => h.done).length} / {data.habits.length} today</Pill></section>
      <div className="habit-analytics-summary">
        <article><span className="eyebrow">TODAY'S CHECK-INS</span><strong>{data.habits.filter(h => h.done).length}<small> / {data.habits.length}</small></strong><p>Habits completed today</p></article>
        <article><span className="eyebrow">THIS WEEK</span><strong>{totalWeeklyCheckins}</strong><p>Total habit check-ins across your routines</p></article>
        <article><span className="eyebrow">WEEKLY TARGETS MET</span><strong>{data.habits.filter(h => (data.habitHistory[h.id] ?? []).filter(date => weekDates.includes(date)).length >= (h.weeklyTarget ?? 7)).length}<small> / {data.habits.length}</small></strong><p>Routines at or above their target</p></article>
      </div>
      <section className="habit-hero"><div><span className="eyebrow light-eyebrow">TODAY'S ROUTINE</span><h2>Consistency, not perfection.</h2><p>Every little check-in is a reminder that you are investing in yourself.</p></div><div className="habit-ring"><strong>{data.habits.length ? Math.round(data.habits.filter(h => h.done).length / data.habits.length * 100) : 0}%</strong><span>complete</span></div></section>
      <section className="panel">
        <div className="panel-heading"><div><span className="eyebrow">YOUR DAILY RHYTHM</span><h2>Habit tracker & weekly analytics</h2><p className="panel-subtitle">Each bar represents one day in the last seven days. Your target is editable.</p></div><button className="button button-soft" onClick={askNotificationPermission}>♧ Enable reminders</button></div>
        <div className="habit-list">{data.habits.map(habit => {
          const dates = data.habitHistory[habit.id] ?? [];
          const count = dates.filter(date => weekDates.includes(date)).length;
          const target = habit.weeklyTarget ?? (habit.frequency === 'Daily' ? 7 : 3);
          const status = statusFor(habit);
          return <article className={'habit-card ' + (habit.done ? 'habit-done' : '')} key={habit.id}>
            <div className="habit-item">
              <button className={'habit-check ' + (habit.done ? 'checked' : '')} onClick={() => toggleHabit(habit)} aria-label={habit.done ? 'Mark habit incomplete' : 'Mark habit complete'}>{habit.done ? '✓' : ''}</button>
              <span className="habit-emoji" aria-hidden="true">{habit.emoji || habitEmojiFor(habit.name)}</span>
              <div className="habit-item-copy"><strong>{habit.name}</strong><small>{habit.frequency}</small></div>
              <Pill tone={habit.done ? 'success' : ''}>{habit.done ? 'Done today' : 'In progress'}</Pill>
              <button className="icon-button subtle" aria-label={'Delete ' + habit.name} onClick={() => setData(d => ({ ...d, habits: d.habits.filter(x => x.id !== habit.id), habitHistory: Object.fromEntries(Object.entries(d.habitHistory).filter(([id]) => id !== habit.id)) }))}>×</button>
            </div>
            <div className="habit-week-analysis">
              <div className="habit-week-heading"><span>LAST 7 DAYS</span><strong>{count} / {target} check-ins</strong><span className={'habit-reminder-status ' + status.tone}>{status.label}</span></div>
              <div className="habit-week-bars">{weekDates.map((date, index) => {
                const done = dates.includes(date);
                return <div className="habit-week-day" key={date}><div className={'habit-week-bar ' + (done ? 'filled' : '')}><i style={{ height: done ? '100%' : '8%' }}/></div><small>{weekLabels[index]}</small></div>;
              })}</div>
            </div>
            <div className="habit-preferences-row">
              <label>Weekly target<select value={target} onChange={event => setHabitTarget(habit.id, Number(event.target.value))}>{[1,2,3,4,5,6,7].map(value => <option key={value} value={value}>{value} {value === 1 ? 'day' : 'days'} per week</option>)}</select></label>
              <label>Daily reminder<input type="time" value={habit.reminderTime ?? ''} onChange={event => setHabitReminder(habit.id, event.target.value)}/></label>
            </div>
          </article>;
        })}</div>
        <form className="habit-create-form" onSubmit={event => {
          event.preventDefault();
          if (!newHabit.trim()) return;
          const habitId = uid();
          setData(current => ({ ...current, habitDate: today, habits: [...current.habits, { id: habitId, name: newHabit.trim(), frequency: newHabitTarget === 7 ? 'Daily' : newHabitTarget + ' times a week', done: false, emoji: newHabitEmoji, weeklyTarget: newHabitTarget, reminderTime: newHabitReminderTime }] }));
          setNewHabit(''); setNewHabitEmoji('🌱'); setNewHabitTarget(7); setNewHabitReminderTime('20:00');
        }}>
          <div className="habit-emoji-row"><span>Choose an emoji</span>{habitEmojis.map(emoji => <button type="button" key={emoji} className={newHabitEmoji === emoji ? 'selected' : ''} aria-label={'Choose ' + emoji} aria-pressed={newHabitEmoji === emoji} onClick={() => setNewHabitEmoji(emoji)}>{emoji}</button>)}</div>
          <div className="habit-add-row"><span className="habit-selected-emoji">{newHabitEmoji}</span><input value={newHabit} onChange={event => setNewHabit(event.target.value)} placeholder="Add a habit you want to build..."/><button className="button button-plum" disabled={!newHabit.trim()}>＋ Add habit</button></div>
          <div className="habit-new-options"><label>Target days each week<select value={newHabitTarget} onChange={event => setNewHabitTarget(Number(event.target.value))}>{[1,2,3,4,5,6,7].map(value => <option key={value} value={value}>{value} {value === 1 ? 'day' : 'days'}</option>)}</select></label><label>Remind me at<input type="time" value={newHabitReminderTime} onChange={event => setNewHabitReminderTime(event.target.value)}/></label></div>
        </form>
      </section>
      <section className="panel note-panel"><span className="eyebrow">REMINDER STATUS</span><h2>Upcoming, due and missed check-ins.</h2><p>Upcoming means the reminder time has not arrived. Due now means the time has arrived. After one hour without a check-in, the habit is marked missed for today. Enable browser reminders above to receive an alert while Life Central is open.</p></section>
    </>;
  };

  const renderSchool = () => {
    const schoolTasks = data.tasks.filter(task => task.category === 'Academic');
    const updateModules = (change: (current: AcademicModule[]) => AcademicModule[]) => setData(current => ({ ...current, modules: change(current.modules) }));
    const addAcademicTask = () => { setEditingTaskId(null); setTaskForm({ title: '', date: today, time: '', category: 'Academic', priority: 'Medium', notes: '' }); setShowAdd(true); };
    return <AcademicsRoom modules={data.modules} updateModules={updateModules} tasks={schoolTasks} onAddTask={addAcademicTask} onToggleTask={completeTask} />;
  };

  const updateReadingData = (change: (current: ReadingRoomData) => ReadingRoomData) => setData(current => ({ ...current, ...change(current) }));
  const renderLibrary = () => <ReadingRoom data={data} update={updateReadingData} today={today} notify={notify} />;
  const updateBibleData = (change: (current: BibleData) => BibleData) => setData(current => ({ ...current, bible: change(current.bible) }));
  const renderBible = () => <BibleRoom data={data.bible} update={updateBibleData} today={today} />;

  const renderBrainDump = () => <><section className="page-intro"><div><span className="eyebrow">CLEAR YOUR MIND</span><h1>Let it all out.</h1><p>A soft landing place for ideas, reminders, plans and everything in between.</p></div><Pill>{data.notes.length} saved notes</Pill></section><section className="brain-layout"><div className="panel brain-compose"><div className="brain-paper"><span className="eyebrow">A SPACE JUST FOR YOU</span><h2>What's on your mind?</h2><textarea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Start anywhere. It doesn't have to be organised..." rows={8}/><div className="brain-compose-foot"><span>Your thoughts are saved on this device.</span><button className="button button-plum" disabled={!noteText.trim()} onClick={() => { setData(d => ({ ...d, notes: [{ id: uid(), text: noteText.trim(), created: today }, ...d.notes] })); setNoteText(''); notify('Thought saved to your brain dump.'); }}>Save note <span>✦</span></button></div></div></div><div className="panel"><div className="panel-heading"><div><span className="eyebrow">YOUR THOUGHTS</span><h2>Saved notes</h2></div></div>{data.notes.length ? <div className="notes-list">{data.notes.map(note => <div className="saved-note" key={note.id}><span className="eyebrow">{formatDate(note.created)}</span><p>{note.text}</p><div><button onClick={() => { if (window.confirm('Turn this note into a task for today?')) { addQuickTask(note.text.slice(0, 90)); notify('Task created. Your note is still saved.'); } }}>Convert to task</button><button onClick={() => setData(d => ({ ...d, notes: d.notes.filter(n => n.id !== note.id) }))}>Delete</button></div></div>)}</div> : <div className="empty-state"><span>✎</span><strong>Your notes will find a home here.</strong><p>Write freely. You can organise the next step afterwards.</p></div>}</div></section></>;

  const renderReset = () => { const prompts = ['What did I accomplish?', 'What did I not complete?', 'What did I learn?', 'What challenged me?', 'What needs to be prioritised next week?', 'What should I stop doing?', 'What am I grateful for?', 'What is one thing I want to improve?']; const checks = ['Review calendar', 'Review finances', 'Organise tasks', 'Check academic deadlines', 'Review habits', 'Organise living space', 'Review personal goals', 'Prepare for the upcoming week']; return <><section className="page-intro"><div><span className="eyebrow">CLOSE ONE CHAPTER, OPEN ANOTHER</span><h1>Your weekly reset.</h1><p>A gentle weekly check-in to notice what worked and choose what matters next.</p></div><Pill tone="active">Reflection space</Pill></section><div className="reset-layout"><section className="panel"><div className="panel-heading"><div><span className="eyebrow">WEEKLY REFLECTION</span><h2>Pause and reflect</h2></div><span className="round-soft-icon">↻</span></div><div className="reflection-list">{prompts.map((p, i) => <label className="reflection-field" key={p}><span>{String(i + 1).padStart(2, '0')}</span><div><strong>{p}</strong><textarea rows={2} value={data.reflections[i] ?? ''} onChange={e => setData(d => ({ ...d, reflections: d.reflections.map((v, idx) => idx === i ? e.target.value : v) }))} placeholder="Write a few words..."/></div></label>)}</div></section><section className="panel reset-check-panel"><span className="eyebrow">RESET CHECKLIST</span><h2>Set yourself up well.</h2><p>Tick off the small things that make next week feel lighter.</p><div className="reset-checks">{checks.map((c, i) => <label key={c} className={data.resetChecks[i] ? 'checked' : ''}><input type="checkbox" checked={!!data.resetChecks[i]} onChange={e => setData(d => ({ ...d, resetChecks: d.resetChecks.map((v, idx) => idx === i ? e.target.checked : v) }))}/><span>{c}</span></label>)}</div><div className="reset-summary"><strong>{data.resetChecks.filter(Boolean).length} of 8 complete</strong><ProgressBar value={data.resetChecks.filter(Boolean).length / 8 * 100} tone="sage-fill"/></div><button className="button button-plum full-button" onClick={() => { notify('Your weekly reset progress is saved.'); }}>Save this reset <span>✓</span></button></section></div></>; };

  const renderReminders = () => {
    const reminders = data.tasks.filter(task => !task.done).sort((a, b) => a.date.localeCompare(b.date) || (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99'));
    const dated = reminders.filter(task => task.date >= today);
    const overdue = reminders.filter(task => task.date < today);
    return <>
      <section className="page-intro"><div><span className="eyebrow">KEEP THE IMPORTANT THINGS CLOSE</span><h1>Your reminders.</h1><p>See what's coming up, what's overdue, and send reminders to your phone calendar.</p></div><button className="button button-plum" onClick={() => { setEditingTaskId(null); setTaskForm({ title: '', date: today, time: '', category: 'Personal', priority: 'Medium', notes: '' }); setShowAdd(true); }}>＋ New reminder</button></section>
      <section className="notification-banner"><div className="notification-symbol">♧</div><div><strong>Stay in the loop</strong><p>Allow browser notifications on this device for an extra nudge while Life Central is open.</p></div><button className="button button-soft" onClick={askNotificationPermission}>Enable browser alerts</button></section>
      <section className="panel phone-calendar-panel"><div><span className="eyebrow">YOUR PHONE CALENDAR</span><h2>Take your plans with you.</h2><p className="panel-subtitle">Download an .ics calendar file, then open it on your phone and add the events to Apple Calendar or your Android calendar app. Timed reminders include a 15-minute alert.</p></div><button className="button button-plum" onClick={() => downloadReminderCalendar(dated)}>↓ Add upcoming reminders to phone calendar</button></section>
      {overdue.length > 0 && <section className="panel"><div className="panel-heading"><div><span className="eyebrow">NEEDS ATTENTION</span><h2>Overdue reminders</h2></div><Pill>{overdue.length} overdue</Pill></div><div className="reminder-calendar-list">{overdue.map(task => <article key={task.id}><div className="reminder-date-icon missed"><strong>{formatDate(task.date, { day: 'numeric' })}</strong><small>{formatDate(task.date, { month: 'short' })}</small></div><div className="reminder-calendar-copy"><strong>{task.title}</strong><small>{task.category} · {task.dueTime || 'All day'}</small></div><button className="button button-soft" onClick={() => downloadReminderCalendar([task])}>Add to calendar</button></article>)}</div></section>}
      <section className="panel"><div className="panel-heading"><div><span className="eyebrow">UPCOMING</span><h2>Your open reminders</h2></div><Pill>{dated.length} coming up</Pill></div>{dated.length ? <div className="reminder-calendar-list">{dated.map(task => <article key={task.id}><div className="reminder-date-icon"><strong>{formatDate(task.date, { day: 'numeric' })}</strong><small>{formatDate(task.date, { month: 'short' })}</small></div><div className="reminder-calendar-copy"><strong>{task.title}</strong><small>{task.category} · {task.dueTime || 'All day'} · {task.priority} priority</small></div><div className="reminder-calendar-actions"><button className="button button-soft" onClick={() => downloadReminderCalendar([task])}>＋ Calendar</button><button className="button button-soft" onClick={() => { setTaskForm({ title: task.title, date: task.date, time: task.dueTime || '', category: task.category, priority: task.priority, notes: task.notes || '' }); setEditingTaskId(task.id); setShowAdd(true); }}>Edit</button></div></article>)}</div> : <div className="empty-state"><span>✓</span><strong>You're all caught up.</strong><p>New reminders will appear here when you create them.</p></div>}</section>
      <p className="helper-text">The .ics export is the hand-off to your phone calendar; it does not silently sync calendars. Browser alerts need permission and only run while Life Central is open.</p>
    </>;
  };

  const renderAchievements = () => {
    const awards = [
      { title: 'First Step', desc: 'Complete your first life quest.', earned: completed >= 1, icon: '✦' },
      { title: 'A Week in Motion', desc: 'Complete 7 tasks.', earned: completed >= 7, icon: '◷' },
      { title: 'Habit Builder', desc: 'Check in on a habit.', earned: Object.values(data.habitHistory).some(dates => dates.includes(today)) || data.habits.some(h => h.done), icon: '♡' },
      { title: 'Bookish Energy', desc: 'Add a book to your library.', earned: data.books.length > 0, icon: '▥' },
      { title: 'Thought Collector', desc: 'Save a brain dump note.', earned: data.notes.length > 0, icon: '✎' },
      { title: 'Level Up', desc: 'Reach level 2.', earned: level >= 2, icon: '♛' },
      { title: 'Quarterly Thinker', desc: 'Complete a quarterly review task.', earned: data.tasks.some(t => t.title.toLowerCase().includes('quarterly review') && t.done), icon: '↻' },
      { title: 'The Long Game', desc: 'Complete 25 life quests.', earned: completed >= 25, icon: '◇' },
    ];
    const earned = awards.filter(award => award.earned).length;
    return <>
      <section className="page-intro"><div><span className="eyebrow">CELEBRATE THE PROGRESS</span><h1>Your achievements.</h1><p>Every real-world action can become a little reminder of how far you've come.</p></div><Pill tone="active">{earned} / {awards.length} unlocked</Pill></section>
      <div className="achievement-hero"><div className="achievement-medal">✦</div><div><span className="eyebrow light-eyebrow">YOUR PLAYER PROFILE</span><h2>Level {level} · {data.character.name}</h2><p>{xp} experience points earned across your journey.</p></div><div className="achievement-xp"><strong>{xp}</strong><span>TOTAL XP</span></div></div>
      <section className="panel achievement-cake-panel"><AchievementCake candles={earned}/></section>
      <section className="achievement-grid">{awards.map(award => <div className={'achievement-card ' + (award.earned ? 'earned' : 'locked')} key={award.title}><span className="achievement-icon">{award.earned ? award.icon : '◇'}</span><div><strong>{award.title}</strong><p>{award.desc}</p><span className="achievement-state">{award.earned ? '✦ UNLOCKED' : 'NOT YET UNLOCKED'}</span></div>{award.earned && <span className="achievement-candle" title="A candle for this achievement">🕯️</span>}</div>)}</section>
      <section className="achievement-wheel-link panel"><div><span className="eyebrow">CHECK IN WITH YOURSELF</span><h2>Your Life Wheel</h2><p>Reflect on eight important areas of your life and see how balanced they feel right now.</p></div><button className="button button-plum" onClick={() => navigate('lifewheel')}>Open Life Wheel →</button></section>
    </>;
  };

  const renderLifeWheel = () => <LifeWheel scores={data.lifeWheel} update={(area, score) => setData(current => ({ ...current, lifeWheel: { ...current.lifeWheel, [area]: score } }))} />;

  const renderSettings = () => <><section className="page-intro"><div><span className="eyebrow">MAKE HOME CENTRAL YOURS</span><h1>Settings &amp; Privacy</h1><p>Your preferences and your data stay in your hands.</p></div><Pill tone="active">Saved on this device</Pill></section><div className="settings-layout"><section className="panel"><span className="eyebrow">YOUR PROFILE</span><h2>Personal details</h2><label className="field-label">Display name<input value={data.character.name} onChange={e => setData(d => ({ ...d, character: { ...d.character, name: e.target.value } }))}/></label><label className="field-label">Primary currency<select value={data.currency} onChange={e => setData(d => ({ ...d, currency: e.target.value }))}><option>JMD</option><option>USD</option><option>GBP</option><option>CAD</option></select></label><div className="setting-readonly"><span>Default location</span><strong>Jamaica</strong></div><div className="setting-readonly"><span>Time zone</span><strong>America/Jamaica</strong></div></section><section className="panel"><span className="eyebrow">YOUR DATA</span><h2>Backup & restore</h2><p className="panel-subtitle">Your current version saves to this browser's local storage. Export a backup before clearing browser data or moving devices.</p><button className="button button-plum full-button" onClick={exportData}>↓ Export my data</button><label className="button button-soft full-button import-label">↑ Restore from backup<input type="file" accept="application/json" onChange={importData}/></label><div className="privacy-note"><span>♧</span><p>No bank connection or external AI service is enabled. Your data is not sent to a server by this starter build.</p></div></section></div><OriginalSettings /></>;

  const renderLegacy = () => <>
    <section className="page-intro"><div><span className="eyebrow">YOUR ORIGINAL WORKSPACE</span><h1>Life Central tools.</h1><p>Your original Dashboard and Brain Dump remain available here. Your full account and appearance settings are now in the Settings tab.</p></div><Pill tone="active">Legacy tools preserved</Pill></section>
    <section className="legacy-disclosure-list">
      <details className="panel legacy-disclosure"><summary><span><span className="eyebrow">ORIGINAL HOME</span><strong>Life Central dashboard</strong></span><b>＋</b></summary><div className="legacy-content"><OriginalDashboard /></div></details>
      <details className="panel legacy-disclosure"><summary><span><span className="eyebrow">ORIGINAL NOTES</span><strong>Life Central brain dump</strong></span><b>＋</b></summary><div className="legacy-content"><OriginalBrainDump /></div></details>
    </section>
  </>;

  const renderPage = () => {
    switch (page) {
      case 'today': return renderHome(); case 'city': return renderCity(); case 'character': return renderCharacter(); case 'calendar': return renderCalendar(); case 'goals': return renderGoals(); case 'habits': return renderHabits(); case 'school': return renderSchool(); case 'library': return renderLibrary(); case 'bible': return renderBible(); case 'braindump': return renderBrainDump(); case 'reset': return renderReset(); case 'reminders': return renderReminders(); case 'achievements': return renderAchievements(); case 'lifewheel': return renderLifeWheel(); case 'settings': return renderSettings(); case 'legacy': return renderLegacy(); default: return renderHome();
    }
  };

  return <div className="hc-shell">
    <aside className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`}>
      <div className="brand-lockup"><div className="brand-mark"><span>h</span><i>✦</i></div><div><strong>home central</strong><small>YOUR LIFE, IN MOTION</small></div><button className="mobile-close" onClick={() => setMobileMenu(false)}>×</button></div>
      <div className="sidebar-profile"><div className="sidebar-avatar"><Avatar character={data.character}/></div><div><strong>{data.character.name}</strong><span>Level {level} explorer</span></div><span className="online-dot"/></div>
      <nav className="side-nav">{navGroups.map(group => <div className="nav-group" key={group.label}><span className="nav-label">{group.label}</span>{group.items.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}><Icon>{item.icon}</Icon><span>{item.label}</span>{item.id === 'reminders' && pending.length > 0 && <i className="nav-count">{pending.length}</i>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-quote"><span>✧ A NOTE TO SELF</span><p>Small steps still move you forward.</p></div><button className="sidebar-help" onClick={() => navigate('settings')}>⚙ <span>Preferences</span></button></div>
    </aside>
    {mobileMenu && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileMenu(false)}/>}
    <main className="main-area"><header className="topbar"><button className="mobile-menu-button" onClick={() => setMobileMenu(true)}>☰</button><div className="breadcrumb"><span>HOME CENTRAL</span><i>/</i><strong>{pageTitle}</strong></div><div className="topbar-actions"><div className="top-date">{formatDate(today, { weekday: 'short', day: 'numeric', month: 'short' })}</div><button className="top-icon-button" onClick={() => setShowNotifications(v => !v)} aria-label="Notifications">♧{pending.length > 0 && <i/>}</button><button className="top-add-button" onClick={() => { setEditingTaskId(null); setTaskForm({ title: '', date: today, time: '', category: 'Personal', priority: 'Medium', notes: '' }); setShowAdd(true); }}>＋ <span>Quick add</span></button></div>{showNotifications && <div className="notification-popover"><div className="panel-heading"><div><span className="eyebrow">YOUR INBOX</span><h3>Little reminders</h3></div><button className="icon-button" onClick={() => setShowNotifications(false)}>×</button></div>{upcoming.slice(0, 3).map(t => <div className="popover-reminder" key={t.id}><span className={`category-dot ${categoryClass(t.category)}`}/><div><strong>{t.title}</strong><small>{formatDate(t.date)}</small></div></div>)}<button className="text-link" onClick={() => navigate('reminders')}>Open reminders ↗</button></div>}</header>
      <div className="page-content">{renderPage()}</div><footer className="app-footer"><span>HOME CENTRAL</span><span>Your life. Your city. Your next quest. <i>✦</i></span><span>MADE FOR YOUR NEXT CHAPTER</span></footer>
    </main>
    {showAdd && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowAdd(false); }}><form className="task-modal" onSubmit={addTask}><div className="modal-heading"><div><span className="eyebrow">ADD TO YOUR STORY</span><h2>{editingTaskId ? 'Edit your task' : 'Create a task or quest'}</h2></div><button type="button" className="icon-button" onClick={() => { setShowAdd(false); setEditingTaskId(null); }}>×</button></div><label className="field-label">What needs to get done?<input autoFocus value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} placeholder="Give your next quest a name..." required/></label><div className="field-row"><label className="field-label">Date<input type="date" value={taskForm.date} onChange={e => setTaskForm(f => ({ ...f, date: e.target.value }))} required/></label><label className="field-label">Time (optional)<input type="time" value={taskForm.time} onChange={e => setTaskForm(f => ({ ...f, time: e.target.value }))}/></label></div><div className="field-row"><label className="field-label">Category<select value={taskForm.category} onChange={e => setTaskForm(f => ({ ...f, category: e.target.value as Category }))}>{categoryList.map(c => <option key={c}>{c}</option>)}</select></label><label className="field-label">Priority<select value={taskForm.priority} onChange={e => setTaskForm(f => ({ ...f, priority: e.target.value as Task['priority'] }))}><option>Low</option><option>Medium</option><option>High</option></select></label></div><div className="field-row"><label className="field-label">Notes (optional)<input value={taskForm.notes} onChange={e => setTaskForm(f => ({ ...f, notes: e.target.value }))} placeholder="A little more detail..."/></label></div><div className="modal-actions"><button type="button" className="button button-soft" onClick={() => { setShowAdd(false); setEditingTaskId(null); }}>Cancel</button><button type="submit" className="button button-plum">{editingTaskId ? 'Save changes' : 'Save to my calendar'} <span>✦</span></button></div></form></div>}
    {toast && <div className="toast-message"><span>✦</span>{toast}</div>}
    <nav className="mobile-bottom-nav">{[{ id: 'today' as PageId, icon: '⌂', label: 'Home' }, { id: 'city' as PageId, icon: '⌖', label: 'City' }, { id: 'calendar' as PageId, icon: '▦', label: 'Calendar' }, { id: 'goals' as PageId, icon: '✧', label: 'Quests' }, { id: 'character' as PageId, icon: '♙', label: 'Me' }].map(i => <button key={i.id} className={page === i.id ? 'active' : ''} onClick={() => navigate(i.id)}><span>{i.icon}</span><small>{i.label}</small></button>)}</nav>
  </div>;
}
