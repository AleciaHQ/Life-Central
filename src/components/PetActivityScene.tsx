import { PetArtwork } from './PetArtwork';
import { getPetCare, type PetKind } from './petCare';

export type PetActivity = 'idle' | 'playing' | 'running' | 'bathing' | 'eating' | 'treating' | 'sleeping';
type PetProfile = {
  type: PetKind;
  name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string;
  body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long';
  pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string;
};
type Props = { pet: PetProfile; activity: PetActivity; compact?: boolean };

export function PetActivityScene({ pet, activity, compact = false }: Props) {
  const care = getPetCare(pet.type);
  const habitatClass = 'pet-habitat-' + care.habitat;
  return (
    <div className={'pet-scene pet-scene-' + activity + ' ' + habitatClass + (compact ? ' pet-scene-compact' : '')} data-activity={activity} data-pet-type={pet.type}>
      <div className="pet-scene-backdrop" aria-hidden="true">
        {care.habitat === 'aquarium' ? <>
          <span className="aquarium-glass-edge"/>
          <span className="aquarium-gravel"/>
          <span className="aquarium-plant plant-left"/>
          <span className="aquarium-plant plant-right"/>
          <span className="aquarium-bubble bubble-one"/>
          <span className="aquarium-bubble bubble-two"/>
          <span className="aquarium-bubble bubble-three"/>
        </> : care.habitat === 'cage' ? <>
          <span className="small-pet-bedding"/>
          <span className="cage-bar bar-one"/><span className="cage-bar bar-two"/><span className="cage-bar bar-three"/>
          <span className="small-pet-hideout"/>
          {pet.type === 'Hamster' && <span className="hamster-wheel"/>}
        </> : care.habitat === 'turtle' ? <>
          <span className="turtle-habitat-ground"/>
          <span className="turtle-basking-rock"/>
          <span className="turtle-habitat-plant"/>
          <span className="turtle-water-pool"/>
          <span className="turtle-heat-glow"/>
        </> : care.habitat === 'aviary' ? <>
          <span className="aviary-perch"/>
          <span className="aviary-branch"/>
          <span className="aviary-leaf leaf-a"/>
          <span className="aviary-leaf leaf-b"/>
          <span className="aviary-bar bar-a"/><span className="aviary-bar bar-b"/>
        </> : <>
          <span className="pet-scene-sun"/>
          <span className="pet-scene-ground"/>
          <span className="pet-scene-leaf leaf-one"/>
          <span className="pet-scene-leaf leaf-two"/>
          {care.habitat === 'room' && <span className="cat-window"/>}
        </>}
      </div>
      {activity === 'running' && (pet.type === 'Dog' || pet.type === 'Cat') && <div className="pet-scene-prop pet-scene-ball" aria-label={pet.type === 'Cat' ? 'A soft ball for the cat to chase' : 'A ball for fetch'}><span/></div>}
      {activity === 'playing' && <div className="pet-scene-prop pet-scene-toy" aria-label={care.toyName}><span>{care.toyEmoji}</span><small>{care.toyName}</small></div>}
      {activity === 'eating' && (pet.type === 'Cat' ? <div className="pet-scene-prop pet-scene-food pet-food-bowl" aria-label="A bowl of cat food"><span className="bowl-kibble"><i/><i/><i/><i/><i/></span><small>Cat food</small></div> : <div className="pet-scene-prop pet-scene-food" aria-label={care.foodName}><span>{care.foodEmoji}</span><small>{care.foodShort}</small></div>)}
      {activity === 'treating' && <div className="pet-scene-prop pet-scene-treat" aria-label={care.treatName}><span>{care.treatEmoji}</span><small>{care.treatShort}</small></div>}
      {activity === 'bathing' && <div className={'pet-scene-bath ' + (pet.type === 'Bird' ? 'pet-mist-bath' : '')} aria-label={care.careName}><span className="bath-water"/><i className="bath-tap"/><b className="bath-bubble bubble-a"/><b className="bath-bubble bubble-b"/><b className="bath-bubble bubble-c"/></div>}
      {activity === 'sleeping' && <div className={'pet-scene-bed ' + (pet.type === 'Turtle' ? 'turtle-rest-rock' : pet.type === 'Fish' ? 'fish-rest-plants' : '')} aria-label={care.restName}><span className="bed-pillow"/><span className="bed-blanket"/><span className="bed-fold"/></div>}
      <div className="pet-scene-animal">
        <PetArtwork pet={activity === 'sleeping' ? { ...pet, mood: 'Sleepy' } : pet}/>
      </div>
      {activity === 'eating' && <div className="pet-scene-caption">{care.foodEmoji} {care.foodName}</div>}
      {activity === 'treating' && <div className="pet-scene-caption">{care.treatEmoji} {care.treatName}</div>}
      {activity === 'bathing' && <div className="pet-scene-caption">🫧 {care.careName}</div>}
      {activity === 'sleeping' && <div className="pet-scene-caption">💤 {care.restName}</div>}
      {activity === 'playing' && <div className="pet-scene-caption">✨ {care.toyName}</div>}
    </div>
  );
}
