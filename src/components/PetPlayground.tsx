import { useState } from 'react';
import { PetActivityScene } from './PetActivityScene';

type PetProfile = {
  type: 'Dog' | 'Cat' | 'Rabbit' | 'Hamster' | 'Guinea pig' | 'Bird' | 'Turtle' | 'Fish';
  name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string;
  body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long';
  pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string;
};
export type PetActivity = 'idle' | 'playing' | 'running' | 'bathing' | 'eating' | 'treating' | 'sleeping';
type Props = {
  pet: PetProfile;
  onPetChange: (pet: PetProfile) => void;
  onActivityChange: (activity: PetActivity) => void;
  activity: PetActivity;
};

const ACTIVITIES: { id: PetActivity; icon: string; label: string; note: string; message: string }[] = [
  { id: 'running', icon: '🎾', label: 'Play fetch', note: 'A little run around', message: 'Fetch! Watch me go! 🎾' },
  { id: 'playing', icon: '🧸', label: 'Free play', note: 'Toys and playtime', message: 'This is my favourite toy! 💗' },
  { id: 'bathing', icon: '🫧', label: 'Bath time', note: 'A warm wash and brush', message: 'A little splash, please! I will be sparkling clean. 🛁' },
  { id: 'eating', icon: '🥣', label: 'Meal time', note: 'A bowl of food and water', message: 'Yum! Thank you for my meal. 🥣' },
  { id: 'treating', icon: '🦴', label: 'Give a treat', note: 'A little reward', message: 'My favourite treat! Thank you! ⭐' },
  { id: 'sleeping', icon: '💤', label: 'Rest corner', note: 'A calm place for a nap', message: 'I am curling up for a nap. See you soon. 💤' },
  { id: 'idle', icon: '🌿', label: 'Explore', note: 'Sniff around the garden', message: 'There is so much to sniff and explore! 🌿' },
];

export function PetPlayground({ pet, onPetChange, onActivityChange, activity }: Props) {
  const [message, setMessage] = useState('Welcome to the pet playground. What shall we do first?');
  const choose = (activity: PetActivity, response: string) => {
    onActivityChange(activity);
    if (activity === 'sleeping') onPetChange({ ...pet, mood: 'Sleepy' });
    else if (activity === 'running' || activity === 'playing') onPetChange({ ...pet, mood: 'Playful' });
    else if (activity === 'idle' || activity === 'bathing' || activity === 'eating' || activity === 'treating') onPetChange({ ...pet, mood: 'Curious' });
    setMessage(response);
  };

  return (
    <section className="pet-playground">
      <div className="pet-playground-scene">
        <div className="pet-playground-sign">🐾 {pet.name || 'Your pet'}’s corner</div>
        <PetActivityScene pet={pet} activity={activity}/>
      </div>
      <div className="pet-playground-copy">
        <span className="eyebrow">CARE, PLAY & LITTLE ADVENTURES</span>
        <h3>What should {pet.name || 'your pet'} do?</h3>
        <p>{message}</p>
      </div>
      <div className="pet-playground-actions">
        {ACTIVITIES.map(item => (
          <button type="button" key={item.id} onClick={() => choose(item.id, item.message)}>
            <span>{item.icon}</span><strong>{item.label}</strong><small>{item.note}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
