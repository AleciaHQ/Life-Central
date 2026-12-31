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
type Habit = { id: string; name: string; frequency: string; done: boolean; emoji?: string; weeklyTarget?: number; reminderTime?: string; waterCups?: number; waterGoal?: number };
type WellbeingCheckin = { date: string; feeling: string; note: string };
type Note = { id: string; text: string; created: string };
type Book = ReadingBook;
type CharacterMood = 'happy' | 'sad' | 'overwhelmed' | 'tired';
type Character = { name: string; preset: string; gender: 'Female' | 'Male'; skin: string; hair: string; hairColor: string; outfit: string; accessory: string; mood?: CharacterMood; bodyShape?: 'Petite' | 'Curvy' | 'Athletic' | 'Plus size' };
type PetType = 'Dog' | 'Cat' | 'Rabbit' | 'Hamster' | 'Guinea pig' | 'Bird' | 'Turtle' | 'Fish';
type PetProfile = { type: PetType; name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string; body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long'; pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string };
type Goal = { id: string; title: string; area: string };
type AppData = { tasks: Task[]; habits: Habit[]; habitDate: string; habitHistory: Record<string, string[]>; lifeWheel: LifeWheelScores; notes: Note[]; books: Book[]; readingPreferences: ReadingPreferences; readingSessions: ReadingSession[]; readingTimer: ReadingTimer; modules: AcademicModule[]; bible: BibleData; apartment: ApartmentData; character: Character; pet: PetProfile; goals: Goal[]; resetChecks: boolean[]; reflections: string[]; currency: string; wellbeing: WellbeingCheckin };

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
    { id: 'h2', name: 'Drink enough water', frequency: 'Daily', done: false, emoji: '💧', weeklyTarget: 7, reminderTime: '15:00', waterCups: 0, waterGoal: 8 },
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
  bible: { bookmarks: [], planCompleted: [], prayers: [], reflections: [] },
  apartment: EMPTY_APARTMENT,
  character: { name: 'Alecia', preset: 'Maya', gender: 'Female', skin: '#9b654d', hair: 'Braids', hairColor: '#171717', outfit: 'Everyday', accessory: 'Gold hoops', mood: 'happy', bodyShape: 'Curvy' },
  pet: { type: 'Dog', name: 'Milo', fur: '#c58a5b', mood: 'Playful', breed: 'Golden Retriever', body: 'Fluffy', coat: 'Medium', pattern: 'Solid', eyeColor: '#302735', accessory: 'None' },
  goals: [],
  resetChecks: [false, false, false, false, false, false, false, false],
  reflections: ['', '', '', '', '', '', '', ''],
  currency: 'JMD',
  wellbeing: { date: todayJamaica(), feeling: 'Okay', note: '' },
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
      waterCups: savedHabitDate === todayJamaica() ? (habit.waterCups ?? 0) : 0,
      waterGoal: habit.waterGoal ?? 8,
    }));
    const habits = savedHabitDate === todayJamaica() ? enrichedHabits : enrichedHabits.map(h => ({ ...h, done: false }));
    const habitHistory: Record<string, string[]> = Object.fromEntries(Object.entries(parsed.habitHistory ?? {}).map(([id, dates]) => [id, Array.isArray(dates) ? dates : []]));
    if (savedHabitDate === todayJamaica()) savedHabits.forEach(habit => { if (habit.done) habitHistory[habit.id] = [...new Set([...(habitHistory[habit.id] ?? []), todayJamaica()])]; });
    return { ...initialData, ...parsed, tasks: Array.isArray(parsed.tasks) ? parsed.tasks : initialTasks, habits, habitDate: todayJamaica(), notes: Array.isArray(parsed.notes) ? parsed.notes : [], books: normalizeBooks(parsed.books), readingPreferences: { ...initialData.readingPreferences, ...parsed.readingPreferences }, readingSessions: Array.isArray(parsed.readingSessions) ? parsed.readingSessions : [], readingTimer: { ...initialData.readingTimer, ...parsed.readingTimer }, habitHistory, lifeWheel: { ...DEFAULT_LIFE_WHEEL, ...parsed.lifeWheel }, modules: Array.isArray(parsed.modules) ? parsed.modules : [], bible: { ...initialData.bible, ...parsed.bible, bookmarks: Array.isArray(parsed.bible?.bookmarks) ? parsed.bible.bookmarks : [], planCompleted: Array.isArray(parsed.bible?.planCompleted) ? parsed.bible.planCompleted : [], prayers: Array.isArray(parsed.bible?.prayers) ? parsed.bible.prayers : [], reflections: Array.isArray(parsed.bible?.reflections) ? parsed.bible.reflections : [] }, apartment: normalizeApartment(parsed.apartment), character: { ...initialData.character, ...parsed.character }, pet: { ...initialData.pet, ...parsed.pet }, wellbeing: { ...initialData.wellbeing, ...parsed.wellbeing }, goals: Array.isArray(parsed.goals) ? parsed.goals : [], resetChecks: Array.isArray(parsed.resetChecks) ? parsed.resetChecks : initialData.resetChecks, reflections: Array.isArray(parsed.reflections) ? parsed.reflections : initialData.reflections };
  } catch { return initialData; }
}

const navGroups: { label: string; items: { id: PageId; label: string; icon: string }[] }[] = [
  { label: 'YOUR WORLD', items: [{ id: 'today', label: 'Home', icon: '🏠' }, { id: 'city', label: 'Explore city', icon: '🏙️' }, { id: 'character', label: 'My character', icon: '🧍🏽‍♀️' }] },
  { label: 'LIFE MANAGEMENT', items: [{ id: 'calendar', label: 'Calendar', icon: '📅' }, { id: 'goals', label: 'Goals & quests', icon: '🏆' }, { id: 'habits', label: 'Habits', icon: '🌱' }, { id: 'school', label: 'Academics', icon: '🎓' }, { id: 'library', label: 'Reading room', icon: '📚' }, { id: 'bible', label: 'Bible & prayer', icon: '✝️' }, { id: 'braindump', label: 'Brain dump', icon: '🧠' }, { id: 'reset', label: 'Weekly reset', icon: '🔄' }, { id: 'reminders', label: 'Reminders', icon: '🔔' }] },
  { label: 'YOUR PROGRESS', items: [{ id: 'achievements', label: 'Achievements', icon: '🥇' }, { id: 'lifewheel', label: 'Life Wheel', icon: '🎯' }, { id: 'settings', label: 'Settings', icon: '⚙️' }] },
];
const locations = [
  { id: 'home', name: 'Your apartment', type: 'HOME BASE', icon: '⌂', desc: 'Your personal headquarters. Rest, plan, get dressed and celebrate your wins.', activity: 'Reset your space, check your calendar and prepare for the day.', color: 'lilac' },
  { id: 'campus', name: 'University campus', type: 'LEARNING', icon: '▤', desc: 'A place to study, attend classes and work towards your degree.', activity: 'Review modules, organise assignments and start a focused study session.', color: 'blue' },
  { id: 'library', name: 'City library', type: 'KNOWLEDGE', icon: '▥', desc: 'A quiet corner of the city for reading, reflection and new ideas.', activity: 'Choose a book, start a reading session or update your reading list.', color: 'sage' },
  { id: 'finance', name: 'Financial district', type: 'MONEY & PLANNING', icon: '＄', desc: 'Build a stronger financial foundation one thoughtful decision at a time.', activity: 'Review your savings goal, plan a budget or learn about saving options.', color: 'peach' },
  { id: 'career', name: 'Career district', type: 'WORK & BUSINESS', icon: '↗', desc: 'Grow your professional life and make room for new opportunities.', activity: 'Work on your CV, career skills, job applications or business plans.', color: 'blue' },
  { id: 'wellness', name: 'Wellness centre', type: 'WELLBEING', icon: '☼', desc: 'A gentle space for movement, rest and looking after yourself.', activity: 'Plan movement, hydration, sleep and personal care routines.', color: 'sage' },
  { id: 'park', name: 'City park', type: 'OUTDOORS & COMMUNITY', icon: '🌳', desc: 'A green neighbourhood park with walking paths, benches and room to meet the people who live here.', activity: 'Take a walk, check in with your wellbeing habits and meet neighbours around the park.', color: 'sage' },
  { id: 'hospital', name: 'Community hospital', type: 'HEALTH & WELLNESS', icon: '🏥', desc: 'A neighbourhood health landmark in the city map.', activity: 'Visit your wellness routines and keep health-related plans organised.', color: 'blue' },
  { id: 'spiritual', name: 'Quiet sanctuary', type: 'SPIRITUAL LIFE', icon: '✧', desc: 'Slow down and make space for faith, gratitude and reflection.', activity: 'Choose a scripture, set a prayer intention or write a reflection.', color: 'lilac' },
  { id: 'shopping', name: 'Neighbourhood supermarket', type: 'SHOPPING & GROCERIES', icon: '🛒', desc: 'A friendly neighbourhood grocery store with bright windows, fresh produce and everyday essentials.', activity: 'Stop in for groceries, household essentials and little treats for your home.', color: 'peach' },
  { id: 'cafe', name: 'The city café', type: 'SOCIAL & REST', icon: '☕', desc: 'A cosy place to pause, recharge and meet the city characters.', activity: 'Take a break, make a note or collect a side quest.', color: 'sage' },
  { id: 'travel', name: 'Travel terminal', type: 'YOUR NEXT ADVENTURE', icon: '✈', desc: 'Turn future travel ideas into clear plans and achievable steps.', activity: 'Explore destinations, budgets, documents and travel dates.', color: 'blue' },
  { id: 'quest', name: 'Calling board', type: 'SPECIAL QUESTS', icon: '✦', desc: 'See the next meaningful challenge connected to your real-life goals.', activity: 'Review your active calling and choose your next step.', color: 'lilac' },
  { id: 'bakery', name: 'Narnia’s Bakery', type: 'FOOD & COMMUNITY', icon: '🥐', desc: 'A warm corner bakery with fresh bread, pastries and a friendly counter. Narnia is usually here baking.', activity: 'Visit Narnia, pick up something fresh and catch up over a pastry.', color: 'peach' },
  { id: 'mechanic', name: 'Andre’s Auto Garage', type: 'TRANSPORT & SERVICE', icon: '🚗', desc: 'A neighbourhood garage with service bays, tools and cars coming in for repairs.', activity: 'Meet Andre, ask about car care or check in on the city’s vehicles.', color: 'blue' },
  { id: 'vet', name: 'Paws & Whiskers Veterinary Clinic', type: 'ANIMAL CARE', icon: '🐾', desc: 'A bright veterinary clinic where pets can get check-ups and gentle care.', activity: 'Visit Nazara for pet wellness advice and a routine check-up.', color: 'sage' },
  { id: 'police', name: 'Community Police Station', type: 'PUBLIC SAFETY', icon: '🚓', desc: 'A neighbourhood police station with a front desk and community officers.', activity: 'Meet the community officer and learn about neighbourhood safety.', color: 'blue' },
  { id: 'florist', name: 'Nia’s Flower Shop', type: 'FLOWERS & HOME', icon: '💐', desc: 'A little flower shop filled with seasonal bouquets and potted plants.', activity: 'Visit Nia and choose a bouquet or a plant for your apartment.', color: 'sage' },
];
const presetCharacters: Record<string, Partial<Character>> = {
  Maya: { gender: 'Female', skin: '#9b654d', hair: 'Braids', hairColor: '#171717', outfit: 'Everyday', accessory: 'Gold hoops', bodyShape: 'Curvy' },
  Amara: { gender: 'Female', skin: '#d99b72', hair: 'Locs', hairColor: '#4b2c22', outfit: 'Church', accessory: 'Necklace', bodyShape: 'Petite' },
  Zuri: { gender: 'Female', skin: '#704532', hair: 'Afro', hairColor: '#171717', outfit: 'Campus', accessory: 'Silver studs', bodyShape: 'Athletic' },
  Noah: { gender: 'Male', skin: '#b87958', hair: 'Short', hairColor: '#241a26', outfit: 'Everyday', accessory: 'Watch' },
  Kai: { gender: 'Male', skin: '#f1c6a5', hair: 'Wavy', hairColor: '#733f2d', outfit: 'Work', accessory: 'Glasses' },
  Jordan: { gender: 'Male', skin: '#704532', hair: 'Locs', hairColor: '#171717', outfit: 'Weekend', accessory: 'Necklace' },
};
const CITY_RESIDENTS = [
  { id: 'marcus', name: 'Marcus', role: 'Community guide', workplace: 'police', icon: '🧑🏽', line: 'Welcome back! I can show you around. There is a lovely bakery, a park and a few new places to discover.' },
  { id: 'narnia', name: 'Narnia', role: 'Baker & bakery owner', workplace: 'bakery', icon: '👩🏽‍🍳', line: 'The cinnamon rolls just came out of the oven. Have you tried our red velvet cupcakes?' },
  { id: 'nazara', name: 'Nazara', role: 'Veterinarian', workplace: 'vet', icon: '👩🏾‍⚕️', line: 'How is your little companion doing? I would love to meet your pet and make sure they are feeling their best.' },
  { id: 'nia', name: 'Nia', role: 'Florist', workplace: 'florist', icon: '👩🏾‍🌾', line: 'I have fresh flowers in the shop today. A little colour makes a home feel special.' },
  { id: 'andre', name: 'Andre', role: 'Mechanic', workplace: 'mechanic', icon: '🧑🏽‍🔧', line: 'I am finishing a tune-up. The city cars need a little care too!' },
  { id: 'zara', name: 'Zara', role: 'Neighbour & friend', workplace: 'cafe', icon: '👩🏽', line: 'I was hoping to catch you! Would you like to take a walk or have tea later?' },
  { id: 'simone', name: 'Simone', role: 'Community nurse', workplace: 'hospital', icon: '👩🏽‍⚕️', line: 'Remember to take care of yourself. How have you been feeling lately?' },
  { id: 'devon', name: 'Devon', role: 'City bus driver', workplace: 'travel', icon: '🧑🏽‍✈️', line: 'The campus route is running. Hop on when you are ready to head to class.' },
  { id: 'officer-james', name: 'Officer James', role: 'Community police officer', workplace: 'police', icon: '👮🏽', line: 'Good to see you. We are keeping an eye on the neighbourhood and helping everyone feel safe.' },
];
const CAMPUS_CLASSMATES = [
  { id: 'talia', name: 'Talia', role: 'Your study partner', icon: '👩🏻‍🎓', line: 'We should compare study notes before the next class.' },
  { id: 'jayden', name: 'Jayden', role: 'Your course mate', icon: '🧑🏽‍🎓', line: 'Are you coming to the library after the lecture?' },
  { id: 'imani', name: 'Imani', role: 'Your campus friend', icon: '👩🏾‍🎓', line: 'I found a lovely little café near the library. We should go sometime.' },
];
const PET_BREEDS: Record<PetType, string[]> = {
  Dog: ['Golden Retriever', 'Poodle', 'Dachshund', 'Beagle', 'Shih Tzu', 'German Shepherd', 'Chihuahua', 'Labrador'],
  Cat: ['Persian', 'Maine Coon', 'Siamese', 'British Shorthair', 'Ragdoll', 'Tabby', 'Sphynx', 'Domestic Shorthair'],
  Rabbit: ['Holland Lop', 'Lionhead', 'Mini Rex', 'Netherland Dwarf', 'Flemish Giant'],
  Hamster: ['Syrian', 'Roborovski', 'Winter White Dwarf', 'Campbell Dwarf'],
  'Guinea pig': ['Abyssinian', 'American', 'Peruvian', 'Teddy', 'Silkie'],
  Bird: ['Budgie', 'Cockatiel', 'Lovebird', 'Canary'],
  Turtle: ['Red-eared Slider', 'Box Turtle', 'Musk Turtle'],
  Fish: ['Goldfish', 'Betta', 'Guppy', 'Molly'],
};
const CHARACTER_OUTFITS = [
  { value: 'Everyday', unlockAt: 0 }, { value: 'Campus', unlockAt: 1 }, { value: 'Weekend', unlockAt: 2 },
  { value: 'Work', unlockAt: 3 }, { value: 'Church', unlockAt: 4 }, { value: 'Gym', unlockAt: 5 },
  { value: 'Sleepwear', unlockAt: 6 }, { value: 'Denim', unlockAt: 7 }, { value: 'Floral', unlockAt: 8 },
  { value: 'Evening', unlockAt: 9 }, { value: 'Cozy', unlockAt: 10 }, { value: 'Royal', unlockAt: 11 },
];
const PET_ACCESSORIES = [
  { value: 'None', unlockAt: 0 }, { value: 'Collar', unlockAt: 1 }, { value: 'Bow', unlockAt: 2 },
  { value: 'Bandana', unlockAt: 3 }, { value: 'Cozy sweater', unlockAt: 4 }, { value: 'Star charm', unlockAt: 5 },
  { value: 'Mini crown', unlockAt: 6 }, { value: 'Flower clip', unlockAt: 7 },
];
const QUEST_COSMETIC_REWARDS = [
  'a pet collar', 'a new campus look', 'a pet bow', 'a weekend outfit', 'a pet bandana', 'a work outfit',
  'a cozy pet sweater', 'a church outfit', 'a pet star charm', 'a gym outfit', 'a mini pet crown', 'a floral outfit',
  'a flower clip for your pet', 'a denim outfit', 'an evening look', 'a royal outfit',
];

