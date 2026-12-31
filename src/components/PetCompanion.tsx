import { useState } from 'react';
import { PetArtwork } from './PetArtwork';

type PetProfile = {
  type: 'Dog' | 'Cat' | 'Rabbit' | 'Hamster' | 'Guinea pig' | 'Bird' | 'Turtle' | 'Fish';
  name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string;
  body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long';
  pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string;
};
type Props = { pet: PetProfile; onPetChange: (pet: PetProfile) => void; completedQuests: number };
type Needs = { hunger: number; happiness: number; energy: number; cleanliness: number; affection: number };

export function PetCompanion({ pet, onPetChange, completedQuests }: Props) {
  const [needs, setNeeds] = useState<Needs>({ hunger: 72, happiness: 78, energy: 84, cleanliness: 88, affection: 70 });
  const [reaction, setReaction] = useState('I’m happy you’re here!');
  const [action, setAction] = useState('idle');
  const [treats, setTreats] = useState(3);
  const [meals, setMeals] = useState(0);
  const [playCount, setPlayCount] = useState(0);
  const interact = (kind: string) => {
    setAction(kind); window.setTimeout(() => setAction('idle'), 850);
    const change = (patch: Partial<Needs>) => setNeeds(current => Object.fromEntries(Object.entries(current).map(([key,value]) => [key, Math.max(0,Math.min(100,patch[key as keyof Needs] ?? value))])) as Needs);
    if (kind === 'feed') { change({ hunger:100, happiness:needs.happiness+8 }); setMeals(v=>v+1); setReaction('Yum! That was delicious. 🥣'); }
    if (kind === 'play') { change({ happiness:100, energy:needs.energy-18, hunger:needs.hunger-8 }); setPlayCount(v=>v+1); setReaction('Again! Again! Let’s play! 🎾'); onPetChange({...pet,mood:'Playful'}); }
    if (kind === 'cuddle') { change({ affection:100, happiness:needs.happiness+12 }); setReaction('Aww, I love cuddles. 💗'); }
    if (kind === 'rest') { change({ energy:100, hunger:needs.hunger-4 }); setReaction('Zzz… a little nap feels lovely. 💤'); onPetChange({...pet,mood:'Sleepy'}); }
    if (kind === 'groom') { change({ cleanliness:100, happiness:needs.happiness+5 }); setReaction('All fresh and fluffy! ✨'); }
    if (kind === 'treat') { if (!treats) { setReaction('I’m all out of treats. Earn more by completing quests!'); return; } setTreats(v=>v-1); change({ happiness:100, affection:needs.affection+8, hunger:needs.hunger+5 }); setReaction('My favourite treat! ⭐'); }
  };
  const meter = (label:string,value:number,icon:string) => <div className="pet-need" key={label}><div><span>{icon} {label}</span><strong>{value}%</strong></div><div className="pet-need-track"><i style={{width:value+'%'}}/></div></div>;
  return <section className="pet-companion-page">
    <header className="pet-companion-heading"><div><span className="eyebrow">YOUR LITTLE SIDEKICK</span><h1>Pet world</h1><p>Look after your companion, play together and build your bond.</p></div><div className="pet-level-chip">🐾 {completedQuests} quests completed</div></header>
    <div className="pet-companion-grid">
      <section className={'pet-live-card panel pet-action-'+action}>
        <div className="pet-live-top"><span className="pet-live-status"><i/> HERE WITH YOU</span><span className="pet-mood-label">{pet.mood} mood</span></div>
        <div className="pet-live-stage"><div className="pet-stage-glow"/><div className="pet-companion-art"><PetArtwork pet={pet}/></div><span className="pet-stage-sparkle sparkle-one">✦</span><span className="pet-stage-sparkle sparkle-two">♡</span></div>
        <div className="pet-live-name"><div><h2>{pet.name||'Your pet'}</h2><p>{pet.breed||pet.type} · Your best little friend</p></div><span>♡</span></div>
        <div className="pet-reaction" role="status"><span>💬</span><p>{reaction}</p></div>
        <div className="pet-action-grid">
          <button type="button" onClick={()=>interact('feed')}><span>🥣</span><strong>Feed</strong><small>Fill tummy</small></button>
          <button type="button" onClick={()=>interact('play')}><span>🎾</span><strong>Play</strong><small>Have fun</small></button>
          <button type="button" onClick={()=>interact('cuddle')}><span>🤗</span><strong>Cuddle</strong><small>Give love</small></button>
          <button type="button" onClick={()=>interact('rest')}><span>💤</span><strong>Nap time</strong><small>Restore energy</small></button>
          <button type="button" onClick={()=>interact('groom')}><span>🫧</span><strong>Groom</strong><small>Freshen up</small></button>
          <button type="button" onClick={()=>interact('treat')}><span>🦴</span><strong>Give treat</strong><small>{treats} left</small></button>
        </div>
      </section>
      <aside className="pet-side-column">
        <section className="panel pet-needs-card"><span className="eyebrow">PET CARE</span><h3>How are they doing?</h3><p>Keep each need in a healthy balance.</p>{meter('Hunger',needs.hunger,'🍽️')}{meter('Happiness',needs.happiness,'💖')}{meter('Energy',needs.energy,'⚡')}{meter('Cleanliness',needs.cleanliness,'🫧')}{meter('Bond',needs.affection,'🐾')}</section>
        <section className="panel pet-stats-card"><span className="eyebrow">YOUR TIME TOGETHER</span><h3>Little moments add up</h3><div><strong>{meals}</strong><small>meals served</small></div><div><strong>{playCount}</strong><small>play sessions</small></div><div><strong>{treats}</strong><small>treats remaining</small></div></section>
      </aside>
    </div>
    <section className="pet-profile-editor panel"><div><span className="eyebrow">MAKE THEM YOURS</span><h2>Pet profile</h2><p>Choose their name, look and personality.</p></div><div className="pet-editor-fields">
      <label className="field-label">Pet name<input value={pet.name} maxLength={20} onChange={e=>onPetChange({...pet,name:e.target.value})}/></label>
      <label className="field-label">Pet type<select value={pet.type} onChange={e=>onPetChange({...pet,type:e.target.value as PetProfile['type']})}>{['Dog','Cat','Rabbit','Hamster','Guinea pig','Bird','Turtle','Fish'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="field-label">Personality<select value={pet.mood} onChange={e=>onPetChange({...pet,mood:e.target.value as PetProfile['mood']})}><option>Playful</option><option>Curious</option><option>Sleepy</option></select></label>
      <label className="field-label">Coat colour<input type="color" value={pet.fur} onChange={e=>onPetChange({...pet,fur:e.target.value})}/></label>
    </div></section>
  </section>;
}