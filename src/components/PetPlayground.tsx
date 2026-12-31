import { useState } from 'react';
import { PetActivityScene, type PetActivity } from './PetActivityScene';
export type { PetActivity } from './PetActivityScene';
import { getPetCare, type PetKind } from './petCare';

type PetProfile = {
  type: PetKind; name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string;
  body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long';
  pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string;
};
type Props = {
  pet: PetProfile; onPetChange: (pet: PetProfile) => void;
  onActivityChange: (activity: PetActivity) => void; activity: PetActivity;
};

export function PetPlayground({ pet, onPetChange, onActivityChange, activity }: Props) {
  const care = getPetCare(pet.type);
  const [message, setMessage] = useState('Welcome home. Choose something lovely for your pet to do.');
  const choose = (nextActivity: PetActivity, response: string) => {
    onActivityChange(nextActivity);
    if (nextActivity === 'sleeping') onPetChange({ ...pet, mood: 'Sleepy' });
    else if (nextActivity === 'playing' || nextActivity === 'running') onPetChange({ ...pet, mood: 'Playful' });
    else onPetChange({ ...pet, mood: 'Curious' });
    setMessage(response);
  };

  return (
    <section className="pet-playground">
      <div className="pet-playground-scene">
        <div className="pet-playground-sign">🐾 {pet.name || 'Your pet'}’s home</div>
        <PetActivityScene pet={pet} activity={activity}/>
      </div>
      <div className="pet-playground-copy">
        <span className="eyebrow">A LITTLE HOME FOR YOUR PET</span>
        <h3>What should {pet.name || 'your pet'} do?</h3>
        <p>{message}</p>
      </div>
      <div className="pet-playground-actions">
        {care.actions.map(item => (
          <button type="button" key={item.label} className={activity === item.id ? 'active' : ''} onClick={() => choose(item.id, item.message)}>
            <span>{item.icon}</span><strong>{item.label}</strong><small>{item.note}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
