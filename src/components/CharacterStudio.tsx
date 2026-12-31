import { useEffect, useState } from 'react';
import { CharacterFigure, type CharacterLook, type SavedCharacterOutfit } from './CharacterFigure';

type Props = {
  character: CharacterLook;
  onChange: (patch: Partial<CharacterLook>) => void;
  onSave: () => void;
};

const hairStyles = ['Natural curls', 'Afro', 'Locs', 'Braids', 'Twists', 'Bun', 'Ponytail', 'Straight long', 'Wavy long', 'Short bob'];
const faceShapes = ['Oval', 'Heart', 'Round', 'Angular'];
const eyeShapes = ['Almond', 'Round', 'Hooded', 'Upturned'];
const topStyles = ['Tank top', 'Crop top', 'Fitted tee', 'Oversized tee', 'Blouse', 'Off-shoulder', 'Bodysuit', 'Sweatshirt', 'Hoodie', 'Jacket'];
const bottomStyles = ['High-waisted jeans', 'Straight jeans', 'Cargo pants', 'Joggers', 'Leggings', 'Denim shorts', 'Casual shorts', 'Mini skirt', 'Long skirt'];
const shoeStyles = ['Slippers', 'Open-toe slides', 'Sandals', 'Sneakers', 'Boots', 'Flats', 'Heels', 'Barefoot'];
const eyeColours = [{ label: 'Warm brown', value: '#4a3028' }, { label: 'Hazel', value: '#8b7547' }, { label: 'Green', value: '#52765a' }, { label: 'Blue', value: '#5e829e' }, { label: 'Grey', value: '#77818a' }, { label: 'Dark brown', value: '#2b1e1a' }];
const skinTones = ['#f2cdb3', '#dca987', '#bd8060', '#9b654d', '#704532', '#4b3028'];
const hairColours = ['#171316', '#35231f', '#70472f', '#a66b3e', '#d2a45e', '#b56e84', '#604c7a'];
const clothingColours = ['#d76d58', '#647f9b', '#805c83', '#4e8279', '#27364b', '#c77f91', '#d3aa75', '#26242d', '#f1e9de'];
const expressions = ['neutral', 'happy', 'smiling', 'giggling', 'surprised', 'worried', 'sad', 'disappointed', 'frustrated', 'thinking', 'confident', 'excited', 'sleeping'];

