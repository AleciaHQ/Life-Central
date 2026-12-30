import { useState } from 'react';

// Plain-words notes are ours; scripture shown in the app stays KJV.
const NOTES: Record<string, { plain: string; deep: string; refs: string; story: string; book: string }> = {
  'Psalm 118:24': { plain: 'God made today, so we can choose to be glad in it.', deep: 'The psalm gives thanks for rescue after real trouble. The joy is not pretending life is easy; it rests on what God has done.', refs: 'Psalm 30:5 · Philippians 4:4', story: 'Exodus 14–15: Israel crosses the sea and sings.', book: 'The Practice of the Presence of God, Brother Lawrence' },
  'Proverbs 3:5-6': { plain: 'Trust God fully instead of relying only on your own thinking, and let him guide your path.', deep: '“Lean not” pictures putting all your weight on something. “Acknowledge him” means including God in ordinary decisions, not only emergencies.', refs: 'Psalm 37:5 · James 1:5', story: '1 Kings 3: Solomon asks God for wisdom.', book: 'Mere Christianity, C. S. Lewis' },
  'Matthew 6:34': { plain: 'Do not be anxious about tomorrow. Today has enough to handle.', deep: '“Take no thought” in older English means do not be anxious. Jesus had just pointed to birds and lilies to show the Father’s care.', refs: 'Matthew 6:25-33 · Philippians 4:6-7', story: 'Exodus 16: manna is given one day at a time.', book: 'The Hiding Place, Corrie ten Boom' },
  'Isaiah 41:10': { plain: 'Do not be afraid. God is with you, and he will strengthen and hold you.', deep: 'Spoken to a people facing exile. Five promises follow one another: presence, identity, strength, help and support.', refs: 'Joshua 1:9 · Psalm 46:1', story: '1 Samuel 17: David faces Goliath.', book: 'The Hiding Place, Corrie ten Boom' },
  'Matthew 11:28': { plain: 'If you are worn out and burdened, come to Jesus for rest.', deep: 'He speaks to people weighed down by religious demands, then offers his yoke: learning from someone gentle rather than striving alone.', refs: 'Matthew 11:29-30 · Psalm 23:2-3', story: 'Luke 10:38-42: Martha and Mary.', book: 'The Practice of the Presence of God, Brother Lawrence' },
  'Galatians 6:9': { plain: 'Keep doing good even when you are tired. The results will come if you do not give up.', deep: 'Paul uses farming: sowing and reaping are far apart. The verse sits among advice on carrying one another’s burdens.', refs: '1 Corinthians 15:58 · Hebrews 12:1', story: 'Ruth 2: Ruth’s faithful work in the fields.', book: 'The Pilgrim’s Progress, John Bunyan' },
  '1 Peter 5:7': { plain: 'Give God all your worries, because he cares about you.', deep: 'It follows a call to humble yourself. Handing over worry admits we cannot control everything, and trusts someone who cares.', refs: 'Psalm 55:22 · Matthew 6:25-26', story: '1 Samuel 1: Hannah pours out her heart.', book: 'The Purpose Driven Life, Rick Warren' },
};

export function VerseCard({ verse, reference }: { verse: string; reference: string }) {
  const [open, setOpen] = useState(false);
  const n = NOTES[reference];
  return (
    <>
      <button className="card verse" onClick={() => setOpen(true)}><span className="kicker">Today’s verse · KJV</span><span className="quote">“{verse}”</span><b>{reference}</b><small>Tap to understand it →</small></button>
      {open && n && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={reference}>
          <div>
            <button onClick={() => setOpen(false)}>✕ Close</button>
            <h2>{reference}</h2><blockquote>“{verse}”</blockquote>
            <h3>In plain words</h3><p>{n.plain}</p>
            <h3>Going deeper</h3><p>{n.deep}</p>
            <h3>Read alongside</h3><p>{n.refs}</p>
            <h3>A Bible story to read</h3><p>{n.story}</p>
            <h3>A book for your reading habit</h3><p>{n.book}</p>
            <a className="pill" target="_blank" rel="noreferrer" href={`https://www.biblegateway.com/passage/?search=${encodeURIComponent(reference)}&version=ESV`}>Read it in the ESV ↗</a>
          </div>
        </div>
      )}
    </>
  );
}
