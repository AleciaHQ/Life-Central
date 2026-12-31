import chunk1 from './characterReferenceChunk1';
import chunk2 from './characterReferenceChunk2';
import chunk3 from './characterReferenceChunk3';

export const CHARACTER_REFERENCE_DATA_URL = 'data:image/webp;base64,' + chunk1 + chunk2 + chunk3;

/** Uses the supplied character image directly; no SVG reconstruction or proportion changes. */
export function CharacterArtwork({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <div className={'avatar-art reference-avatar' + (large ? ' avatar-large' : '')} aria-label={name + ' character artwork'}>
      <img
        className="character-reference-image"
        src={CHARACTER_REFERENCE_DATA_URL}
        alt={name + ' — supplied character reference artwork'}
        draggable={false}
      />
    </div>
  );
}
