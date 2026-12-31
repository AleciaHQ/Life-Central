import { useState, type FormEvent } from 'react';

export type PrayerEntry = { id: string; date: string; text: string; answered: boolean };
export type BibleReflection = { id: string; reference: string; date: string; text: string };
export type BibleData = { bookmarks: string[]; planCompleted: number[]; prayers: PrayerEntry[]; reflections?: BibleReflection[] };

type Verse = { reference: string; text: string; context: string; meaning: string; reflection: string };
const VERSES: Verse[] = [
  { reference: 'Psalm 118:24', text: 'This is the day which the LORD hath made; we will rejoice and be glad in it.', context: 'A song of thanksgiving after deliverance.', meaning: 'Today is a gift from God. Joy does not require a perfect day; it can begin with noticing that this day has been given to you.', reflection: 'Name one thing you are grateful for today.' },
  { reference: 'Proverbs 3:5–6', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.', context: 'Wisdom offered as loving guidance.', meaning: 'Do not rely only on your own understanding. Invite God into ordinary decisions and trust him to guide your next steps.', reflection: 'Which decision can you bring to God in prayer?' },
  { reference: 'Matthew 6:34', text: 'Take therefore no thought for the morrow: for the morrow shall take thought for the things of itself. Sufficient unto the day is the evil thereof.', context: 'Part of Jesus’ teaching about worry and the Father’s care.', meaning: '“Take no thought” in older English means do not be anxious. Planning is wise, but carrying tomorrow’s fear today can weigh you down.', reflection: 'What worry can you write down and release for today?' },
  { reference: 'Isaiah 41:10', text: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.', context: 'God reassures his people in a season of fear and uncertainty.', meaning: 'The comfort rests on who is with you. The verse speaks of presence, strength, help and support.', reflection: 'Read the verse slowly. Which promise do you need to remember?' },
  { reference: 'Matthew 11:28', text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', context: 'Jesus invites weary people to come to him.', meaning: 'You do not have to pretend you are not tired. Bring your burdens honestly and receive the rest Jesus offers.', reflection: 'What would it look like to make room for rest today?' },
  { reference: 'Galatians 6:9', text: 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.', context: 'Paul encourages believers to keep doing good and carrying one another’s burdens.', meaning: 'Good work is like sowing seed. Results may take time, so do not confuse a slow season with failure.', reflection: 'Choose one small good step you can take today.' },
  { reference: '1 Peter 5:7', text: 'Casting all your care upon him; for he careth for you.', context: 'A call to humility and trust during difficult times.', meaning: 'Handing God your worries is an act of trust. You are invited to bring all of them, not only the ones that feel manageable.', reflection: 'Name one care you want to place in God’s hands.' },
];
const PLAN = [
  ['Day 1', 'Mark 1–2', 'Meet Jesus and notice how he calls people into a new beginning.'],
  ['Day 2', 'Mark 3–4', 'Read about teaching, faith and the parable of the sower.'],
  ['Day 3', 'Mark 5–6', 'Notice the compassion and authority shown in Jesus’ actions.'],
  ['Day 4', 'Mark 7–8', 'Reflect on what it means to listen, understand and trust.'],
  ['Day 5', 'Mark 9–10', 'Read about humility, service and following Jesus.'],
  ['Day 6', 'Mark 11–13', 'Consider devotion, watchfulness and what matters most.'],
  ['Day 7', 'Mark 14–16', 'Read the account of the cross and resurrection.'],
];

export function BibleRoom({ data, update, today }: { data: BibleData; update: (change: (current: BibleData) => BibleData) => void; today: string }) {
  const dayIndex = Math.floor(Date.parse(today + 'T12:00:00Z') / 86400000) % VERSES.length;
  const [selectedRef, setSelectedRef] = useState(VERSES[dayIndex].reference);
  const [section, setSection] = useState<'scripture' | 'plan' | 'prayer' | 'saved'>('scripture');
  const [prayerText, setPrayerText] = useState('');
  const [reflectionText, setReflectionText] = useState('');
  const [showReflection, setShowReflection] = useState(false);
  const current = VERSES.find((verse) => verse.reference === selectedRef) || VERSES[dayIndex];
  const bookmarked = data.bookmarks.includes(current.reference);
  const savedVerses = VERSES.filter((verse) => data.bookmarks.includes(verse.reference));
  const completedPlan = data.planCompleted.length;
  const markPlanDay = (index: number) => update((value) => ({
    ...value,
    planCompleted: value.planCompleted.includes(index) ? value.planCompleted.filter((item) => item !== index) : [...value.planCompleted, index].sort((a, b) => a - b),
  }));
  const savePrayer = (event: FormEvent) => {
    event.preventDefault();
    if (!prayerText.trim()) return;
    update((value) => ({ ...value, prayers: [{ id: 'prayer-' + Date.now(), date: today, text: prayerText.trim(), answered: false }, ...value.prayers] }));
    setPrayerText('');
  };
  const saveReflection = (event: FormEvent) => {
    event.preventDefault();
    if (!reflectionText.trim()) return;
    update(value => ({ ...value, reflections: [{ id: 'reflection-' + Date.now(), reference: current.reference, date: today, text: reflectionText.trim() }, ...(value.reflections || [])] }));
    setReflectionText('');
    setShowReflection(false);
  };
  const toggleBookmark = () => update((value) => ({
    ...value,
    bookmarks: bookmarked ? value.bookmarks.filter((ref) => ref !== current.reference) : [...value.bookmarks, current.reference],
  }));

  return (
    <div className="bible-room">
      <section className="page-intro"><div><span className="eyebrow">FAITH · REFLECTION · PRAYER</span><h1>Your Bible space.</h1><p>A quiet place to read scripture, understand it, follow a reading plan and keep your prayers close.</p></div><span className="bible-mark">✧</span></section>
      <section className="bible-hero">
        <div className="bible-hero-top"><span className="eyebrow">SCRIPTURE FOR TODAY · KJV</span><span>{today}</span></div>
        <blockquote>“{VERSES[dayIndex].text}”</blockquote><strong>{VERSES[dayIndex].reference}</strong>
        <p>{VERSES[dayIndex].meaning}</p>
        <button className="button button-plum" onClick={() => { setSelectedRef(VERSES[dayIndex].reference); setSection('scripture'); setShowReflection(true); }}>Reflect on today’s verse <span>→</span></button>
      </section>
      <nav className="bible-tabs" aria-label="Bible sections">
        {[['scripture', 'Scripture'], ['plan', 'Reading plan'], ['prayer', 'Prayer journal'], ['saved', 'Bookmarks']].map(([id, label]) => <button type="button" key={id} className={section === id ? 'active' : ''} onClick={() => setSection(id as typeof section)}>{label}{id === 'saved' && data.bookmarks.length ? <small>{data.bookmarks.length}</small> : null}</button>)}
      </nav>
      {section === 'scripture' && <div className="bible-scripture-layout">
        <section className="panel bible-verse-panel"><div className="panel-heading"><div><span className="eyebrow">VERSE EXPLORER</span><h2>{current.reference}</h2></div><button className={bookmarked ? 'bible-bookmark active' : 'bible-bookmark'} onClick={toggleBookmark}>{bookmarked ? '★ Saved' : '☆ Save verse'}</button></div>
          <blockquote className="bible-main-verse">“{current.text}”</blockquote>
          <div className="bible-notes"><div><span className="eyebrow">THE CONTEXT</span><p>{current.context}</p></div><div><span className="eyebrow">IN PLAIN WORDS</span><p>{current.meaning}</p></div><div><span className="eyebrow">REFLECT</span><p>{current.reflection}</p></div></div>
          <a className="bible-reading-link" href={'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(current.reference) + '&version=KJV'} target="_blank" rel="noreferrer">Read the full passage in the King James Version ↗</a>
          <div className="bible-reflection-entry">
            <div><span className="eyebrow">YOUR PERSONAL RESPONSE</span><h3>What is this verse saying to you?</h3><p>Write a few honest lines. Your reflection stays in your Bible journal.</p></div>
            {!showReflection && <button type="button" className="button button-soft" onClick={() => setShowReflection(true)}>Write a reflection</button>}
            {showReflection && <form onSubmit={saveReflection}><textarea rows={4} autoFocus value={reflectionText} onChange={event => setReflectionText(event.target.value)} placeholder="Today this verse reminds me…"/><div><button type="button" className="button button-soft" onClick={() => setShowReflection(false)}>Cancel</button><button type="submit" className="button button-plum" disabled={!reflectionText.trim()}>Save reflection ✓</button></div></form>}
            {(data.reflections || []).filter(item => item.reference === current.reference).slice(0,3).map(item => <article className="bible-saved-reflection" key={item.id}><small>{item.date}</small><p>{item.text}</p></article>)}
          </div>
        </section>
        <aside className="panel bible-verse-list"><span className="eyebrow">CHOOSE A VERSE</span><h2>Words to return to</h2>{VERSES.map((verse) => <button key={verse.reference} className={current.reference === verse.reference ? 'active' : ''} onClick={() => setSelectedRef(verse.reference)}><strong>{verse.reference}</strong><small>{verse.meaning}</small></button>)}</aside>
      </div>}
      {section === 'plan' && <section className="panel bible-plan-panel"><div className="panel-heading"><div><span className="eyebrow">A WEEK IN THE GOSPEL OF MARK</span><h2>Meet Jesus in seven days</h2><p className="panel-subtitle">A simple one-week reading path. Tick a day when you have read the passages.</p></div><span className="bible-plan-count">{completedPlan}/7</span></div><div className="bible-plan-progress"><span style={{ width: completedPlan / 7 * 100 + '%' }}/></div><div className="bible-plan-list">{PLAN.map(([day, passage, note], index) => <article className={data.planCompleted.includes(index) ? 'complete' : ''} key={day}><button aria-pressed={data.planCompleted.includes(index)} onClick={() => markPlanDay(index)}>{data.planCompleted.includes(index) ? '✓' : index + 1}</button><div><span className="eyebrow">{day}</span><strong>{passage}</strong><p>{note}</p></div><a href={'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(passage) + '&version=KJV'} target="_blank" rel="noreferrer">Read ↗</a></article>)}</div></section>}
      {section === 'prayer' && <div className="bible-prayer-layout"><section className="panel"><span className="eyebrow">A MOMENT WITH GOD</span><h2>Write a prayer.</h2><p className="panel-subtitle">You can be honest here. Save a prayer, a person you are praying for, or something you are grateful for.</p><form className="bible-prayer-form" onSubmit={savePrayer}><textarea rows={5} value={prayerText} onChange={(event) => setPrayerText(event.target.value)} placeholder="Dear God…"/><button className="button button-plum" disabled={!prayerText.trim()}>Save prayer <span>✦</span></button></form></section><section className="panel"><div className="panel-heading"><div><span className="eyebrow">YOUR PRAYER LIST</span><h2>Saved prayers</h2></div><span className="bible-plan-count">{data.prayers.length}</span></div>{data.prayers.length ? <div className="bible-prayer-list">{data.prayers.map((prayer) => <article key={prayer.id}><div><span className="eyebrow">{prayer.date}</span><p>{prayer.text}</p></div><div><button className={prayer.answered ? 'answered' : ''} onClick={() => update((value) => ({ ...value, prayers: value.prayers.map((item) => item.id === prayer.id ? { ...item, answered: !item.answered } : item) }))}>{prayer.answered ? 'Answered ✓' : 'Mark answered'}</button><button onClick={() => update((value) => ({ ...value, prayers: value.prayers.filter((item) => item.id !== prayer.id) }))}>Delete</button></div></article>)}</div> : <div className="empty-state"><span>♡</span><strong>Your prayer journal is ready.</strong><p>Saved prayers will be kept here.</p></div>}</section></div>}
      {section === 'saved' && <section className="panel bible-saved-panel"><span className="eyebrow">YOUR FAVOURITE SCRIPTURE</span><h2>Bookmarked verses</h2>{savedVerses.length ? savedVerses.map((verse) => <article key={verse.reference}><button onClick={() => { setSelectedRef(verse.reference); setSection('scripture'); }}><strong>{verse.reference}</strong><p>“{verse.text}”</p></button><button className="bible-remove-bookmark" onClick={() => update((value) => ({ ...value, bookmarks: value.bookmarks.filter((ref) => ref !== verse.reference) }))}>Remove</button></article>) : <div className="empty-state"><span>☆</span><strong>No saved verses yet.</strong><p>Choose a verse and save it to keep it close.</p></div>}</section>}
    </div>
  );
}
