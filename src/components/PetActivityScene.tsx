import { PetArtwork } from './PetArtwork';

export type PetActivity = 'idle' | 'playing' | 'running' | 'bathing' | 'eating' | 'treating' | 'sleeping';
type PetProfile = {
  type: 'Dog' | 'Cat' | 'Rabbit' | 'Hamster' | 'Guinea pig' | 'Bird' | 'Turtle' | 'Fish';
  name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string;
  body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long';
  pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string;
};
type Props = { pet: PetProfile; activity: PetActivity; compact?: boolean };

export function PetActivityScene({ pet, activity, compact = false }: Props) {
  return (
    <div className={'pet-scene pet-scene-' + activity + (compact ? ' pet-scene-compact' : '')} data-activity={activity}>
      <div className="pet-scene-backdrop" aria-hidden="true">
        <span className="pet-scene-sun"/>
        <span className="pet-scene-ground"/>
        <span className="pet-scene-leaf leaf-one"/>
        <span className="pet-scene-leaf leaf-two"/>
      </div>
      {activity === 'running' && <div className="pet-scene-prop pet-scene-ball" aria-label="A bright ball for fetch"><span/></div>}
      {activity === 'playing' && <div className="pet-scene-prop pet-scene-toy" aria-label="A plush toy">🧸</div>}
      {activity === 'eating' && <div className="pet-scene-prop pet-scene-bowl" aria-label="A bowl of pet food"><span className="bowl-food">● ● ●</span><i/></div>}
      {activity === 'treating' && <div className="pet-scene-prop pet-scene-treat" aria-label="A pet treat"><span>🦴</span><small>Treat time</small></div>}
      {activity === 'bathing' && <div className="pet-scene-bath" aria-label="A little pet bath"><span className="bath-water"/><i className="bath-tap"/><b className="bath-bubble bubble-a"/><b className="bath-bubble bubble-b"/><b className="bath-bubble bubble-c"/></div>}
      {activity === 'sleeping' && <div className="pet-scene-bed" aria-label="A soft blanket and pillow for nap time"><span className="bed-pillow"/><span className="bed-blanket"/><span className="bed-fold"/></div>}
      <div className="pet-scene-animal">
        <PetArtwork pet={activity === 'sleeping' ? { ...pet, mood: 'Sleepy' } : pet}/>
      </div>
      {activity === 'eating' && <div className="pet-scene-caption">🥣 Enjoying a meal</div>}
      {activity === 'treating' && <div className="pet-scene-caption">⭐ A tasty little treat</div>}
      {activity === 'bathing' && <div className="pet-scene-caption">🫧 Bubbles and bath time</div>}
      {activity === 'sleeping' && <div className="pet-scene-caption">💤 Curled up on a blanket</div>}
    </div>
  );
}