export function CharacterStudio({ character, onChange, onSave }: Props) {
  const [tab, setTab] = useState('Face');
  const [expression, setExpression] = useState(character.expression || 'neutral');
  const [outfitName, setOutfitName] = useState('My look');
  const [savedOutfit, setSavedOutfit] = useState('');

  useEffect(() => {
    setExpression(character.expression || 'neutral');
  }, [character.expression]);

  const update = (key: keyof CharacterLook, value: string | boolean | SavedCharacterOutfit[]) => {
    onChange({ [key]: value } as Partial<CharacterLook>);
  };

  const changeExpression = (value: string) => {
    setExpression(value);
    onChange({ expression: value });
  };

  const cycleExpression = () => {
    const current = expressions.indexOf(expression);
    changeExpression(expressions[(current + 1) % expressions.length]);
  };

  const saveLook = () => {
    const next: SavedCharacterOutfit = {
      name: outfitName.trim() || 'My look',
      topStyle: character.topStyle || 'Fitted tee',
      bottomStyle: character.bottomStyle || 'Cargo pants',
      shoeStyle: character.shoeStyle || 'Slippers',
      topColor: character.topColor || '#d76d58',
      bottomColor: character.bottomColor || '#344b5f',
      shoeColor: character.shoeColor || '#f1e9dd',
      earrings: character.earrings || 'None',
      necklace: character.necklace || 'None',
      wristwear: character.wristwear || 'None',
      hairAccessory: character.hairAccessory || 'None',
      handbag: character.handbag || 'None',
      glasses: character.glasses || 'None',
    };
    const saved = [...(character.savedOutfits || []).filter(item => item.name !== next.name), next];
    update('savedOutfits', saved);
    setSavedOutfit(next.name);
  };

  const loadLook = (name: string) => {
    const look = (character.savedOutfits || []).find(item => item.name === name);
    if (!look) return;
    onChange({
      topStyle: look.topStyle,
      bottomStyle: look.bottomStyle,
      shoeStyle: look.shoeStyle,
      topColor: look.topColor,
      bottomColor: look.bottomColor,
      shoeColor: look.shoeColor,
      earrings: look.earrings || 'None',
      necklace: look.necklace || 'None',
      wristwear: look.wristwear || 'None',
      hairAccessory: look.hairAccessory || 'None',
      handbag: look.handbag || 'None',
      glasses: look.glasses || 'None',
    });
    setSavedOutfit(name);
  };

  const select = (label: string, value: string, options: string[], onValue: (value: string) => void) => (
    <label className="hc-character-field">{label}<select value={value} onChange={event => onValue(event.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></label>
  );

  const colour = (label: string, value: string, onValue: (value: string) => void) => (
    <label className="hc-character-colour"><span>{label}</span><input type="color" value={value} onChange={event => onValue(event.target.value)}/></label>
  );

  const palette = (label: string, values: string[], current: string, onValue: (value: string) => void) => (
    <div className="hc-character-palette"><span>{label}</span><div>{values.map(value => <button type="button" key={value} className={current.toLowerCase() === value.toLowerCase() ? 'selected' : ''} style={{ background: value }} aria-label={label + ' ' + value} onClick={() => onValue(value)}/>)}</div></div>
  );

  return (
    <section className="hc-character-studio">
      <div className="hc-character-studio-heading">
        <div><span className="eyebrow">YOUR AVATAR, YOUR STYLE</span><h2>Character studio</h2><p>A clean animated-series character with a live, layered wardrobe and face editor.</p></div>
        <button type="button" className="button button-plum" onClick={onSave}>Save character <span>✓</span></button>
      </div>
      <div className="hc-character-workspace">
        <section className="hc-character-preview panel">
          <div className="hc-character-preview-top"><span className="eyebrow">LIVE CHARACTER PREVIEW</span><span className="hc-live-dot">LIVE</span></div>
          <div className="hc-character-stage">
            <div className="hc-character-stage-halo"/>
            <button type="button" className="hc-character-figure-button" onClick={cycleExpression} aria-label="Tap your character to change her expression">
              <CharacterFigure character={character} large expressionOverride={expression}/>
            </button>
            <div className="hc-character-name"><strong>{character.name || 'Your character'}</strong><span>{character.gender} · animated character</span></div>
          </div>
          <div className="hc-character-expression-row"><span>Expression</span>{expressions.map(item => <button type="button" key={item} className={expression === item ? 'selected' : ''} onClick={() => changeExpression(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}</div>
          <p className="hc-character-expression-note">Tap the character or choose an expression. No voice or dialogue is used.</p>
        </section>
        <section className="hc-character-editor panel">
          <div className="hc-character-tabs" role="tablist" aria-label="Character customisation categories">
            {['Face', 'Hair', 'Wardrobe', 'Jewellery', 'Body'].map(item => <button type="button" role="tab" aria-selected={tab === item} className={tab === item ? 'active' : ''} key={item} onClick={() => setTab(item)}>{item}</button>)}
          </div>
          {tab === 'Face' && <div className="hc-character-fields">
            <div className="hc-character-section-title"><strong>Facial features</strong><span>Small changes, your own look</span></div>
            {select('Face shape', character.faceShape || 'Oval', faceShapes, value => update('faceShape', value))}
            {select('Eye shape', character.eyeShape || 'Almond', eyeShapes, value => update('eyeShape', value))}
            {select('Eye colour', eyeColours.find(item => item.value === (character.eyeColor || '#4a3028'))?.label || 'Warm brown', eyeColours.map(item => item.label), value => update('eyeColor', eyeColours.find(item => item.label === value)?.value || '#4a3028'))}
            {select('Eyebrow shape', character.browShape || 'Soft', ['Soft', 'Arched', 'Straight', 'Bold'], value => update('browShape', value))}
            {select('Nose shape', character.noseShape || 'Soft', ['Soft', 'Defined', 'Button'], value => update('noseShape', value))}
            {select('Lip shape', character.lipShape || 'Natural', ['Natural', 'Full', 'Defined'], value => update('lipShape', value))}
            {palette('Skin tone', skinTones, character.skin, value => update('skin', value))}
            <label className="hc-character-check"><input type="checkbox" checked={!!character.freckles} onChange={event => update('freckles', event.target.checked)}/> Add subtle freckles</label>
            {select('Makeup', character.makeup || 'None', ['None', 'Soft glam'], value => update('makeup', value))}
            {character.gender === 'Male' && select('Facial hair', character.facialHair || 'None', ['None', 'Short beard'], value => update('facialHair', value))}
          </div>}
          {tab === 'Hair' && <div className="hc-character-fields">
            <div className="hc-character-section-title"><strong>Hair studio</strong><span>Every texture has its own drawing</span></div>
            {select('Hairstyle', hairStyles.includes(character.hair) ? character.hair : 'Braids', hairStyles, value => update('hair', value))}
            {palette('Hair colour', hairColours, character.hairColor, value => update('hairColor', value))}
            {colour('Custom hair colour', character.hairColor, value => update('hairColor', value))}
            <p className="hc-character-hint">Locs are drawn as individual rope-like sections; braids use plaited strands; twists use rope twists; natural curls and afro have different curl patterns.</p>
          </div>}
          {tab === 'Wardrobe' && <div className="hc-character-fields">
            <div className="hc-character-section-title"><strong>Build the outfit</strong><span>Each garment is a separate layer</span></div>
            {select('Outfit colour theme', character.outfit || 'Everyday', ['Everyday', 'Campus', 'Work', 'Church', 'Gym', 'Sleepwear', 'Weekend', 'Denim', 'Floral', 'Evening', 'Cozy', 'Royal'], value => update('outfit', value))}
            {select('Top / garment', character.topStyle || 'Fitted tee', topStyles, value => update('topStyle', value))}
            {colour('Top colour', character.topColor || '#d76d58', value => update('topColor', value))}
            {select('Bottom / garment', character.bottomStyle || 'Cargo pants', bottomStyles, value => update('bottomStyle', value))}
            {colour('Bottom colour', character.bottomColor || '#344b5f', value => update('bottomColor', value))}
            {select('Footwear', character.shoeStyle || 'Slippers', shoeStyles, value => update('shoeStyle', value))}
            {colour('Footwear colour', character.shoeColor || '#f1e9dd', value => update('shoeColor', value))}
            <p className="hc-character-hint">Slippers, slides, sandals and barefoot styles leave the toes visible. Boots, sneakers, flats and heels cover the foot.</p>
            <div className="hc-character-saved-outfits"><input aria-label="Outfit name" value={outfitName} onChange={event => setOutfitName(event.target.value)} placeholder="Name this outfit"/><button type="button" className="button button-soft" onClick={saveLook}>Save outfit</button></div>
            {character.savedOutfits && character.savedOutfits.length > 0 && <label className="hc-character-field">Saved outfits<select value={savedOutfit} onChange={event => loadLook(event.target.value)}><option value="">Choose an outfit</option>{character.savedOutfits.map(item => <option key={item.name}>{item.name}</option>)}</select></label>}
            {palette('Quick garment colour', clothingColours, character.topColor || '#d76d58', value => update('topColor', value))}
          </div>}
          {tab === 'Jewellery' && <div className="hc-character-fields">
            <div className="hc-character-section-title"><strong>Accessories and jewellery</strong><span>Layer pieces independently</span></div>
            {select('Earrings', character.earrings || 'Gold hoops', ['None', 'Gold hoops', 'Studs', 'Drops'], value => update('earrings', value))}
            {select('Necklace', character.necklace || 'Fine chain', ['None', 'Fine chain', 'Pendant', 'Layered'], value => update('necklace', value))}
            {select('Wrist jewellery', character.wristwear || 'None', ['None', 'Bracelet', 'Bangles', 'Watch'], value => update('wristwear', value))}
            {select('Hair accessory', character.hairAccessory || 'None', ['None', 'Headband', 'Clips', 'Scarf'], value => update('hairAccessory', value))}
            {select('Glasses', character.glasses || 'None', ['None', 'Glasses'], value => update('glasses', value))}
            {select('Bag', character.handbag || 'None', ['None', 'Shoulder bag', 'Backpack'], value => update('handbag', value))}
          </div>}
          {tab === 'Body' && <div className="hc-character-fields">
            <div className="hc-character-section-title"><strong>Character profile</strong><span>Keep the silhouette consistent</span></div>
            {select('Character type', character.gender, ['Female', 'Male'], value => onChange({ gender: value as CharacterLook['gender'] }))}
            {select('Body shape', character.bodyShape || 'Athletic', ['Petite', 'Athletic', 'Curvy', 'Plus size'], value => update('bodyShape', value))}
            <label className="hc-character-field">Character name<input value={character.name} maxLength={24} onChange={event => update('name', event.target.value)}/></label>
            <p className="hc-character-hint">Your character appearance and saved outfits are retained with your existing Home Central data.</p>
          </div>}
        </section>
      </div>
    </section>
  );
}
