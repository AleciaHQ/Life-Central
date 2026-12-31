import { CharacterFigure, type CharacterLook } from './CharacterFigure';

const PEOPLE: Record<string, CharacterLook> = {
  marcus: { name: 'Marcus', gender: 'Male', skin: '#80513a', hair: 'Short', hairColor: '#211a19', outfit: 'Everyday', accessory: 'Watch', bodyShape: 'Athletic' },
  narnia: { name: 'Narnia', gender: 'Female', skin: '#925c43', hair: 'Locs', hairColor: '#171313', outfit: 'Work', accessory: 'Earrings', bodyShape: 'Curvy' },
  nazara: { name: 'Nazara', gender: 'Female', skin: '#704735', hair: 'Braids', hairColor: '#171313', outfit: 'Work', accessory: 'Glasses', bodyShape: 'Athletic' },
  zara: { name: 'Zara', gender: 'Female', skin: '#a76d51', hair: 'Natural curls', hairColor: '#211717', outfit: 'Weekend', accessory: 'Necklace', bodyShape: 'Petite' },
  simone: { name: 'Simone', gender: 'Female', skin: '#855139', hair: 'Ponytail', hairColor: '#211717', outfit: 'Work', accessory: 'Watch', bodyShape: 'Curvy' },
  talia: { name: 'Talia', gender: 'Female', skin: '#d49a78', hair: 'Braids', hairColor: '#30201b', outfit: 'Campus', accessory: 'Silver studs', bodyShape: 'Petite' },
  jayden: { name: 'Jayden', gender: 'Male', skin: '#88553d', hair: 'Short', hairColor: '#211917', outfit: 'Campus', accessory: 'Watch', bodyShape: 'Athletic' },
  imani: { name: 'Imani', gender: 'Female', skin: '#754831', hair: 'Afro', hairColor: '#171313', outfit: 'Campus', accessory: 'Earrings', bodyShape: 'Curvy' },
};

type Props = { personId: string; compact?: boolean; angle?: number };

export function PeoplePortrait({ personId, compact = false, angle = 0 }: Props) {
  const person = PEOPLE[personId] || PEOPLE.marcus;
  return (
    <span className={'people-portrait' + (compact ? ' people-portrait-compact' : '')}>
      <CharacterFigure character={person} angle={angle} pose="Relaxed" headOnly/>
    </span>
  );
}
