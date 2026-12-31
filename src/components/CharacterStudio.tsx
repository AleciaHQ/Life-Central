import { useEffect, useState } from 'react';
import { CharacterFigure, type CharacterLook, type SavedCharacterOutfit } from './CharacterFigure';

type Props = {
  character: CharacterLook;
  onChange: (patch: Partial<CharacterLook>) => void;
  onSave: () => void;
};

const categories = [
  ['Face', '◉'], ['Skin', '◌'], ['Eyes', '◎'], ['Eyebrows', '⌁'], ['Hair', '〰'],
  ['Makeup', '✧'], ['Tops', '▤'], ['Bottoms', '▥'], ['Dresses', '♧'], ['Shoes', '⌑'],
  ['Earrings', '◇'], ['Jewellery', '✦'], ['Accessories', '⌕'], ['Expressions', '☺'], ['Body', '♙'], ['Outfits', '▣'],
] as const;

const faceShapes = ['Oval', 'Heart', 'Round', 'Angular'];
const eyeShapes = ['Almond', 'Round', 'Hooded', 'Upturned'];
const browShapes = ['Soft', 'Arched', 'Straight', 'Bold'];
const hairStyles = ['Long loose', 'Wavy long', 'Side part', 'Natural curls', 'Afro', 'Locs', 'Braids', 'Twists', 'Ponytail', 'Bun', 'Short bob'];
const topStyles = ['Fitted tee', 'Baby tee', 'Fitted tank', 'Tank top', 'Crop top', 'Graphic tee', 'Off-shoulder', 'Blouse', 'Bodysuit', 'Hoodie', 'Checked jacket', 'Denim jacket', 'Oversized tee'];
const bottomStyles = ['Straight-leg jeans', 'Mom jeans', 'Wide-leg trousers', 'Cargo trousers', 'Leggings', 'Joggers', 'Denim shorts', 'High-waisted shorts', 'Mini skirt', 'Midi skirt'];
const dressStyles = ['None', 'Mini dress', 'Midi dress', 'Maxi dress', 'Wrap dress'];
const shoeStyles = ['Sneakers', 'Boots', 'Sandals', 'Heels', 'Flats'];
const skinTones = ['#f2cdb3', '#e5b99a', '#d3a081', '#bd8060', '#9b654d', '#704532', '#4b3028'];
const hairColours = ['#171316', '#35231f', '#70472f', '#a66b3e', '#d2a45e', '#b56e84', '#604c7a'];
const eyeColours = ['#382923', '#6c5239', '#66845f', '#608ba2', '#777c86'];
const clothingColours = ['#279052', '#d76d58', '#6687a9', '#805c83', '#4e8279', '#27364b', '#c77f91', '#d3aa75', '#26242d', '#f1e9de'];
const expressions = ['neutral', 'smiling', 'happy', 'laughing', 'giggling', 'speaking', 'surprised', 'worried', 'sad', 'disappointed', 'frustrated', 'thinking', 'confident', 'excited', 'sleeping'];
const poses = ['Relaxed', 'Wave', 'Hands on hips', 'Arms raised'];

const titleCase = (value: string) => value.replace(/\b\w/g, letter => letter.toUpperCase());