const suggestedGoals = [
  { area: 'Financial growth', items: ['Create a monthly budget', 'Set an emergency fund target', 'Track income and expenses', 'Build a travel savings plan', 'Complete a monthly money review'] },
  { area: 'Education', items: ['Schedule weekly study sessions', 'Build a portfolio of completed projects', 'Strengthen Excel and data analysis skills', 'Review academic performance monthly'] },
  { area: 'Career', items: ['Refresh professional profiles', 'Build a professional portfolio', 'Practise networking', 'Learn one professional skill each quarter'] },
  { area: 'Business', items: ['Identify business opportunities', 'Create a business needs checklist', 'Draft a simple business plan', 'Set a business growth target'] },
  { area: 'Personal development', items: ['Read consistently', 'Practise public speaking', 'Create morning and evening routines', 'Complete a weekly reset'] },
  { area: 'Spiritual development', items: ['Build a scripture reading routine', 'Keep a gratitude journal', 'Complete a monthly spiritual reflection'] },
  { area: 'Health & lifestyle', items: ['Create a personalised fitness routine', 'Track hydration', 'Build consistent sleep habits', 'Declutter your space regularly'] },
];

function CityLandmark({ id }: { id: string }) {
  return <svg className="city-landmark-svg" viewBox="0 0 120 96" role="img" aria-hidden="true">
    <ellipse cx="60" cy="88" rx="49" ry="6" fill="#52634d" opacity=".16"/>
    {id === 'home' && <g><path d="M15 43 L60 8 L105 43 L98 47 L60 18 L22 47Z" fill="#a85f55"/><path d="M24 42 L60 17 L96 42 V82 H24Z" fill="#f3d9b8" stroke="#fff" strokeWidth="3"/><path d="M50 82 V56 Q60 44 70 56 V82Z" fill="#8b624e"/><rect x="31" y="49" width="15" height="15" rx="2" fill="#92c6d8" stroke="#fff" strokeWidth="3"/><rect x="75" y="49" width="15" height="15" rx="2" fill="#92c6d8" stroke="#fff" strokeWidth="3"/><path d="M60 8 V0 H72 V17" fill="#b9a7a0"/><path d="M42 82 H78 L86 89 H34Z" fill="#d6c9b4"/></g>}
    {id === 'park' && <g><path d="M8 78 Q16 38 41 40 Q63 19 84 44 Q109 42 112 78Z" fill="#9fc98e"/><path d="M19 88 Q43 73 60 65 Q78 75 100 88" fill="none" stroke="#eadbb8" strokeWidth="8" strokeLinecap="round"/><g fill="#4f9160"><circle cx="27" cy="30" r="17"/><circle cx="91" cy="25" r="19"/><circle cx="60" cy="18" r="14"/></g><g fill="#b7d89e"><circle cx="22" cy="24" r="8"/><circle cx="86" cy="19" r="9"/><circle cx="58" cy="13" r="7"/></g><g fill="#795944"><rect x="24" y="41" width="6" height="24" rx="2"/><rect x="88" y="40" width="6" height="25" rx="2"/></g><path d="M46 60 H73 M50 55 V66 M69 55 V66" stroke="#916b4c" strokeWidth="4" strokeLinecap="round"/><circle cx="60" cy="52" r="7" fill="#a8d7e5" stroke="#fff" strokeWidth="2"/></g>}
    {id === 'campus' && <g><path d="M10 34 L60 10 L110 34Z" fill="#6c708d" stroke="#fff" strokeWidth="2"/><rect x="17" y="35" width="86" height="46" rx="3" fill="#e9dfd0" stroke="#fff" strokeWidth="3"/><rect x="47" y="51" width="26" height="30" rx="12" fill="#8e7461"/><path d="M33 39 V78 M48 39 V78 M72 39 V78 M87 39 V78" stroke="#fff" strokeWidth="7"/><path d="M12 82 H108 L114 89 H6Z" fill="#b9aa98"/><path d="M60 10 V0 M60 0 L73 5 L60 9" stroke="#ad6f79" strokeWidth="3" fill="none"/></g>}
    {id === 'library' && <g><path d="M12 32 L60 11 L108 32Z" fill="#9b7656"/><rect x="16" y="32" width="88" height="50" rx="3" fill="#e9d4b5" stroke="#fff" strokeWidth="3"/><g fill="#8d695b"><rect x="24" y="42" width="14" height="26" rx="6"/><rect x="46" y="42" width="14" height="26" rx="6"/><rect x="68" y="42" width="14" height="26" rx="6"/></g><rect x="86" y="47" width="12" height="35" rx="5" fill="#a98265"/><path d="M8 83 H112 L116 90 H4Z" fill="#c5b095"/></g>}
    {(id === 'hospital' || id === 'wellness') && <g><rect x="20" y="21" width="80" height="62" rx="7" fill="#edf3f4" stroke="#fff" strokeWidth="4"/><path d="M48 14 H72 V26 H84 V43 H72 V56 H48 V43 H36 V26 H48Z" fill={id === 'hospital' ? '#d96e77' : '#75a68f'}/><rect x="29" y="49" width="14" height="17" rx="2" fill="#9bcdd9"/><rect x="77" y="49" width="14" height="17" rx="2" fill="#9bcdd9"/><rect x="52" y="57" width="16" height="26" rx="7" fill="#b3a0a8"/><path d="M13 84 H107" stroke="#b0c2bf" strokeWidth="5" strokeLinecap="round"/></g>}
    {id === 'shopping' && <g><path d="M12 32 Q60 18 108 32 V79 H12Z" fill="#f5e7ce" stroke="#fff" strokeWidth="3"/><rect x="17" y="23" width="86" height="18" rx="4" fill="#4d8c72"/><path d="M23 42 V53 H97 V42" fill="#fff"/><path d="M23 42 H97" stroke="#e8b56e" strokeWidth="7" strokeDasharray="12 5"/><rect x="25" y="56" width="39" height="21" rx="3" fill="#a4d4df"/><rect x="72" y="51" width="23" height="28" rx="3" fill="#b0a093"/><path d="M30 85 H91" stroke="#d0bfab" strokeWidth="5" strokeLinecap="round"/><circle cx="36" cy="68" r="4" fill="#e7a86b"/><circle cx="47" cy="68" r="4" fill="#79a779"/></g>}
    {id === 'cafe' && <g><path d="M19 42 L60 18 L101 42 V82 H19Z" fill="#f5dfc9" stroke="#fff" strokeWidth="3"/><path d="M13 42 H107 V54 H13Z" fill="#bd7d82"/><path d="M23 43 V54 M39 43 V54 M55 43 V54 M71 43 V54 M87 43 V54" stroke="#fff3e4" strokeWidth="5"/><rect x="28" y="60" width="25" height="22" rx="3" fill="#9fd0da"/><rect x="67" y="60" width="24" height="22" rx="3" fill="#906e58"/><path d="M72 59 Q79 49 88 59" fill="none" stroke="#906e58" strokeWidth="3"/></g>}
    {id === 'spiritual' && <g><path d="M22 42 L60 15 L98 42 V82 H22Z" fill="#e9dfed" stroke="#fff" strokeWidth="3"/><path d="M46 34 L60 6 L74 34Z" fill="#9b7caa"/><rect x="53" y="49" width="14" height="33" rx="7" fill="#907499"/><rect x="30" y="49" width="12" height="17" rx="5" fill="#add3df"/><rect x="78" y="49" width="12" height="17" rx="5" fill="#add3df"/><path d="M60 5 V-2 M55 1 H65" stroke="#dfbd70" strokeWidth="3"/></g>}
    {(id === 'finance' || id === 'career') && <g><rect x="20" y="25" width="29" height="58" rx="3" fill="#8ca8b8" stroke="#fff" strokeWidth="3"/><rect x="54" y="10" width="39" height="73" rx="3" fill="#678c9c" stroke="#fff" strokeWidth="3"/><g fill="#d8edf0"><path d="M27 35 H39 V44 H27Z M27 52 H39 V61 H27Z M27 68 H39 V76 H27Z M63 21 H75 V30 H63Z M80 21 H88 V30 H80Z M63 39 H75 V48 H63Z M80 39 H88 V48 H80Z M63 57 H75 V66 H63Z M80 57 H88 V66 H80Z"/></g><path d="M10 84 H110" stroke="#9dafae" strokeWidth="5"/></g>}
    {id === 'travel' && <g><path d="M10 42 Q60 12 110 42 V82 H10Z" fill="#e5edf0" stroke="#fff" strokeWidth="3"/><path d="M21 48 H99 V56 H21Z" fill="#9db9c8"/><rect x="26" y="60" width="15" height="22" rx="3" fill="#7a9aac"/><rect x="53" y="60" width="15" height="22" rx="3" fill="#7a9aac"/><rect x="80" y="60" width="15" height="22" rx="3" fill="#7a9aac"/><path d="M48 21 L63 5 L66 23 L91 34 L87 40 L64 33 L59 54 L54 55 L55 32 L32 39 L29 34Z" fill="#f2fbff" stroke="#9ab9c8" strokeWidth="2"/></g>}
    {id === 'quest' && <g><path d="M20 82 V47 L60 12 L100 47 V82Z" fill="#d6c2e2" stroke="#fff" strokeWidth="3"/><path d="M33 82 V48 H87 V82" fill="#f4e9d8"/><path d="M46 47 V82 M60 47 V82 M74 47 V82" stroke="#9a7ea9" strokeWidth="5"/><path d="M9 84 H111" stroke="#b8a7bd" strokeWidth="5"/></g>}
    {id === 'bakery' && <g><path d="M12 39 L60 13 L108 39 V83 H12Z" fill="#f2d4af" stroke="#fff" strokeWidth="3"/><path d="M8 40 H112 V51 H8Z" fill="#bd7c66"/><path d="M20 50 V82 M38 50 V82 M82 50 V82 M100 50 V82" stroke="#fff4e5" strokeWidth="7"/><rect x="48" y="58" width="24" height="25" rx="4" fill="#98735f"/><path d="M50 37 Q48 21 60 24 Q73 21 71 37Z" fill="#dca96e"/><path d="M52 32 Q60 23 69 32" fill="none" stroke="#fff0d8" strokeWidth="3"/></g>}
    {id === 'mechanic' && <g><rect x="10" y="27" width="100" height="56" rx="6" fill="#9caeb7" stroke="#fff" strokeWidth="3"/><path d="M10 38 H110" stroke="#e6c36f" strokeWidth="8"/><path d="M24 38 V82 M96 38 V82" stroke="#708794" strokeWidth="5"/><path d="M27 62 Q34 46 48 46 H76 Q88 48 93 62 L89 72 H30Z" fill="#bd7b72"/><circle cx="43" cy="71" r="7" fill="#394c58"/><circle cx="78" cy="71" r="7" fill="#394c58"/><path d="M42 50 H76" stroke="#e5f0f0" strokeWidth="4"/></g>}
    {id === 'vet' && <g><path d="M15 37 L60 13 L105 37 V83 H15Z" fill="#e5f0e7" stroke="#fff" strokeWidth="3"/><path d="M50 28 H70 V41 H83 V59 H70 V72 H50 V59 H37 V41 H50Z" fill="#d7899b"/><rect x="23" y="58" width="17" height="16" rx="3" fill="#9fd0dc"/><rect x="80" y="58" width="17" height="16" rx="3" fill="#9fd0dc"/><path d="M9 84 H111" stroke="#9aae91" strokeWidth="5"/></g>}
    {id === 'police' && <g><path d="M11 36 L60 12 L109 36Z" fill="#4e6d8a"/><rect x="17" y="37" width="86" height="46" rx="4" fill="#d9e4eb" stroke="#fff" strokeWidth="3"/><rect x="45" y="51" width="30" height="32" rx="5" fill="#6685a1"/><rect x="24" y="49" width="14" height="17" rx="2" fill="#9dcbd8"/><rect x="82" y="49" width="14" height="17" rx="2" fill="#9dcbd8"/><path d="M52 28 L60 18 L68 28 L65 38 H55Z" fill="#e9c36c"/><path d="M9 84 H111" stroke="#8099a9" strokeWidth="5"/></g>}
    {id === 'florist' && <g><path d="M13 40 L60 16 L107 40 V83 H13Z" fill="#e6d7c2" stroke="#fff" strokeWidth="3"/><path d="M8 40 H112 V51 H8Z" fill="#8eaa7f"/><rect x="23" y="56" width="28" height="27" rx="3" fill="#a4d0d9"/><rect x="66" y="57" width="29" height="26" rx="3" fill="#9c806a"/><g fill="#e6a2b4"><circle cx="29" cy="28" r="7"/><circle cx="43" cy="22" r="7"/><circle cx="56" cy="28" r="7"/><circle cx="42" cy="35" r="7"/></g><g stroke="#6d9a72" strokeWidth="3"><path d="M42 35 V51 M55 28 V49"/></g></g>}
  </svg>;
}

