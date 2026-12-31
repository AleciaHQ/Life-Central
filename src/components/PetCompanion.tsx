import { useState } from 'react';
import { PetActivityScene, type PetActivity } from './PetActivityScene';
import { getPetCare, type PetKind } from './petCare';

type PetProfile = {
  type: PetKind; name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string;
  body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long';
  pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string;
};
type Props = { pet: PetProfile; onPetChange: (pet: PetProfile) => void; onActivityChange: (activity: PetActivity) => void; activity: PetActivity; completedQuests: number };
type Needs = { hunger: number; happiness: number; energy: number; cleanliness: number; affection: number };

export function PetCompanion({ pet, onPetChange, onActivityChange, activity, completedQuests }: Props) {
  const care = getPetCare(pet.type);
  const [needs, setNeeds] = useState<Needs>({ hunger: 72, happiness: 78, energy: 84, cleanliness: 88, affection: 70 });
  const [reaction, setReaction] = useState('I’m happy you’re here!');
  const [treats, setTreats] = useState(3);
  const [meals, setMeals] = useState(0);
  const [playCount, setPlayCount] = useState(0);
  const interact = (kind: PetActivity) => {
    const update = (patch: Partial<Needs>) => setNeeds(current => Object.fromEntries(Object.entries(current).map(([key, value]) => [key, Math.max(0, Math.min(100, patch[key as keyof Needs] ?? value))])) as Needs);
    if (kind === 'eating') {
      update({ hunger: 100, happiness: needs.happiness + 8 }); setMeals(value => value + 1);
      onActivityChange('eating'); onPetChange({ ...pet, mood: 'Curious' }); setReaction('Yum! ' + care.foodName + ' makes a lovely meal.');
    } else if (kind === 'playing' || kind === 'running') {
      update({ happiness: 100, energy: needs.energy - 18, hunger: needs.hunger - 8 }); setPlayCount(value => value + 1);
      onActivityChange(kind); onPetChange({ ...pet, mood: 'Playful' }); setReaction(care.toyName + '! Let’s do that again.');
    } else if (kind === 'sleeping') {
      update({ energy: 100, hunger: needs.hunger - 4 }); onActivityChange('sleeping');
      onPetChange({ ...pet, mood: 'Sleepy' }); setReaction('A little rest in my cosy spot.');
    } else if (kind === 'treating') {
      if (!treats) { setReaction('I’m all out of treats. Earn more by completing quests!'); return; }
      setTreats(value => value - 1); update({ happiness: 100, affection: needs.affection + 8 });
      onActivityChange('treating'); onPetChange({ ...pet, mood: 'Curious' }); setReaction(care.treatName + '! Thank you.');
    } else if (kind === 'bathing') {
      update({ cleanliness: 100, happiness: needs.happiness + 5 }); onActivityChange('bathing');
      onPetChange({ ...pet, mood: 'Curious' }); setReaction(care.careName + '. Feeling fresh!');
    } else {
      update({ happiness: needs.happiness + 4, cleanliness: 100 }); onActivityChange('idle');
      onPetChange({ ...pet, mood: 'Curious' }); setReaction('A little habitat check and tidy-up. All fresh!');
    }
  };
  const meter = (label: string, value: number, icon: string) => <div className="pet-need" key={label}><div><span>{icon} {label}</span><strong>{value}%</strong></div><div className="pet-need-track"><i style={{ width: value + '%' }}/></div></div>;
  return <section className="pet-companion-page">
    <header className="pet-companion-heading"><div><span className="eyebrow">YOUR LITTLE SIDEKICK</span><h1>Pet world</h1><p>Care for your companion in a home that suits them, play together and build your bond.</p></div><div className="pet-level-chip">🐾 {completedQuests} quests completed</div></header>
    <div className="pet-companion-grid">
      <section className="pet-live-card panel">
        <div className="pet-live-top"><span className="pet-live-status"><i/> AT HOME</span><span className="pet-mood-label">{pet.mood} mood</span></div>
        <div className="pet-live-stage"><div className="pet-stage-glow"/><PetActivityScene pet={pet} activity={activity} compact/></div>
        <div className="pet-live-name"><div><h2>{pet.name || 'Your pet'}</h2><p>{pet.breed || pet.type} · Your little companion</p></div><span>♡</span></div>
        <div className="pet-reaction" role="status"><span>💬</span><p>{reaction}</p></div>
        <div className="pet-action-grid">
          {care.actions.map(item => <button type="button" key={item.label} className={activity === item.id ? 'active' : ''} onClick={() => interact(item.id)}><span>{item.icon}</span><strong>{item.label}</strong><small>{item.note}</small></button>)}
        </div>
      </section>
      <aside className="pet-side-column">
        <section className="panel pet-needs-card"><span className="eyebrow">PET CARE</span><h3>How are they doing?</h3><p>Keep each need in a healthy balance.</p>{meter('Hunger',needs.hunger,'🍽️')}{meter('Happiness',needs.happiness,'💖')}{meter('Energy',needs.energy,'⚡')}{meter('Cleanliness',needs.cleanliness,'🫧')}{meter('Bond',needs.affection,'🐾')}</section>
        <section className="panel pet-stats-card"><span className="eyebrow">YOUR TIME TOGETHER</span><h3>Little moments add up</h3><div><strong>{meals}</strong><small>meals served</small></div><div><strong>{playCount}</strong><small>play sessions</small></div><div><strong>{treats}</strong><small>treats remaining</small></div></section>
      </aside>
    </div>
  </section>;
}