export function CharacterStudio({ character, onChange, onSave }: Props) {
  const [category, setCategory] = useState('Face');
  const [angle, setAngle] = useState(0);
  const [pose, setPose] = useState(character.pose || 'Relaxed');
  const [expression, setExpression] = useState(character.expression || 'smiling');
  const [turning, setTurning] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [dialogue, setDialogue] = useState('Tap your character to see her react.');
  const [outfitName, setOutfitName] = useState('My everyday look');
  const [selectedOutfit, setSelectedOutfit] = useState('');

  useEffect(() => {
    if (!turning) return undefined;
    const timer = window.setInterval(() => setAngle(value => (value + 45) % 360), 260);
    return () => window.clearInterval(timer);
  }, [turning]);

  useEffect(() => {
    setExpression(character.expression || 'smiling');
    setPose(character.pose || 'Relaxed');
  }, [character.expression, character.pose]);

  const update = (key: keyof CharacterLook, value: string | boolean | SavedCharacterOutfit[]) => {
    onChange({ [key]: value } as Partial<CharacterLook>);
  };

  const updateExpression = (value: string) => {
    setExpression(value);
    onChange({ expression: value });
  };

  const updatePose = (value: string) => {
    setPose(value);
    onChange({ pose: value });
  };

  const talk = (line: string) => {
    setDialogue(line);
    if (!audioEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    updateExpression('speaking');
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.rate = 0.96;
    utterance.pitch = 1.08;
    utterance.onend = () => updateExpression('smiling');
    window.speechSynthesis.speak(utterance);
  };

  const reactToTap = () => {
    const next = expressions[(expressions.indexOf(expression) + 1) % expressions.length];
    updateExpression(next);
    updatePose(next === 'excited' || next === 'happy' ? 'Wave' : 'Relaxed');
    const lines = ["Hey girl! Ready for today?", "You're back! Hehe.", "Come on, let's make today count!"];
    talk(lines[Math.floor(Math.random() * lines.length)]);
  };

  const saveLook = () => {
    const look: SavedCharacterOutfit = {
      name: outfitName.trim() || 'My outfit',
      topStyle: character.topStyle || 'Fitted tee',
      bottomStyle: character.bottomStyle || 'Straight-leg jeans',
      shoeStyle: character.shoeStyle || 'Sneakers',
      topColor: character.topColor || '#279052',
      bottomColor: character.bottomColor || '#3d5f83',
      shoeColor: character.shoeColor || '#f0eee7',
      dressStyle: character.dressStyle || 'None',
      hair: character.hair || 'Long loose',
      hairColor: character.hairColor || '#171719',
      earrings: character.earrings || 'None',
      necklace: character.necklace || 'None',
      wristwear: character.wristwear || 'None',
      handbag: character.handbag || 'None',
      glasses: character.glasses || 'None',
    };
    const saved = [...(character.savedOutfits || []).filter(item => item.name !== look.name), look];
    update('savedOutfits', saved);
    setSelectedOutfit(look.name);
    setDialogue('Outfit saved. Looking good!');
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
      dressStyle: look.dressStyle || 'None',
      hair: look.hair || character.hair,
      hairColor: look.hairColor || character.hairColor,
      earrings: look.earrings || 'None',
      necklace: look.necklace || 'None',
      wristwear: look.wristwear || 'None',
      handbag: look.handbag || 'None',
      glasses: look.glasses || 'None',
    });
    setSelectedOutfit(name);
    setDialogue('Your saved outfit is back on.');
  };

  const selectField = (label: string, key: keyof CharacterLook, value: string, options: string[]) => (
    <label className="hc-premium-field">
      <span>{label}</span>
      <select value={value} onChange={event => update(key, event.target.value)}>
        {options.map(option => <option key={option}>{option}</option>)}
      </select>
    </label>
  );

  const colourField = (label: string, key: keyof CharacterLook, value: string) => (
    <label className="hc-premium-colour">
      <span>{label}</span>
      <input type="color" value={value} onChange={event => update(key, event.target.value)}/>
      <small>{value.toUpperCase()}</small>
    </label>
  );

  const swatches = (label: string, key: keyof CharacterLook, values: string[], value: string) => (
    <div className="hc-premium-swatch-block">
      <span className="hc-premium-option-label">{label}</span>
      <div className="hc-premium-swatches">
        {values.map(item => <button type="button" key={item} className={value.toLowerCase() === item.toLowerCase() ? 'active' : ''} style={{ background: item }} aria-label={label + ' ' + item} onClick={() => update(key, item)}/>)}
      </div>
    </div>
  );

  const optionCards = (key: keyof CharacterLook, options: string[], value: string, label: string) => (
    <div className="hc-premium-option-grid" role="group" aria-label={label}>
      {options.map(option => <button type="button" key={option} className={value === option ? 'hc-premium-option selected' : 'hc-premium-option'} onClick={() => update(key, option)}>
        <span className="hc-premium-option-art">{option.split(/\s+/).map(part => part[0]).join('').slice(0,2)}</span>
        <span>{option}</span>
        {value === option && <i>✓</i>}
      </button>)}
    </div>
  );

  const renderOptions = () => {
    switch (category) {
      case 'Face':
        return <>{selectField('Face shape', 'faceShape', character.faceShape || 'Oval', faceShapes)}{selectField('Nose shape', 'noseShape', character.noseShape || 'Soft', ['Soft', 'Defined', 'Button'])}{selectField('Lip shape', 'lipShape', character.lipShape || 'Natural', ['Natural', 'Full', 'Defined'])}<label className="hc-premium-check"><input type="checkbox" checked={!!character.freckles} onChange={event => update('freckles', event.target.checked)}/> Freckles</label></>;
      case 'Skin':
        return <>{swatches('Skin tone', 'skin', skinTones, character.skin || '#9b654d')}{colourField('Custom skin colour', 'skin', character.skin || '#9b654d')}</>;
      case 'Eyes':
        return <>{selectField('Eye shape', 'eyeShape', character.eyeShape || 'Almond', eyeShapes)}{swatches('Eye colour', 'eyeColor', eyeColours, character.eyeColor || '#382923')}</>;
      case 'Eyebrows':
        return <>{selectField('Eyebrow shape', 'browShape', character.browShape || 'Soft', browShapes)}<p className="hc-premium-hint">Brow shape changes the expression line above each eye.</p></>;
      case 'Hair':
        return <>{optionCards('hair', hairStyles, character.hair || 'Long loose', 'Hairstyle')}{swatches('Hair colour', 'hairColor', hairColours, character.hairColor || '#171719')}{colourField('Custom hair colour', 'hairColor', character.hairColor || '#171719')}</>;
      case 'Makeup':
        return <>{selectField('Makeup look', 'makeup', character.makeup || 'None', ['None', 'Natural', 'Soft glam', 'Evening'])}<p className="hc-premium-hint">Makeup is a light accent on the eye and cheek area, not a face replacement.</p></>;
      case 'Tops':
        return <>{optionCards('topStyle', topStyles, character.topStyle || 'Fitted tee', 'Top style')}{swatches('Top colour', 'topColor', clothingColours, character.topColor || '#279052')}{colourField('Custom top colour', 'topColor', character.topColor || '#279052')}</>;
      case 'Bottoms':
        return <>{optionCards('bottomStyle', bottomStyles, character.bottomStyle || 'Straight-leg jeans', 'Bottom style')}{swatches('Bottom colour', 'bottomColor', clothingColours, character.bottomColor || '#3d5f83')}{colourField('Custom bottom colour', 'bottomColor', character.bottomColor || '#3d5f83')}</>;
      case 'Dresses':
        return <>{optionCards('dressStyle', dressStyles, character.dressStyle || 'None', 'Dress style')}{swatches('Dress colour', 'topColor', clothingColours, character.topColor || '#279052')}{colourField('Custom dress colour', 'topColor', character.topColor || '#279052')}</>;
      case 'Shoes':
        return <>{optionCards('shoeStyle', shoeStyles, character.shoeStyle || 'Sneakers', 'Footwear')}{swatches('Shoe colour', 'shoeColor', clothingColours, character.shoeColor || '#f0eee7')}{colourField('Custom shoe colour', 'shoeColor', character.shoeColor || '#f0eee7')}</>;
      case 'Earrings':
        return optionCards('earrings', ['None', 'Gold hoops', 'Studs', 'Drop earrings'], character.earrings || 'Gold hoops', 'Earrings');
      case 'Jewellery':
        return <>{selectField('Necklace', 'necklace', character.necklace || 'Fine chain', ['None', 'Fine chain', 'Pendant', 'Layered'])}{selectField('Wrist jewellery', 'wristwear', character.wristwear || 'None', ['None', 'Bracelet', 'Bangles', 'Watch'])}</>;
      case 'Accessories':
        return <>{selectField('Glasses', 'glasses', character.glasses || 'None', ['None', 'Glasses'])}{selectField('Hair accessory', 'hairAccessory', character.hairAccessory || 'None', ['None', 'Headband', 'Clips', 'Scarf'])}{selectField('Bag', 'handbag', character.handbag || 'None', ['None', 'Shoulder bag', 'Handbag', 'Backpack'])}</>;
      case 'Expressions':
        return <div className="hc-premium-option-grid" role="group" aria-label="Facial expressions">
          {expressions.map(item => <button type="button" key={item} className={expression === item ? 'hc-premium-option selected' : 'hc-premium-option'} onClick={() => updateExpression(item)}>
            <span className="hc-premium-option-art">{item === 'smiling' || item === 'happy' ? '☺' : item === 'sad' ? '☹' : item === 'surprised' ? '!' : item === 'thinking' ? '…' : item.slice(0,2).toUpperCase()}</span>
            <span>{titleCase(item)}</span>{expression === item && <i>✓</i>}
          </button>)}
        </div>;
      case 'Body':
        return <>{selectField('Character base', 'gender', character.gender || 'Female', ['Female', 'Male'])}{selectField('Body silhouette', 'bodyShape', character.bodyShape || 'Athletic', ['Petite', 'Athletic', 'Curvy', 'Plus size'])}{selectField('Pose', 'pose', pose, poses)}</>;
      case 'Outfits':
        return <>
          <label className="hc-premium-field"><span>Outfit name</span><input value={outfitName} onChange={event => setOutfitName(event.target.value)} placeholder="Name this look"/></label>
          <button type="button" className="button button-plum hc-premium-wide" onClick={saveLook}>Save current outfit</button>
          <label className="hc-premium-field"><span>Saved outfits</span><select value={selectedOutfit} onChange={event => loadLook(event.target.value)}><option value="">Choose a saved look</option>{(character.savedOutfits || []).map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
          {(character.savedOutfits || []).map(item => <button type="button" key={item.name} className="hc-premium-saved-look" onClick={() => loadLook(item.name)}><span>▣</span><strong>{item.name}</strong><small>Load outfit →</small></button>)}
        </>;
      default: return null;
    }
  };

  const currentDescription = category === 'Hair'
    ? 'Choose a hairstyle, then refine its colour.'
    : category === 'Tops' || category === 'Bottoms' || category === 'Dresses' || category === 'Shoes'
      ? 'Every piece is an individual SVG clothing layer.'
      : category === 'Expressions'
        ? 'Change the eyes, brows and mouth together.'
        : 'Select an option to update the character immediately.';

  return (
    <section className="hc-character-studio hc-premium-studio">
      <header className="hc-premium-heading">
        <div><span className="eyebrow">HOME CENTRAL · CHARACTER DESIGN</span><h2>Character studio</h2><p>Create your look, head to toe. Every selection updates the live character.</p></div>
        <button type="button" className="button button-plum" onClick={onSave}>Save character <span>✓</span></button>
      </header>

      <div className="hc-premium-workspace">
        <nav className="hc-premium-category-panel panel" aria-label="Customisation categories">
          <span className="hc-premium-panel-kicker">CUSTOMISE</span>
          {categories.map(([label, icon]) => <button type="button" key={label} className={category === label ? 'hc-premium-category active' : 'hc-premium-category'} onClick={() => setCategory(label)}>
            <span>{icon}</span><strong>{label}</strong>{category === label && <i>›</i>}
          </button>)}
        </nav>

        <section className="hc-premium-preview panel">
          <div className="hc-premium-preview-head"><div><span className="eyebrow">LIVE PREVIEW</span><strong>{character.name || 'Your character'}</strong></div><span className="hc-premium-live"><i/> LIVE</span></div>
          <div className="hc-premium-character-stage">
            <div className="hc-premium-stage-light"/>
            <button type="button" className="hc-premium-character-button" onClick={reactToTap} aria-label="Tap your character to trigger a reaction">
              <CharacterFigure character={character} large angle={angle} pose={pose} expressionOverride={expression}/>
            </button>
            <span className="hc-premium-ground-shadow"/>
          </div>
          <div className="hc-premium-turn-controls">
            <div className="hc-premium-angle-presets">
              {[['Front',0],['Side',90],['Back',180],['Other side',270]].map(([label,value]) => <button type="button" key={label} className={Math.round(angle/45)%8 === Number(value)/45 ? 'active' : ''} onClick={() => { setTurning(false); setAngle(Number(value)); }}>{label}</button>)}
            </div>
            <label className="hc-premium-angle-slider"><span>Turnaround</span><input type="range" min="0" max="360" step="45" value={angle} onChange={event => { setTurning(false); setAngle(Number(event.target.value)); }}/><strong>{angle}°</strong></label>
            <button type="button" className={turning ? 'hc-premium-turn-button active' : 'hc-premium-turn-button'} onClick={() => setTurning(value => !value)}>{turning ? 'Ⅱ Pause turn' : '↻ 360° turn'}</button>
          </div>
          <div className="hc-premium-reaction">
            <span className="hc-premium-reaction-face">✧</span><p>{dialogue}</p>
            <label><input type="checkbox" checked={audioEnabled} onChange={event => setAudioEnabled(event.target.checked)}/> Spoken reactions</label>
          </div>
          <div className="hc-premium-preview-actions">
            <label><span>Pose</span><select value={pose} onChange={event => updatePose(event.target.value)}>{poses.map(item => <option key={item}>{item}</option>)}</select></label>
            <label><span>Expression</span><select value={expression} onChange={event => updateExpression(event.target.value)}>{expressions.map(item => <option key={item}>{titleCase(item)}</option>)}</select></label>
          </div>
        </section>

        <aside className="hc-premium-item-panel panel">
          <div className="hc-premium-item-head"><span className="eyebrow">ITEM SELECTION</span><h3>{category}</h3><p>{currentDescription}</p></div>
          <div className="hc-premium-item-content">{renderOptions()}</div>
          <div className="hc-premium-item-foot"><small>Changes are saved with your Home Central character.</small></div>
        </aside>
      </div>
    </section>
  );
}