function Avatar({ character, large = false }: { character: Character; large?: boolean }) {
  const outfitColours: Record<string, string> = {
    Everyday: '#d58eae', Campus: '#6f91ad', Work: '#52677f', Church: '#9c7ca8',
    Gym: '#5b9c8b', Sleepwear: '#a79ac0', Weekend: '#e3a36e', Denim: '#5b7e9d',
    Floral: '#c77f9c', Evening: '#48405e', Cozy: '#bd947a', Royal: '#8763a3',
  };
  const outfit = outfitColours[character.outfit] || outfitColours.Everyday;
  const mood = character.mood ?? 'happy';
  const bodyShape = character.bodyShape ?? 'Curvy';
  const bodyScale = bodyShape === 'Petite' ? 0.91 : bodyShape === 'Athletic' ? 1.02 : bodyShape === 'Plus size' ? 1.17 : 1.08;
  const bodyPath = bodyShape === 'Petite'
    ? 'M111 246 Q125 234 150 234 Q175 234 189 246 L179 316 Q171 334 179 374 L188 390 L112 390 L121 374 Q129 334 121 316Z'
    : bodyShape === 'Athletic'
      ? 'M96 246 Q116 229 150 232 Q184 229 204 246 L187 317 Q179 337 190 372 L196 390 L104 390 L110 372 Q121 337 113 317Z'
      : bodyShape === 'Plus size'
        ? 'M95 246 Q117 228 150 232 Q183 228 205 246 L190 313 Q182 338 202 366 Q216 384 212 390 L88 390 Q84 384 98 366 Q118 338 110 313Z'
        : 'M104 246 Q122 234 150 234 Q178 234 196 246 L183 317 Q177 334 195 365 Q207 380 204 390 L96 390 Q93 380 105 365 Q123 334 117 317Z';
  const hairBack = ['Short', 'Bun'].includes(character.hair)
    ? 'M81 137 Q68 52 145 29 Q222 32 222 132 L211 190 L193 157 L107 159 L92 191Z'
    : 'M81 137 Q68 52 145 29 Q222 32 222 132 L231 360 Q209 378 190 355 L191 144 Q150 177 109 146 L111 355 Q88 377 69 358Z';
  const hairFront = character.hair === 'Short'
    ? 'M81 137 Q75 66 145 30 Q213 31 222 111 Q191 89 161 80 Q112 76 97 143Z'
    : character.hair === 'Bun'
      ? 'M81 137 Q75 66 145 30 Q213 31 222 111 Q190 86 160 79 Q111 78 97 143Z'
      : 'M81 137 Q75 66 145 30 Q213 31 222 111 Q190 84 158 78 Q116 74 97 143Z';
  const eyeTop = mood === 'tired'
    ? 'M99 145 Q122 130 145 146 M155 146 Q179 130 201 145'
    : 'M98 145 Q121 111 146 144 M154 144 Q179 111 202 145';
  return <div className={'avatar-art ' + (large ? 'avatar-large ' : '') + 'character-illustration hair-' + categoryClass(character.hair) + ' gender-' + categoryClass(character.gender) + ' mood-' + mood + ' shape-' + categoryClass(bodyShape)} aria-label={character.name + ' character illustration'}>
    <svg className="avatar-svg" viewBox="0 0 300 540" role="img" aria-label={character.name + ', a bold expressive cartoon life-simulation character'} style={{ '--skin': character.skin, '--hair': character.hairColor, '--outfit': outfit } as CSSProperties}>
      <defs>
        <linearGradient id="cartoonSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="color-mix(in srgb,var(--skin) 82%,white)"/><stop offset=".52" stopColor="var(--skin)"/><stop offset="1" stopColor="color-mix(in srgb,var(--skin) 82%,#43271f)"/></linearGradient>
        <linearGradient id="cartoonHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="color-mix(in srgb,var(--hair) 65%,#756071)"/><stop offset=".5" stopColor="var(--hair)"/><stop offset="1" stopColor="#100d12"/></linearGradient>
        <linearGradient id="cartoonOutfit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="color-mix(in srgb,var(--outfit) 76%,white)"/><stop offset="1" stopColor="color-mix(in srgb,var(--outfit) 82%,#31253c)"/></linearGradient>
        <filter id="cartoonShadow" x="-30%" y="-20%" width="160%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>
      </defs>
      <ellipse cx="150" cy="520" rx="75" ry="11" fill="#332332" opacity=".16" filter="url(#cartoonShadow)"/>
      <path d={hairBack} fill="url(#cartoonHair)" stroke="#100d12" strokeWidth="9" strokeLinejoin="round"/>
      <g transform={'translate(' + (150 * (1 - bodyScale)) + ' 0) scale(' + bodyScale + ' 1)'}>
        <path d="M115 376 L105 496 Q105 510 121 510 H142 L151 421 L162 510 H188 Q202 508 195 493 L185 376Z" fill="#42536f" stroke="#100d12" strokeWidth="8" strokeLinejoin="round"/>
        <path d="M149 391 L150 422" stroke="#1b2638" strokeWidth="4"/>
        <path d="M109 492 Q97 506 82 510 Q77 520 89 524 H146 Q153 517 144 508 L139 492Z M163 492 Q163 507 169 513 Q183 524 224 520 Q235 514 219 505 L190 491Z" fill="#f7f1ed" stroke="#100d12" strokeWidth="7" strokeLinejoin="round"/>
        <path d="M83 515 Q112 527 146 516 M169 514 Q196 528 225 516" fill="none" stroke="#8e8a92" strokeWidth="3"/>
        <path d="M109 251 Q88 258 78 288 L54 342 Q46 359 60 371 Q73 380 84 361 L117 306Z" fill="url(#cartoonSkin)" stroke="#100d12" strokeWidth="8" strokeLinejoin="round"/>
        <path d="M190 251 Q212 258 222 288 L246 341 Q254 359 240 371 Q227 380 216 361 L183 306Z" fill="url(#cartoonSkin)" stroke="#100d12" strokeWidth="8" strokeLinejoin="round"/>
        <path d="M111 218 Q150 241 189 218 L189 257 Q150 278 111 257Z" fill="url(#cartoonSkin)" stroke="#100d12" strokeWidth="7" strokeLinejoin="round"/>
        <path d={bodyPath} fill="url(#cartoonOutfit)" stroke="#100d12" strokeWidth="9" strokeLinejoin="round"/>
        <path d="M125 244 Q150 268 175 244" fill="none" stroke="#f8e7f0" strokeWidth="7" strokeLinecap="round"/>
        <path d="M150 275 L150 378" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="3"/>
        <path d="M115 327 Q150 339 185 327" fill="none" stroke="rgba(255,255,255,.23)" strokeWidth="4"/>
        <circle cx="150" cy="361" r="4" fill="#f2d9b4"/>
      </g>
      {character.hair === 'Bun' && <g><circle cx="190" cy="43" r="29" fill="url(#cartoonHair)" stroke="#100d12" strokeWidth="8"/><path d="M174 35 Q193 20 208 43" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="5" strokeLinecap="round"/></g>}
      {(character.hair === 'Afro' || character.hair === 'Curly') && <g fill="url(#cartoonHair)" stroke="#100d12" strokeWidth="7">
        <circle cx="86" cy="91" r={character.hair === 'Afro' ? 29 : 22}/><circle cx="105" cy="52" r="22"/><circle cx="139" cy="31" r="24"/><circle cx="173" cy="40" r="24"/><circle cx="205" cy="75" r="25"/><circle cx="78" cy="137" r="22"/><circle cx="216" cy="137" r="22"/>
      </g>}
      <path d="M91 126 Q91 77 149 72 Q207 76 209 126 L201 188 Q193 225 151 238 Q109 226 100 188Z" fill="url(#cartoonSkin)" stroke="#100d12" strokeWidth="8" strokeLinejoin="round"/>
      <path d="M91 132 Q79 120 80 151 Q84 169 101 168 M208 132 Q222 120 221 151 Q217 169 201 168" fill="url(#cartoonSkin)" stroke="#100d12" strokeWidth="7"/>
      <path d={hairFront} fill="url(#cartoonHair)" stroke="#100d12" strokeWidth="9" strokeLinejoin="round"/>
      {(character.hair === 'Locs' || character.hair === 'Braids' || character.hair === 'Straight' || character.hair === 'Wavy') && <g fill="none" stroke="url(#cartoonHair)" strokeWidth={character.hair === 'Braids' ? 9 : 12} strokeLinecap="round" strokeLinejoin="round">
        <path d="M91 120 Q76 194 91 272 Q97 316 84 355"/><path d="M110 103 Q99 181 113 260 Q122 311 111 359"/><path d="M190 105 Q201 184 187 262 Q177 316 190 358"/><path d="M208 123 Q224 194 207 273 Q198 316 214 351"/>
      </g>}
      {character.hair === 'Braids' && <g stroke="#d9789a" strokeWidth="7" strokeLinecap="round"><path d="M85 321 L84 356 M114 326 L111 358 M188 325 L190 358 M211 317 L214 351"/></g>}
      {character.hair === 'Wavy' && <g fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="3"><path d="M91 176 Q108 205 92 238 Q77 267 92 295"/><path d="M207 177 Q190 205 206 238 Q221 267 206 295"/></g>}
      {character.hair === 'Straight' && <g fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="3"><path d="M102 170 L103 332 M198 170 L197 332"/></g>}
      {character.hair === 'Short' && <path d="M82 125 Q75 63 148 31 Q217 34 222 113 Q190 84 161 81 Q114 77 97 141Z" fill="url(#cartoonHair)" stroke="#100d12" strokeWidth="8"/>}
      {mood === 'sad'
        ? <path d="M105 131 Q122 120 140 135 M160 135 Q179 120 195 131" fill="none" stroke="#100d12" strokeWidth="7" strokeLinecap="round"/>
        : mood === 'overwhelmed'
          ? <path d="M105 122 Q122 111 140 126 M160 126 Q179 111 195 122" fill="none" stroke="#100d12" strokeWidth="7" strokeLinecap="round"/>
          : <path d="M104 127 Q121 114 142 129 M158 129 Q179 114 196 127" fill="none" stroke="#100d12" strokeWidth="7" strokeLinecap="round"/>}
      <g>
        <path d={eyeTop + ' Q122 175 99 146 M154 145 Q179 175 201 146'} fill="none" stroke="#100d12" strokeWidth="9" strokeLinecap="round"/>
        <path d={mood === 'tired' ? 'M101 147 Q122 137 145 150 Q122 163 101 147Z' : 'M98 146 Q122 115 146 145 Q123 177 98 146Z'} fill="#fff" stroke="#100d12" strokeWidth="6" strokeLinejoin="round"/>
        <path d={mood === 'tired' ? 'M154 150 Q177 137 201 147 Q177 163 154 150Z' : 'M154 145 Q178 115 202 146 Q178 177 154 145Z'} fill="#fff" stroke="#100d12" strokeWidth="6" strokeLinejoin="round"/>
        <ellipse cx="123" cy="145" rx="10" ry="14" fill="#3b241e"/><ellipse cx="178" cy="145" rx="10" ry="14" fill="#3b241e"/>
        <ellipse cx="124" cy="149" rx="5" ry="7" fill="#100d12"/><ellipse cx="179" cy="149" rx="5" ry="7" fill="#100d12"/>
        <circle cx="127" cy="139" r="3.8" fill="#fff"/><circle cx="182" cy="139" r="3.8" fill="#fff"/>
        <path d="M101 139 L92 132 M108 133 L101 125 M197 139 L206 132 M190 133 L197 125" stroke="#100d12" strokeWidth="4" strokeLinecap="round"/>
      </g>
      <path d="M150 151 Q141 172 152 175 Q160 177 164 170" fill="none" stroke="#713f34" strokeWidth="4" strokeLinecap="round"/>
      <ellipse cx="110" cy="184" rx="12" ry="6" fill="#f09a9d" opacity=".36"/><ellipse cx="190" cy="184" rx="12" ry="6" fill="#f09a9d" opacity=".36"/>
      {mood === 'happy' ? <g><path d="M119 192 Q150 220 181 192 Q178 232 150 233 Q122 231 119 192Z" fill="#351923" stroke="#100d12" strokeWidth="7"/><path d="M127 198 Q150 208 173 198 L167 211 L133 211Z" fill="#fff3ea"/><path d="M135 222 Q150 211 166 221 Q153 236 135 222Z" fill="#d96f87"/></g>
        : mood === 'sad' ? <path d="M125 211 Q150 190 175 211" fill="none" stroke="#713f49" strokeWidth="7" strokeLinecap="round"/>
        : mood === 'overwhelmed' ? <ellipse cx="150" cy="207" rx="10" ry="13" fill="#55232f" stroke="#100d12" strokeWidth="6"/>
        : <path d="M131 207 Q150 211 169 207" fill="none" stroke="#713f49" strokeWidth="6" strokeLinecap="round"/>}
      {mood === 'sad' && <path d="M198 155 Q210 174 197 181 Q185 172 198 155Z" fill="#83c8df" stroke="#fff" strokeWidth="2"/>}
      {character.accessory === 'Gold hoops' && <g fill="none" stroke="#e4bb66" strokeWidth="5"><circle cx="91" cy="175" r="10"/><circle cx="209" cy="175" r="10"/></g>}
      {character.accessory === 'Silver studs' && <g fill="#eef4f8" stroke="#9da7b4" strokeWidth="2"><circle cx="91" cy="175" r="5"/><circle cx="209" cy="175" r="5"/></g>}
      {character.accessory === 'Glasses' && <g fill="rgba(255,255,255,.13)" stroke="#151019" strokeWidth="4"><path d="M95 132 H145 V163 Q119 170 98 160Z"/><path d="M155 132 H205 V160 Q180 170 155 163Z"/><path d="M145 143 H155"/></g>}
      {character.accessory === 'Necklace' && <path d="M122 246 Q150 272 178 246" fill="none" stroke="#e4bb66" strokeWidth="4"/>}
      {character.accessory === 'Watch' && <rect x="215" y="353" width="13" height="23" rx="4" fill="#d4b46d" stroke="#100d12" strokeWidth="2"/>}
    </svg>
  </div>;
}
function PetArtwork({ pet, small = false }: { pet: PetProfile; small?: boolean }) {
  const bodyStyle = pet.body ?? 'Standard';
  const coatStyle = pet.coat ?? 'Short';
  const accessory = pet.accessory ?? 'None';
  const eye = pet.eyeColor ?? '#302735';
  const shape = bodyStyle === 'Slim' ? 'translate(4 1) scale(.9 1.02)' : bodyStyle === 'Round' ? 'translate(-2 -2) scale(1.08 1.04)' : bodyStyle === 'Fluffy' ? 'translate(-1 -3) scale(1.08 1.08)' : undefined;
  return <div className={'pet-art ' + (small ? 'pet-art-small ' : '') + 'pet-body-' + bodyStyle.toLowerCase() + ' pet-coat-' + coatStyle.toLowerCase()} aria-label={pet.name + ', a ' + (pet.breed || pet.type) + ', ' + pet.mood.toLowerCase()}>
    <svg viewBox="0 0 110 88" role="img" aria-hidden="true">
      <g transform={shape}>
        {pet.type === 'Dog' && <g>
          <path className="pet-tail" d="M18 49 Q4 41 9 29" fill="none" stroke={pet.fur} strokeWidth="9" strokeLinecap="round"/>
          <ellipse cx="45" cy="53" rx="29" ry="18" fill={pet.fur}/><ellipse cx="61" cy="54" rx="13" ry="16" fill={pet.fur}/>
          <path d="M27 61 L26 76 M48 64 L48 77 M66 61 L68 76" stroke={pet.fur} strokeWidth="9" strokeLinecap="round"/>
          <circle cx="75" cy="34" r="19" fill={pet.fur}/><ellipse cx="61" cy="30" rx="7" ry="14" transform="rotate(-24 61 30)" fill={pet.fur}/><ellipse cx="89" cy="30" rx="7" ry="14" transform="rotate(25 89 30)" fill={pet.fur}/>
          <ellipse cx="82" cy="43" rx="12" ry="8" fill="#f6e8d9"/><circle cx="70" cy="34" r="2.4" fill={eye}/><circle cx="83" cy="34" r="2.4" fill={eye}/><ellipse cx="78" cy="41" rx="3.5" ry="2.5" fill="#4a3438"/>
        </g>}
        {pet.type === 'Cat' && <g>
          <path className="pet-tail" d="M20 56 Q4 52 14 36 Q23 27 27 41" fill="none" stroke={pet.fur} strokeWidth="8" strokeLinecap="round"/><ellipse cx="48" cy="56" rx="28" ry="17" fill={pet.fur}/>
          <path d="M29 62 L28 77 M50 64 L50 77 M66 61 L68 77" stroke={pet.fur} strokeWidth="8" strokeLinecap="round"/>
          <path d="M56 34 L58 9 L75 25 Q86 19 99 12 L97 39 Q94 56 77 58 Q58 55 56 34Z" fill={pet.fur}/>
          <path d="M64 25 L63 16 L72 26 M85 25 L95 17 L92 29" fill="#f0b6bd"/><circle cx="70" cy="36" r="2.6" fill={eye}/><circle cx="86" cy="36" r="2.6" fill={eye}/><path d="M75 43 Q78 46 81 43" fill="none" stroke="#64434a" strokeWidth="2" strokeLinecap="round"/>
        </g>}
        {pet.type === 'Rabbit' && <g>
          <ellipse cx="46" cy="58" rx="26" ry="18" fill={pet.fur}/><path d="M30 61 L28 77 M52 66 L54 78" stroke={pet.fur} strokeWidth="9" strokeLinecap="round"/>
          <ellipse cx="75" cy="38" rx="18" ry="17" fill={pet.fur}/><ellipse cx="67" cy="12" rx="7" ry="20" transform="rotate(-10 67 12)" fill={pet.fur}/><ellipse cx="84" cy="12" rx="7" ry="20" transform="rotate(12 84 12)" fill={pet.fur}/>
          <ellipse cx="67" cy="12" rx="3" ry="13" transform="rotate(-10 67 12)" fill="#efb5bd"/><ellipse cx="84" cy="12" rx="3" ry="13" transform="rotate(12 84 12)" fill="#efb5bd"/>
          <circle cx="69" cy="37" r="2.4" fill={eye}/><circle cx="82" cy="37" r="2.4" fill={eye}/><ellipse cx="75" cy="45" rx="3" ry="2" fill="#b77c88"/><circle cx="22" cy="61" r="8" fill="#fff3ee"/>
        </g>}
        {pet.type === 'Hamster' && <g><ellipse cx="48" cy="55" rx="30" ry="23" fill={pet.fur}/><circle cx="80" cy="42" r="20" fill={pet.fur}/><circle cx="68" cy="26" r="7" fill={pet.fur}/><circle cx="91" cy="26" r="7" fill={pet.fur}/><circle cx="68" cy="26" r="3.5" fill="#efb4ba"/><circle cx="91" cy="26" r="3.5" fill="#efb4ba"/><ellipse cx="84" cy="50" rx="11" ry="8" fill="#fae7dc"/><circle cx="73" cy="40" r="2.5" fill={eye}/><circle cx="87" cy="40" r="2.5" fill={eye}/><circle cx="81" cy="48" r="3" fill="#9d6d70"/><path d="M28 68 L25 77 M54 72 L55 79" stroke={pet.fur} strokeWidth="7" strokeLinecap="round"/></g>}
        {pet.type === 'Guinea pig' && <g><ellipse cx="50" cy="56" rx="38" ry="22" fill={pet.fur}/><circle cx="82" cy="43" r="18" fill={pet.fur}/><circle cx="70" cy="28" r="7" fill={pet.fur}/><circle cx="70" cy="28" r="3" fill="#efb4ba"/><ellipse cx="88" cy="51" rx="10" ry="7" fill="#f8e6de"/><circle cx="76" cy="41" r="2.4" fill={eye}/><circle cx="88" cy="42" r="2.4" fill={eye}/><path d="M26 70 L24 78 M62 71 L64 78" stroke={pet.fur} strokeWidth="7" strokeLinecap="round"/></g>}
        {pet.type === 'Bird' && <g><path d="M9 77 H102" stroke="#9b724d" strokeWidth="5" strokeLinecap="round"/><ellipse cx="51" cy="49" rx="24" ry="27" fill={pet.fur}/><circle cx="72" cy="27" r="17" fill={pet.fur}/><path d="M85 28 L104 34 L85 40Z" fill="#e7a64f"/><path d="M37 45 Q20 34 25 61 Q42 68 54 56Z" fill="#fff" opacity=".28"/><circle cx="77" cy="25" r="2.8" fill={eye}/><path d="M49 72 L47 78 M57 72 L60 78" stroke="#c28a50" strokeWidth="2.5"/></g>}
        {pet.type === 'Turtle' && <g><ellipse cx="49" cy="56" rx="31" ry="22" fill="#6f9665" stroke="#456f50" strokeWidth="4"/><path d="M29 53 Q49 28 70 53 Q50 76 29 53Z" fill="#9ab67a" stroke="#456f50" strokeWidth="2"/><circle cx="87" cy="47" r="15" fill={pet.fur}/><circle cx="92" cy="43" r="2.5" fill={eye}/><path d="M20 49 L11 39 M26 72 L17 80 M68 72 L78 80" stroke="#6f9665" strokeWidth="9" strokeLinecap="round"/><path d="M86 55 Q91 59 96 55" stroke="#466348" strokeWidth="2" fill="none"/></g>}
        {pet.type === 'Fish' && <g><path d="M20 45 L4 30 V60Z" fill={pet.fur}/><ellipse cx="55" cy="45" rx="34" ry="23" fill={pet.fur}/><path d="M54 24 Q69 8 83 27 M54 66 Q70 82 83 63" fill={pet.fur}/><circle cx="77" cy="39" r="3" fill={eye}/><path d="M77 51 Q83 54 88 50" fill="none" stroke="#7e5360" strokeWidth="2"/><circle cx="31" cy="37" r="3" fill="#fff" opacity=".5"/></g>}
      </g>
      {bodyStyle === 'Fluffy' && <g fill={pet.fur} opacity=".9"><circle cx="30" cy="43" r="7"/><circle cx="39" cy="34" r="7"/><circle cx="50" cy="35" r="7"/><circle cx="90" cy="19" r="6"/></g>}
      {pet.pattern === 'Spots' && <g fill="#6e5149" opacity=".55"><circle cx="35" cy="50" r="4"/><circle cx="48" cy="58" r="3"/><circle cx="58" cy="46" r="3.5"/></g>}
      {pet.pattern === 'Patches' && <path d="M30 49 Q39 38 49 49 Q56 59 45 66 Q31 65 30 49Z" fill="#fff0df" opacity=".75"/>}
      {pet.pattern === 'Stripes' && <g stroke="#fff0d9" strokeWidth="4" strokeLinecap="round" opacity=".68"><path d="M30 42 L35 55 M46 38 L51 54 M62 41 L67 54"/></g>}
      {coatStyle === 'Long' && <g stroke={pet.fur} strokeWidth="3" strokeLinecap="round"><path d="M28 55 L22 70 M42 63 L40 77 M58 61 L61 76"/></g>}
      {accessory === 'Collar' && <path d="M51 54 Q71 65 91 53" fill="none" stroke="#dcaf62" strokeWidth="4" strokeLinecap="round"/>}
      {accessory === 'Bow' && <g fill="#d97991"><path d="M75 22 Q60 9 63 24 Q68 29 75 25 Q82 31 88 24 Q90 10 75 22Z"/><circle cx="75" cy="24" r="3" fill="#f6d8a0"/></g>}
      {accessory === 'Bandana' && <path d="M58 50 Q74 57 91 49 L80 69Z" fill="#cf7784" stroke="#fff" strokeWidth="1.5"/>}
      {accessory === 'Cozy sweater' && <path d="M22 52 Q44 43 65 51 L61 72 Q41 78 24 67Z" fill="#8d79a8" opacity=".9" stroke="#fff" strokeWidth="1.5"/>}
      {accessory === 'Star charm' && <g fill="#e7c16e"><path d="M78 8 L81 16 L90 17 L83 23 L85 32 L78 27 L71 32 L73 23 L66 17 L75 16Z"/></g>}
      {accessory === 'Mini crown' && <path d="M62 18 L65 6 L74 15 L83 5 L87 18Z" fill="#e5c06a" stroke="#fff" strokeWidth="1.5"/>}
      {accessory === 'Flower clip' && <g fill="#e9a5bb"><circle cx="82" cy="16" r="5"/><circle cx="74" cy="16" r="5"/><circle cx="78" cy="9" r="5"/><circle cx="78" cy="23" r="5"/></g>}
      <ellipse cx="77" cy="81" rx="23" ry="3.5" fill="rgba(67,52,76,.12)"/>
    </svg>
  </div>;
}

type CakeColours = { body: string; icing: string; base: string; candle: string; kind: string; topping: string; message: string };

function AchievementCake({ candles }: { candles: number }) {
  const count = Math.max(0, Math.min(12, candles));
  const [colours, setColours] = useState<CakeColours>(() => {
    try {
      const saved = localStorage.getItem('life-central-cake-style-v1');
      return saved ? { body: '#bd9ac7', icing: '#f1dce8', base: '#896e9e', candle: '#b69ac7', kind: 'Classic vanilla', topping: 'Sprinkles', message: 'You did it!', ...JSON.parse(saved) } : { body: '#bd9ac7', icing: '#f1dce8', base: '#896e9e', candle: '#b69ac7', kind: 'Classic vanilla', topping: 'Sprinkles', message: 'You did it!' };
    } catch {
      return { body: '#bd9ac7', icing: '#f1dce8', base: '#896e9e', candle: '#b69ac7', kind: 'Classic vanilla', topping: 'Sprinkles', message: 'You did it!' };
    }
  });
  useEffect(() => {
    try { localStorage.setItem('life-central-cake-style-v1', JSON.stringify(colours)); } catch { /* Keep the current cake even when storage is unavailable. */ }
  }, [colours]);
  const updateColour = (key: keyof CakeColours, value: string) => setColours((current: CakeColours) => ({ ...current, [key]: value }));
  return <div className="achievement-cake-wrap">
    <div className="achievement-cake-copy"><span className="eyebrow">A LITTLE CELEBRATION</span><h2>Every win deserves a candle.</h2><p>Each achievement you unlock lights another candle. Choose the colours and make your celebration cake your own.</p><strong>{candles} {candles === 1 ? 'candle' : 'candles'} lit</strong>
      <div className="cake-customizer" aria-label="Customize your achievement cake">
        <label>Cake style <select value={colours.kind} onChange={event=>{const kind=event.target.value;const presets:Record<string,{body:string;icing:string}>={'Classic vanilla':{body:'#bd9ac7',icing:'#f1dce8'},'Red velvet':{body:'#8d303c',icing:'#fff1e8'},'Cheesecake':{body:'#e6c99b',icing:'#fff0d1'},'Chocolate':{body:'#684538',icing:'#d5a16d'},'Strawberry shortcake':{body:'#e8a4b7',icing:'#fff0f4'}};setColours(current=>({...current,kind,...presets[kind]}));}}><option>Classic vanilla</option><option>Red velvet</option><option>Cheesecake</option><option>Chocolate</option><option>Strawberry shortcake</option></select></label>
        <label>Topping <select value={colours.topping} onChange={event=>setColours(current=>({...current,topping:event.target.value}))}><option>Sprinkles</option><option>Fresh berries</option><option>Chocolate curls</option><option>Glazed fruit</option><option>No topping</option></select></label>
        <label>Cake message <input maxLength={24} value={colours.message} onChange={event=>setColours(current=>({...current,message:event.target.value}))} placeholder="Write on your cake"/></label>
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
      {colours.topping === 'Fresh berries' && <g>{[190,230,270,310,350].map((x,index)=><g key={x}><circle cx={x} cy={134+(index%2)*3} r="9" fill={index%2?'#7f3448':'#b83b53'}/><circle cx={x-3} cy="131" r="2.5" fill="#f6b1ba"/><path d={'M'+(x-2)+' 125 q5 -10 11 -4'} stroke="#719366" strokeWidth="3" fill="none"/></g>)}</g>}
      {colours.topping === 'Chocolate curls' && <g fill="none" stroke="#54342c" strokeWidth="4" strokeLinecap="round"><path d="M190 131 q-8 -10 4 -12 q9 1 2 10 M235 132 q-8 -10 4 -12 q9 1 2 10 M280 130 q-8 -10 4 -12 q9 1 2 10 M325 132 q-8 -10 4 -12 q9 1 2 10"/></g>}
      {colours.topping === 'Glazed fruit' && <g fill="#de9e57"><ellipse cx="210" cy="135" rx="11" ry="7"/><ellipse cx="260" cy="131" rx="11" ry="7"/><ellipse cx="310" cy="135" rx="11" ry="7"/></g>}
      {colours.topping === 'Sprinkles' && <g strokeWidth="3" strokeLinecap="round"><path d="M188 136 l7 -4 M223 130 l7 4 M257 139 l7 -5 M293 129 l7 5 M327 137 l7 -4" stroke="#d57d93"/><path d="M205 143 l6 -4 M243 143 l7 4 M281 142 l7 -4 M314 143 l6 4" stroke="#88a98a"/></g>}
      {colours.message && <text x="270" y="157" textAnchor="middle" fontSize="13" fontWeight="700" fill="#8b6675">{colours.message}</text>}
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
  const [cityResident, setCityResident] = useState<string | null>(null);
  const [cityConversation, setCityConversation] = useState('');
  const [cityChatInput, setCityChatInput] = useState('');
  const [cityMeetup, setCityMeetup] = useState<{ personId: string; locationId: string } | null>(null);
  const [cityTransitMessage, setCityTransitMessage] = useState('');
  const [campusFriend, setCampusFriend] = useState<string | null>(null);
  const [campusTopic, setCampusTopic] = useState<'checkin' | 'study'>('checkin');
  const [campusChatInput, setCampusChatInput] = useState('');
  const [campusCustomReply, setCampusCustomReply] = useState('');
  const [campusMeetup, setCampusMeetup] = useState<{ friendId: string; locationId: string } | null>(null);
  const [apartmentOpen, setApartmentOpen] = useState(false);
  const [cityNight, setCityNight] = useState(false);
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
  useEffect(() => {
    if (page === 'character' && JSON.stringify(characterDraft) !== JSON.stringify(data.character)) {
      setData(current => ({ ...current, character: characterDraft }));
    }
  }, [characterDraft, page]);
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
  const completedAcademicTasks = data.tasks.filter(task => task.category === 'Academic' && task.done).length;
  const selectedCityPerson = CITY_RESIDENTS.find(person => person.id === cityResident);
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
  const completeTask = (id: string) => {
    const task = data.tasks.find(item => item.id === id);
    if (!task) return;
    const isCompleting = !task.done;
    setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t) }));
    if (isCompleting) {
      const reward = QUEST_COSMETIC_REWARDS[completed];
      notify(reward ? `Quest complete! You unlocked ${reward}.` : 'Quest complete! You earned 25 XP and 8 coins.');
    }
  };
  const deleteTask = (id: string) => setData(d => ({ ...d, tasks: d.tasks.filter(t => t.id !== id) }));
  const addQuickTask = (title: string, category: Category = 'Personal', date = today) => setData(d => ({ ...d, tasks: [...d.tasks, { id: uid(), title, category, date, done: false, type: 'task', priority: 'Medium' }] }));
  const saveCharacter = () => { const next = { ...data, character: characterDraft }; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* browser storage may be unavailable */ } setData(next); notify('Your character and outfit have been saved.'); };
  const savePet = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* browser storage may be unavailable */ } notify(`${data.pet.name} has been saved to your city.`); };
  const openCityPerson = (personId: string) => { const person = CITY_RESIDENTS.find(item => item.id === personId); setCityResident(personId); setCityConversation(person?.line ?? 'Hello! It is nice to see you.'); setCityChatInput(''); };
  const answerCityPerson = (prompt: string) => {
    const person = CITY_RESIDENTS.find(item => item.id === cityResident);
    if (!person) return;
    const lower = prompt.toLowerCase();
    let reply = 'That is a good question! I like that you asked. Tell me a little more about what you have in mind.';
    if (lower.includes('how are') || lower.includes('feeling')) reply = person.id === 'simone' ? 'I am doing well, thank you. More importantly, how are you feeling today? Please do not ignore it if something feels wrong.' : 'I am doing well, thank you for asking! It has been a full day, but I am glad we got to catch up. How are you?';
    else if (lower.includes('work') || lower.includes('job') || lower.includes('do')) reply = `I work as ${person.role.toLowerCase()}. You can visit me at ${locations.find(place => place.id === person.workplace)?.name ?? 'my workplace'}. Come by any time!`;
    else if (lower.includes('school') || lower.includes('study') || lower.includes('class')) reply = 'School can get busy, but taking it one assignment at a time helps. Have you had a chance to rest between your classes?';
    else if (lower.includes('tea') || lower.includes('coffee')) reply = 'I would love that! Meet me at the city café. It will be nice to sit down and talk properly.';
    else if (lower.includes('park') || lower.includes('walk')) reply = 'A little fresh air sounds lovely. Let us meet by the fountain at the park.';
    else if (lower.includes('pet') || lower.includes('dog') || lower.includes('cat')) reply = person.id === 'nazara' ? `I would be happy to see ${data.pet.name}. Bring your little companion by the clinic for a friendly check-in.` : `${data.pet.name} sounds like a lovely companion. I hope we get to meet them around town!`;
    else if (lower.includes('city') || lower.includes('place') || lower.includes('visit')) reply = 'There is plenty to do here! You can visit our workplaces, stop at the bakery, meet friends for tea or catch the bus to campus.';
    setCityConversation(reply);
  };
  const visitCityPerson = () => { if (!selectedCityPerson) return; setCityMeetup({ personId: selectedCityPerson.id, locationId: selectedCityPerson.workplace }); setSelectedLocation(selectedCityPerson.workplace); setOpenLocation(true); setCityTransitMessage('You walked over to ' + selectedCityPerson.name + '’s workplace.'); };
  const planCityMeetup = (placeId: string) => { if (!selectedCityPerson) return; setCityMeetup({ personId: selectedCityPerson.id, locationId: placeId }); setSelectedLocation(placeId); setOpenLocation(true); setCityTransitMessage(`${selectedCityPerson.name} agreed to meet you at ${locations.find(place => place.id === placeId)?.name ?? 'your destination'}.`); };
  const rideCityBus = (placeId: string) => { const place = locations.find(item => item.id === placeId); setSelectedLocation(placeId); setOpenLocation(true); setCityMeetup(null); setCityTransitMessage(`You boarded Devon’s city bus to ${place?.name ?? 'your destination'}.`); };
  const addGoal = (title: string, area: string) => { if (data.goals.some(g => g.title === title)) return; setData(d => ({ ...d, goals: [...d.goals, { id: uid(), title, area }] })); notify('Suggested goal saved. You can edit it any time.'); };
  const exportData = () => { const blob = new Blob([JSON.stringify({ ...data, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'home-central-backup.json'; a.click(); URL.revokeObjectURL(url); notify('Your backup has been downloaded.'); };
  const importData = (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { try { const parsed = JSON.parse(String(reader.result)) as AppData; setData({ ...initialData, ...parsed, books: normalizeBooks(parsed.books), readingPreferences: { ...initialData.readingPreferences, ...parsed.readingPreferences }, readingSessions: Array.isArray(parsed.readingSessions) ? parsed.readingSessions : [], readingTimer: { ...initialData.readingTimer, ...parsed.readingTimer }, habitHistory: Object.fromEntries(Object.entries(parsed.habitHistory ?? {}).map(([id, dates]) => [id, Array.isArray(dates) ? dates : []])), lifeWheel: { ...DEFAULT_LIFE_WHEEL, ...parsed.lifeWheel }, modules: Array.isArray(parsed.modules) ? parsed.modules : [], bible: { ...initialData.bible, ...parsed.bible, bookmarks: Array.isArray(parsed.bible?.bookmarks) ? parsed.bible.bookmarks : [], planCompleted: Array.isArray(parsed.bible?.planCompleted) ? parsed.bible.planCompleted : [], prayers: Array.isArray(parsed.bible?.prayers) ? parsed.bible.prayers : [], reflections: Array.isArray(parsed.bible?.reflections) ? parsed.bible.reflections : [] }, apartment: normalizeApartment(parsed.apartment), character: { ...initialData.character, ...parsed.character }, pet: { ...initialData.pet, ...parsed.pet } }); notify('Backup restored successfully.'); } catch { notify('That file could not be read as a Home Central backup.'); } }; reader.readAsText(file); event.target.value = ''; };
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

  const startCampusMeetup = (locationId: string) => {
    if (!campusFriend) return;
    setCampusMeetup({ friendId: campusFriend, locationId });
    setSelectedLocation(locationId);
    setCampusFriend(null);
    setOpenLocation(true);
  };
  const renderCampusCommons = () => {
    const friend = CAMPUS_CLASSMATES.find(item => item.id === campusFriend);
    const dialogue = campusCustomReply || (!friend ? '' : campusTopic === 'study'
      ? (friend.id === 'talia' ? 'Of course! Let’s compare our notes and work through the next assignment together. We can make a proper study plan.' : friend.id === 'jayden' ? 'I’m in! We can review the lecture notes, quiz each other and grab a snack afterwards.' : 'I would love that. Let’s choose a topic and help each other get ready for class.')
      : (friend.id === 'talia' ? 'School is going well! I have been keeping up with my readings. How are you finding your classes this semester?' : friend.id === 'jayden' ? 'It has been busy, but I’m managing. How are your assignments coming along?' : 'I’m enjoying the semester so far. I’m trying to balance classes, friends and a little time to relax. How are you?'));
    return <section className="campus-commons panel">
      <div className="campus-commons-heading"><div><span className="eyebrow">CAMPUS COMMONS</span><h2>People you can get to know</h2><p>Meet your classmates, have a little chat, study together or make plans after class.</p></div><span className="campus-commons-mark">☕</span></div>
      <>
        <div className="campus-friend-list">{CAMPUS_CLASSMATES.map(item => <button type="button" key={item.id} className={'campus-friend-card ' + (campusFriend === item.id ? 'selected' : '')} onClick={() => { setCampusFriend(item.id); setCampusTopic('checkin'); setCampusCustomReply(''); setCampusChatInput(''); }}><span className="campus-friend-avatar">{item.icon}</span><span className="campus-friend-copy"><strong>{item.name}</strong><small>{item.role}</small><em>Tap to say hello ↗</em></span></button>)}</div>
        {friend && <div className="campus-chat-panel"><div className="campus-chat-person"><span>{friend.icon}</span><div><strong>{friend.name}</strong><small>{friend.role} · online on campus</small></div></div><div className="campus-chat-bubble"><strong>{friend.name}</strong><p>{dialogue}</p></div><div className="campus-chat-actions"><button type="button" className="button button-soft" onClick={() => { setCampusTopic('checkin'); setCampusCustomReply(''); }}>How’s school?</button><button type="button" className="button button-soft" onClick={() => { setCampusTopic('study'); setCampusCustomReply(''); }}>Study together</button><button type="button" className="button button-plum" onClick={() => startCampusMeetup('cafe')}>Let’s get tea ☕</button><button type="button" className="button button-soft" onClick={() => startCampusMeetup('park')}>Go to the park 🌳</button></div><form className="campus-chat-form" onSubmit={event => { event.preventDefault(); if (!campusChatInput.trim() || !friend) return; const q=campusChatInput.toLowerCase(); setCampusCustomReply(q.includes('weekend') ? 'I am hoping to relax a little and maybe meet up with friends. We should plan something!' : q.includes('tea') || q.includes('coffee') ? 'That sounds lovely! Let us meet at the café after class.' : q.includes('assignment') || q.includes('study') ? 'Let’s work through it together. We can compare notes and make a plan.' : 'I am glad you asked! It has been a busy semester, but I am doing well. What has been happening with you?'); setCampusChatInput(''); }}><input aria-label={'Message ' + friend.name} value={campusChatInput} onChange={event=>setCampusChatInput(event.target.value)} placeholder={'Say something to ' + friend.name + '…'}/><button type="submit" className="button button-plum" disabled={!campusChatInput.trim()}>Send</button></form></div>}
      </>
    </section>;
  };

  const continueToLocation = () => {
    setOpenLocation(false);
    if (currentLocation.id === 'home') navigate('today');
    else if (currentLocation.id === 'campus') navigate('school');
    else if (currentLocation.id === 'library') navigate('library');
    else if (currentLocation.id === 'quest') navigate('goals');
    else if (currentLocation.id === 'wellness' || currentLocation.id === 'park' || currentLocation.id === 'hospital') navigate('habits');
    else if (currentLocation.id === 'spiritual') navigate('bible');
    else if (currentLocation.id === 'shopping') navigate('character');
    else if (currentLocation.id === 'career') navigate('school');
    else if (currentLocation.id === 'cafe') navigate('library');
    else if (currentLocation.id === 'travel') navigate('calendar');
    else if (currentLocation.id === 'bakery' || currentLocation.id === 'florist' || currentLocation.id === 'mechanic' || currentLocation.id === 'vet' || currentLocation.id === 'police') { setOpenLocation(false); notify(`You are visiting ${currentLocation.name}. Find the staff member in the city community list to chat.`); }
    else navigate('goals');
  };


  const renderCity = () => <>
    <section className="page-intro city-page-intro">
      <div><span className="eyebrow">YOUR WORLD, YOUR PACE</span><h1>Welcome to your city.</h1><p>Choose a street, visit a landmark and meet the people who make this little world feel lived in.</p></div>
      <div className="city-intro-side">
        <div className="city-world-orbit" role="img" aria-label="A softly revolving globe beside the city welcome">
          <div className="orbit-ring orbit-ring-back"/><div className="orbit-planet"><i className="planet-continent continent-one"/><i className="planet-continent continent-two"/><i className="planet-continent continent-three"/><span className="planet-latitude"/><span className="planet-longitude"/><i className="planet-shine"/></div><div className="orbit-ring orbit-ring-front"/><span className="orbit-spark orbit-spark-one">✦</span><span className="orbit-spark orbit-spark-two">✧</span>
        </div>
        <Pill tone="active">{locations.length} places to explore</Pill>
      </div>
    </section>
    <section className={'city-banner ' + (cityNight ? 'city-night' : '')}>
      <div className="city-sky"><div className="city-night-sky" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <i key={index} className={'night-star star-' + index}/>)}<span className="shooting-star shooting-one"/><span className="shooting-star shooting-two"/><span className="shooting-star shooting-three"/></div><div className="city-sun"/><div className="sky-cloud cloud-a"/><div className="sky-cloud cloud-b"/><div className="sky-cloud cloud-c"/><div className="city-skyline"><span/><span/><span/><span/><span/><span/><span/></div><div className="city-lamp city-lamp-one"><i/></div><div className="city-lamp city-lamp-two"><i/></div><div className="city-traffic-lane"><span className="city-car car-one"/><span className="city-car car-two"/><span className="city-bus-vehicle">BUS</span></div><div className="city-walker" aria-label="Your character walking through the city with your pet"><Avatar character={data.character} large/><PetArtwork pet={data.pet} small/></div><div className="city-road"/></div>
      <div className="city-banner-copy"><span className="eyebrow">HOME CENTRAL · A LIVING NEIGHBOURHOOD</span><h2>{cityNight ? 'Your city, after dark.' : 'Your city, in daylight.'}</h2><p>{cityNight ? 'The neighbourhood glows beneath a sky full of stars.' : 'Cars on the road, friendly faces and places to visit.'}</p><button type="button" className="city-time-toggle" aria-pressed={cityNight} onClick={() => setCityNight(value => !value)}>{cityNight ? '☀️ Switch to daytime' : '🌙 Explore at night'}</button></div>
    </section>
    <section className="city-life-tools">
      <div className="city-wellbeing-card panel"><div><span className="eyebrow">A QUICK CHECK-IN</span><h2>How are you feeling today?</h2><p>Choose the closest match. Your check-in is saved to this device.</p></div><div className="wellbeing-feelings">{['Great','Okay','Tired','Unwell','Sick'].map(feeling => <button type="button" key={feeling} className={data.wellbeing.feeling === feeling && data.wellbeing.date === today ? 'active' : ''} onClick={() => { setData(current => ({ ...current, wellbeing: { ...current.wellbeing, date: today, feeling } })); if (feeling === 'Sick' || feeling === 'Unwell') { setSelectedLocation('hospital'); setOpenLocation(true); setCityTransitMessage('You checked in as ' + feeling.toLowerCase() + '. The community hospital is ready for your visit.'); } }}><span>{({Great:'😊',Okay:'🙂',Tired:'😴',Unwell:'🤒',Sick:'🤧'} as Record<string,string>)[feeling]}</span><small>{feeling}</small></button>)}</div><label className="city-health-note">Anything you want to note?<input value={data.wellbeing.note} onChange={event => setData(current => ({ ...current, wellbeing: { ...current.wellbeing, date: today, note: event.target.value } }))} placeholder="A little note about how you feel..."/></label></div>
      <div className="city-transit-card panel"><div><span className="eyebrow">GETTING AROUND</span><h2>Catch the city bus</h2><p>Devon is on the route. Choose where you are heading.</p></div><div className="city-transit-actions"><button type="button" className="button button-plum" onClick={() => rideCityBus('campus')}>🚌 Ride to campus</button><button type="button" className="button button-soft" onClick={() => rideCityBus('library')}>Ride to library</button><button type="button" className="button button-soft" onClick={() => rideCityBus('park')}>Ride to the park</button></div></div>
    </section>
    <section className="city-map-section panel">
      <div className="city-map-heading"><div><span className="eyebrow">THE NEIGHBOURHOOD MAP</span><h2>Explore the city</h2><p>Tap a building or green space to visit. This is your city view.</p></div><span className="city-map-key"><i/> Open location</span></div>
      <div className={'city-map-canvas ' + (cityNight ? 'city-map-night' : '')}>
        <div className="city-map-road city-map-road-horizontal city-map-road-one"/><div className="city-map-road city-map-road-horizontal city-map-road-two"/><div className="city-map-road city-map-road-vertical city-map-road-three"/><div className="city-map-road city-map-road-vertical city-map-road-four"/><div className="city-map-road city-map-road-vertical city-map-road-five"/>
        <div className="city-map-parkland"><span className="park-tree tree-a"/><span className="park-tree tree-b"/><span className="park-tree tree-c"/><span className="park-tree tree-d"/><span className="park-fountain">⛲</span></div><div className="city-map-water"/><div className="city-map-life-details" aria-hidden="true"><span className="map-pedestrian pedestrian-a">🚶🏽‍♀️</span><span className="map-pedestrian pedestrian-b">🚶🏾</span><span className="map-pedestrian pedestrian-c">🚶🏻‍♀️</span><span className="map-city-animal">🐕</span><span className="map-city-bus">🚌</span><span className="map-city-tree tree-e"/><span className="map-city-tree tree-f"/><span className="map-city-tree tree-g"/></div><div className="city-map-traffic"><span className="city-map-car city-map-car-one"/><span className="city-map-car city-map-car-two"/><span className="city-map-car city-map-car-three"/></div>
        <div className="city-map-crosswalk crosswalk-a"/><div className="city-map-crosswalk crosswalk-b"/>
        <div className="city-map-street-lamp map-lamp-a"><i/></div><div className="city-map-street-lamp map-lamp-b"><i/></div><div className="city-map-street-lamp map-lamp-c"><i/></div><div className="city-map-street-lamp map-lamp-d"><i/></div><div className="city-map-street-lamp map-lamp-e"><i/></div>
        {locations.map(loc => <button type="button" key={loc.id} className={'city-map-spot map-' + loc.id} onClick={() => { setSelectedLocation(loc.id); setOpenLocation(true); setCityResident(null); }} aria-label={'Visit ' + loc.name}>
          <span className="city-map-building"><CityLandmark id={loc.id}/></span><strong>{loc.name}</strong><small>Explore ↗</small>
        </button>)}
        <button type="button" className="city-map-pet" onClick={() => navigate('character')} aria-label={'Visit ' + data.pet.name + ' the ' + data.pet.type}><PetArtwork pet={data.pet} small/><small>{data.pet.name}</small></button>
        <div className="city-map-player"><Avatar character={data.character}/><PetArtwork pet={data.pet} small/></div>
      </div>
      <div className="city-neighbours">
        <div className="city-neighbours-heading"><div><span className="eyebrow">PEOPLE AROUND THE CITY</span><h3>Meet your neighbours</h3></div><span>Little conversations make a city feel alive.</span></div>
        <div className="city-resident-list">{CITY_RESIDENTS.map(resident => <button type="button" key={resident.id} className={cityResident === resident.id ? 'active' : ''} onClick={() => openCityPerson(resident.id)}><span>{resident.icon}</span><strong>{resident.name}</strong><small>{resident.role}</small></button>)}</div>
        {selectedCityPerson && <div className="city-resident-dialogue city-resident-chat"><span className="city-dialogue-avatar">{selectedCityPerson.icon}</span><div className="city-dialogue-main"><strong>{selectedCityPerson.name} · {selectedCityPerson.role}</strong><p>{cityConversation || selectedCityPerson.line}</p><div className="city-chat-quick-actions"><button type="button" onClick={() => answerCityPerson('How are you feeling today?')}>How are you?</button><button type="button" onClick={() => answerCityPerson('What do you do for work?')}>Tell me about your work</button><button type="button" onClick={() => planCityMeetup('cafe')}>Have tea ☕</button><button type="button" onClick={() => planCityMeetup('park')}>Visit the park 🌳</button><button type="button" onClick={visitCityPerson}>Visit workplace ↗</button></div><form className="city-chat-form" onSubmit={event => { event.preventDefault(); if (!cityChatInput.trim()) return; answerCityPerson(cityChatInput); setCityChatInput(''); }}><input aria-label={'Message ' + selectedCityPerson.name} value={cityChatInput} onChange={event => setCityChatInput(event.target.value)} placeholder={'Say something to ' + selectedCityPerson.name + '…'}/><button type="submit" className="button button-plum" disabled={!cityChatInput.trim()}>Send</button></form></div><button type="button" onClick={() => setCityResident(null)} aria-label="Close conversation">×</button></div>}
        {renderCampusCommons()}
      </div>
    </section>
    <div className="city-section-heading"><div><span className="eyebrow">YOUR DISTRICTS</span><h2>Choose a place to step inside</h2></div><span>Every pin opens a destination ↗</span></div>
    <div className="location-grid">{locations.map(loc => <button type="button" key={loc.id} className={'location-card ' + (selectedLocation === loc.id ? 'selected' : '')} aria-label={'Open ' + loc.name} onClick={() => { setSelectedLocation(loc.id); setOpenLocation(true); setCityResident(null); }}><div className={'location-illustration ' + loc.color}><CityLandmark id={loc.id}/></div><div className="location-card-copy"><span className="eyebrow">{loc.type}</span><h3>{loc.name}</h3><p>{loc.desc}</p><span className="location-enter">Open this place <b>↗</b></span></div></button>)}</div>
    <section className="location-detail panel"><div className={'location-detail-icon ' + currentLocation.color}>{currentLocation.icon}</div><div className="location-detail-copy"><span className="eyebrow">READY WHEN YOU ARE · {currentLocation.type}</span><h2>{currentLocation.name}</h2><p>{currentLocation.activity}</p></div><button className="button button-plum" onClick={() => setOpenLocation(true)}>Open location <span>↗</span></button></section>
    {openLocation && <div className="city-location-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setOpenLocation(false); }}>
      <section className="city-location-modal" role="dialog" aria-modal="true" aria-labelledby="city-location-title">
        <header className="city-location-heading"><div><span className="eyebrow">{currentLocation.type} · YOUR CITY</span><h2 id="city-location-title">{currentLocation.name}</h2><p>{currentLocation.desc}</p></div><button type="button" className="city-location-close" aria-label="Close location" onClick={() => setOpenLocation(false)}>×</button></header>
        <div className={'city-scene-illustration scene-' + currentLocation.id + (currentLocation.id === 'home' ? ' apartment-scene-entry' : '')} role="button" tabIndex={0} aria-label={'Enter ' + currentLocation.name} onClick={() => { if (currentLocation.id === 'home') enterApartment(); else continueToLocation(); }} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (currentLocation.id === 'home') enterApartment(); else continueToLocation(); } }}>
          <CityLandmark id={currentLocation.id}/><span className="scene-stamp">{currentLocation.type}</span><span className="scene-enter-apartment">Enter {currentLocation.name} <b>↗</b></span>
        </div>
        <div className="city-location-footer">{campusMeetup && campusMeetup.locationId === currentLocation.id && <div className="campus-meetup-note"><strong>{CAMPUS_CLASSMATES.find(item => item.id === campusMeetup.friendId)?.name} is meeting you here.</strong><p>You have made plans to spend a little time together. Choose your next activity when you arrive.</p></div>}{cityMeetup && cityMeetup.locationId === currentLocation.id && <div className="campus-meetup-note"><strong>{CITY_RESIDENTS.find(item => item.id === cityMeetup.personId)?.name} is meeting you here.</strong><p>You made plans together. Your friend is now at this destination.</p></div>}{cityTransitMessage && <div className="campus-meetup-note"><strong>{cityTransitMessage}</strong><p>City transport is part of your journey. Choose an activity when you arrive.</p></div>}<div><span className="eyebrow">YOUR NEXT STEP</span><p>{currentLocation.id === 'home' ? 'Step inside, move between rooms and make this one-bedroom flat yours.' : currentLocation.activity}</p></div><div className="city-location-actions">{cityMeetup && cityMeetup.locationId === currentLocation.id && <button type="button" className="button button-soft" onClick={()=>{openCityPerson(cityMeetup.personId);setOpenLocation(false);}}>Talk to {CITY_RESIDENTS.find(item=>item.id===cityMeetup.personId)?.name}</button>}<button type="button" className="button button-soft" onClick={() => setOpenLocation(false)}>Back to city</button>{currentLocation.id === 'home' ? <button type="button" className="button button-plum" onClick={enterApartment}>Enter apartment <span>↗</span></button> : <button type="button" className="button button-plum" onClick={continueToLocation}>Enter {currentLocation.name} <span>↗</span></button>}</div></div>
      </section>
    </div>}
    <Apartment open={apartmentOpen} onClose={() => setApartmentOpen(false)} data={data.apartment} update={change => setData(current => ({ ...current, apartment: change(current.apartment) }))} completedTasks={completed} />
  </>;
  const renderCharacter = () => <>
    <section className="page-intro"><div><span className="eyebrow">YOUR AVATAR, YOUR STYLE</span><h1>Character studio.</h1><p>Make this little world feel like yours. Your changes are saved on this device.</p></div><Pill tone="active">Level {level} · {xp} XP</Pill></section>
    <div className="character-layout"><section className="character-preview panel"><div className="preview-top"><span className="eyebrow">LIVE PREVIEW</span><span className="preview-status"><i/> YOUR CHARACTER</span></div><div className="avatar-stage"><div className="avatar-stage-orb"/><Avatar character={characterDraft} large/></div><div className="character-nameplate"><strong>{characterDraft.name || 'Your character'}</strong><span>{characterDraft.preset} · {characterDraft.outfit} look</span></div><div className="character-pet-buddy"><PetArtwork pet={data.pet} small/><span><strong>{data.pet.name}</strong><small>Your companion</small></span></div><div className="character-stats"><div><span>LEVEL</span><strong>{level}</strong></div><div><span>XP EARNED</span><strong>{xp}</strong></div><div><span>COINS</span><strong>{coins}</strong></div></div></section>
      <section className="panel customizer"><div className="panel-heading"><div><span className="eyebrow">CHARACTER CUSTOMISATION</span><h2>Make it yours</h2></div><span className="round-soft-icon">✎</span></div>
        <label className="field-label">Character name<input value={characterDraft.name} onChange={e => setCharacterDraft(c => ({ ...c, name: e.target.value }))} placeholder="Name your character"/></label>
        <div className="field-row"><label className="field-label">Character style<select value={characterDraft.gender} onChange={e => { const firstPreset = e.target.value === 'Female' ? 'Maya' : 'Noah'; setCharacterDraft(c => ({ ...c, ...presetCharacters[firstPreset], name: c.name, preset: firstPreset })); }}><option>Female</option><option>Male</option></select></label><label className="field-label">Preset<select value={characterDraft.preset} onChange={e => { const preset = e.target.value; setCharacterDraft(c => ({ ...c, ...presetCharacters[preset], name: c.name, preset })); }}>{(characterDraft.gender === 'Female' ? ['Maya', 'Amara', 'Zuri'] : ['Noah', 'Kai', 'Jordan']).map(v => <option key={v}>{v}</option>)}</select></label></div>
        <div className="field-row"><label className="field-label">Skin tone<select value={characterDraft.skin} onChange={e => setCharacterDraft(c => ({ ...c, skin: e.target.value }))}><option value="#f1c6a5">Light</option><option value="#d99b72">Warm tan</option><option value="#b87958">Medium</option><option value="#9b654d">Deep warm</option><option value="#704532">Deep</option></select></label><label className="field-label">Hair style<select value={characterDraft.hair} onChange={e => setCharacterDraft(c => ({ ...c, hair: e.target.value }))}>{['Curly', 'Afro', 'Locs', 'Braids', 'Straight', 'Wavy', 'Bun', 'Short'].map(v => <option key={v}>{v}</option>)}</select></label></div>
        <div className="field-row"><label className="field-label">Hair colour<select value={characterDraft.hairColor} onChange={e => setCharacterDraft(c => ({ ...c, hairColor: e.target.value }))}><option value="#241a26">Espresso</option><option value="#4b2c22">Dark brown</option><option value="#733f2d">Chestnut</option><option value="#171717">Soft black</option><option value="#714c85">Plum</option></select></label><label className="field-label">Outfit<select value={characterDraft.outfit} onChange={e => setCharacterDraft(c => ({ ...c, outfit: e.target.value }))}>{CHARACTER_OUTFITS.map(item => <option key={item.value} value={item.value} disabled={completed < item.unlockAt}>{item.value}{completed < item.unlockAt ? ` · unlock at ${item.unlockAt} quests` : ''}</option>)}</select></label></div>
        <label className="field-label">Body shape<select value={characterDraft.bodyShape || 'Curvy'} onChange={e => setCharacterDraft(c => ({ ...c, bodyShape: e.target.value as Character['bodyShape'] }))}><option>Petite</option><option>Curvy</option><option>Athletic</option><option>Plus size</option></select></label>
        <label className="field-label">Accessories<select value={characterDraft.accessory} onChange={e => setCharacterDraft(c => ({ ...c, accessory: e.target.value }))}>{['Gold hoops', 'Silver studs', 'Glasses', 'Necklace', 'Watch', 'No accessory'].map(v => <option key={v}>{v}</option>)}</select></label>
        <div className="character-mood-picker"><span className="eyebrow">HOW IS SHE FEELING TODAY?</span><div>{([{ value: 'happy', label: '😊 Happy' }, { value: 'sad', label: '😔 Sad' }, { value: 'overwhelmed', label: '😵‍💫 Overwhelmed' }, { value: 'tired', label: '😴 Tired' }] as { value: CharacterMood; label: string }[]).map(item => <button type="button" key={item.value} aria-pressed={(characterDraft.mood ?? 'happy') === item.value} onClick={() => setCharacterDraft(c => ({ ...c, mood: item.value }))}>{item.label}</button>)}</div><small>Choose an expression. Your character’s face and city companion will change with it.</small></div>
        <div className="customizer-actions"><button type="button" className="button button-soft" onClick={() => setCharacterDraft(initialData.character)}>Reset preview</button><button type="button" className="button button-plum" onClick={saveCharacter}>Save outfit &amp; character <span>✓</span></button></div>
        <p className="helper-text">This starter studio saves your character preferences. Your character has a new illustrated look. Change the hair, outfit, colours and accessories to make the explorer your own.</p>
      </section></div>
    <section className="pet-studio panel">
      <div className="pet-studio-copy"><span className="eyebrow">YOUR LITTLE SIDEKICK</span><h2>Meet your pet.</h2><p>Your pet lives in your city and appears beside your neighbourhood map. Give them a name and a personality.</p>
        <div className="pet-studio-preview"><div className="pet-studio-art"><PetArtwork pet={data.pet}/></div><div><strong>{data.pet.name}</strong><small>{data.pet.breed || data.pet.type} · {data.pet.mood}</small></div></div>
      </div>
      <div className="pet-studio-controls">
        <label className="field-label">Pet name<input value={data.pet.name} maxLength={20} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, name: event.target.value } }))}/></label>
        <div className="field-row"><label className="field-label">Pet type<select value={data.pet.type} onChange={event => setData(current => { const type = event.target.value as PetType; return { ...current, pet: { ...current.pet, type, breed: PET_BREEDS[type][0] } }; })}>{Object.keys(PET_BREEDS).map(type => <option key={type}>{type}</option>)}</select></label><label className="field-label">Breed / variety<select value={data.pet.breed || PET_BREEDS[data.pet.type][0]} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, breed: event.target.value } }))}>{PET_BREEDS[data.pet.type].map(breed => <option key={breed}>{breed}</option>)}</select></label></div>
        <div className="field-row"><label className="field-label">Body shape<select value={data.pet.body || 'Standard'} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, body: event.target.value as PetProfile['body'] } }))}><option>Slim</option><option>Standard</option><option>Round</option><option>Fluffy</option></select></label><label className="field-label">Coat length<select value={data.pet.coat || 'Short'} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, coat: event.target.value as PetProfile['coat'] } }))}><option>Short</option><option>Medium</option><option>Long</option></select></label></div>
        <div className="field-row"><label className="field-label">Coat pattern<select value={data.pet.pattern || 'Solid'} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, pattern: event.target.value as PetProfile['pattern'] } }))}><option>Solid</option><option>Spots</option><option>Patches</option><option>Stripes</option></select></label><label className="field-label">Eye colour<select value={data.pet.eyeColor || '#302735'} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, eyeColor: event.target.value } }))}><option value="#302735">Brown</option><option value="#4f8c9d">Blue</option><option value="#66885d">Green</option><option value="#171717">Black</option></select></label></div>
        <div className="field-row"><label className="field-label">Personality<select value={data.pet.mood} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, mood: event.target.value as PetProfile['mood'] } }))}><option>Playful</option><option>Curious</option><option>Sleepy</option></select></label><label className="field-label">Pet accessory<select value={data.pet.accessory || 'None'} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, accessory: event.target.value } }))}>{PET_ACCESSORIES.map(item => <option key={item.value} value={item.value} disabled={completed < item.unlockAt}>{item.value}{completed < item.unlockAt ? ` · unlock at ${item.unlockAt} quests` : ''}</option>)}</select></label></div>
        <label className="field-label">Coat colour<input type="color" value={data.pet.fur} onChange={event => setData(current => ({ ...current, pet: { ...current.pet, fur: event.target.value } }))}/></label>
        <div className="pet-save-row"><small>New styles and accessories unlock as you complete quests.</small><button type="button" className="button button-plum" onClick={savePet}>Save pet <span>✓</span></button></div>
      </div>
    </section>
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
    const waterHabit = data.habits.find(habit => /water/i.test(habit.name));
    const changeWaterCups = (nextValue: number) => {
      if (!waterHabit) return;
      setData(current => {
        const existing = current.habits.find(habit => habit.id === waterHabit.id);
        if (!existing) return current;
        const goal = existing.waterGoal ?? 8;
        const cups = Math.max(0, Math.min(30, nextValue));
        const done = cups >= goal;
        const previous = existing.done;
        const dates = current.habitHistory[existing.id] ?? [];
        const history = done ? [...new Set([...dates, today])] : previous ? dates.filter(date => date !== today) : dates;
        return { ...current, habitDate: today, habits: current.habits.map(habit => habit.id === existing.id ? { ...habit, waterCups: cups, done } : habit), habitHistory: { ...current.habitHistory, [existing.id]: history } };
      });
    };
    const changeWaterGoal = (goal: number) => {
      if (!waterHabit) return;
      setData(current => ({ ...current, habits: current.habits.map(habit => habit.id === waterHabit.id ? { ...habit, waterGoal: goal, done: (habit.waterCups ?? 0) >= goal } : habit) }));
    };
    return <>
      <section className="page-intro"><div><span className="eyebrow">SHOW UP FOR YOURSELF</span><h1>Small habits, big shifts.</h1><p>Track your consistency, review your weekly pattern and get a nudge when a routine is due.</p></div><Pill tone="active">{data.habits.filter(h => h.done).length} / {data.habits.length} today</Pill></section>
      <div className="habit-analytics-summary">
        <article><span className="eyebrow">TODAY'S CHECK-INS</span><strong>{data.habits.filter(h => h.done).length}<small> / {data.habits.length}</small></strong><p>Habits completed today</p></article>
        <article><span className="eyebrow">THIS WEEK</span><strong>{totalWeeklyCheckins}</strong><p>Total habit check-ins across your routines</p></article>
        <article><span className="eyebrow">WEEKLY TARGETS MET</span><strong>{data.habits.filter(h => (data.habitHistory[h.id] ?? []).filter(date => weekDates.includes(date)).length >= (h.weeklyTarget ?? 7)).length}<small> / {data.habits.length}</small></strong><p>Routines at or above their target</p></article>
      </div>
      <section className="habit-hero"><div><span className="eyebrow light-eyebrow">TODAY'S ROUTINE</span><h2>Consistency, not perfection.</h2><p>Every little check-in is a reminder that you are investing in yourself.</p></div><div className="habit-ring"><strong>{data.habits.length ? Math.round(data.habits.filter(h => h.done).length / data.habits.length * 100) : 0}%</strong><span>complete</span></div></section>
      {waterHabit && <section className="water-intake-panel panel"><div className="water-intake-heading"><div><span className="eyebrow">DAILY HYDRATION</span><h2>Drink a little water. 💧</h2><p>Tap + each time you finish a glass or bottle.</p></div><div className="water-intake-total"><strong>{waterHabit.waterCups ?? 0}</strong><small>OF {waterHabit.waterGoal ?? 8}</small></div></div><div className="water-glass-row">{Array.from({length:waterHabit.waterGoal ?? 8},(_,index)=><button type="button" key={index} className={'water-glass ' + (index < (waterHabit.waterCups ?? 0) ? 'filled' : '')} aria-label={'Set water intake to ' + (index+1) + ' glasses'} onClick={()=>changeWaterCups(index+1)}>💧</button>)}</div><div className="water-intake-actions"><button type="button" className="button button-soft" onClick={()=>changeWaterCups((waterHabit.waterCups ?? 0)-1)} disabled={(waterHabit.waterCups ?? 0)===0}>− One glass</button><button type="button" className="button button-plum" onClick={()=>changeWaterCups((waterHabit.waterCups ?? 0)+1)} disabled={(waterHabit.waterCups ?? 0)>=(waterHabit.waterGoal ?? 8)}>＋ Add a glass</button><label>Daily goal<select value={waterHabit.waterGoal ?? 8} onChange={event=>changeWaterGoal(Number(event.target.value))}>{[4,5,6,7,8,9,10,12,14].map(value=><option key={value} value={value}>{value} glasses</option>)}</select></label></div><p className="water-intake-foot">{(waterHabit.waterCups ?? 0) >= (waterHabit.waterGoal ?? 8) ? 'Daily water goal reached. Lovely work!' : (waterHabit.waterGoal ?? 8) - (waterHabit.waterCups ?? 0) + ' more to reach today’s goal.'} Your log resets for a new day.</p></section>}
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
          <div className="habit-emoji-row"><span>Choose an emoji</span>{habitEmojis.map(emoji => <button type="button" key={emoji} className={newHabitEmoji === emoji ? 'selected' : ''} aria-label={'Choose ' + emoji} aria-pressed={newHabitEmoji === emoji} onClick={() => setNewHabitEmoji(emoji)}>{emoji}</button>)}<label className="habit-custom-emoji">Your emoji<input aria-label="Type your own habit emoji" value={newHabitEmoji} maxLength={4} onChange={event=>setNewHabitEmoji(event.target.value)} placeholder="✨"/></label></div>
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
    return <><AcademicsRoom modules={data.modules} updateModules={updateModules} tasks={schoolTasks} onAddTask={addAcademicTask} onToggleTask={completeTask} />{renderCampusCommons()}</>;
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

  const renderLifeWheel = () => <LifeWheel scores={data.lifeWheel} update={(area, score) => setData(current => ({ ...current, lifeWheel: { ...current.lifeWheel, [area]: score } }))} onSelect={(area) => { const destination: Record<string, PageId> = { health: 'habits', career: 'school', money: 'settings', relationships: 'city', personal: 'goals', spiritual: 'bible', fun: 'city', environment: 'today' }; navigate(destination[area] ?? 'today'); }} />;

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
    <main className="main-area"><header className="topbar"><button className="mobile-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><span aria-hidden="true">⋮</span></button><div className="breadcrumb"><span>HOME CENTRAL</span><i>/</i><strong>{pageTitle}</strong></div><div className="topbar-actions"><div className="top-date">{formatDate(today, { weekday: 'short', day: 'numeric', month: 'short' })}</div><button className="top-icon-button" onClick={() => setShowNotifications(v => !v)} aria-label="Notifications"><span className="top-icon-glyph" aria-hidden="true">☘</span>{pending.length > 0 && <i/>}</button><button className="top-add-button" onClick={() => { setEditingTaskId(null); setTaskForm({ title: '', date: today, time: '', category: 'Personal', priority: 'Medium', notes: '' }); setShowAdd(true); }}>＋ <span>Quick add</span></button></div>{showNotifications && <div className="notification-popover"><div className="panel-heading"><div><span className="eyebrow">YOUR INBOX</span><h3>Little reminders</h3></div><button className="icon-button" onClick={() => setShowNotifications(false)}>×</button></div>{upcoming.slice(0, 3).map(t => <div className="popover-reminder" key={t.id}><span className={`category-dot ${categoryClass(t.category)}`}/><div><strong>{t.title}</strong><small>{formatDate(t.date)}</small></div></div>)}<button className="text-link" onClick={() => navigate('reminders')}>Open reminders ↗</button></div>}</header>
      <div className="page-content">{renderPage()}</div><footer className="app-footer"><span>HOME CENTRAL</span><span>Your life. Your city. Your next quest. <i>✦</i></span><span>MADE FOR YOUR NEXT CHAPTER</span></footer>
    </main>
    {showAdd && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowAdd(false); }}><form className="task-modal" onSubmit={addTask}><div className="modal-heading"><div><span className="eyebrow">ADD TO YOUR STORY</span><h2>{editingTaskId ? 'Edit your task' : 'Create a task or quest'}</h2></div><button type="button" className="icon-button" onClick={() => { setShowAdd(false); setEditingTaskId(null); }}>×</button></div><label className="field-label">What needs to get done?<input autoFocus value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} placeholder="Give your next quest a name..." required/></label><div className="field-row"><label className="field-label">Date<input type="date" value={taskForm.date} onChange={e => setTaskForm(f => ({ ...f, date: e.target.value }))} required/></label><label className="field-label">Time (optional)<input type="time" value={taskForm.time} onChange={e => setTaskForm(f => ({ ...f, time: e.target.value }))}/></label></div><div className="field-row"><label className="field-label">Category<select value={taskForm.category} onChange={e => setTaskForm(f => ({ ...f, category: e.target.value as Category }))}>{categoryList.map(c => <option key={c}>{c}</option>)}</select></label><label className="field-label">Priority<select value={taskForm.priority} onChange={e => setTaskForm(f => ({ ...f, priority: e.target.value as Task['priority'] }))}><option>Low</option><option>Medium</option><option>High</option></select></label></div><div className="field-row"><label className="field-label">Notes (optional)<input value={taskForm.notes} onChange={e => setTaskForm(f => ({ ...f, notes: e.target.value }))} placeholder="A little more detail..."/></label></div><div className="modal-actions"><button type="button" className="button button-soft" onClick={() => { setShowAdd(false); setEditingTaskId(null); }}>Cancel</button><button type="submit" className="button button-plum">{editingTaskId ? 'Save changes' : 'Save to my calendar'} <span>✦</span></button></div></form></div>}
    {toast && <div className="toast-message"><span>✦</span>{toast}</div>}
    <nav className="mobile-bottom-nav">{[{ id: 'today' as PageId, icon: '🏠', label: 'Home' }, { id: 'city' as PageId, icon: '🏙️', label: 'City' }, { id: 'lifewheel' as PageId, icon: '🎯', label: 'Life Wheel' }, { id: 'goals' as PageId, icon: '🏆', label: 'Quests' }, { id: 'character' as PageId, icon: '👤', label: 'Me' }].map(i => <button key={i.id} className={page === i.id ? 'active' : ''} onClick={() => navigate(i.id)}><small>{i.label}</small><span>{i.icon}</span></button>)}</nav>
  </div>;
}
