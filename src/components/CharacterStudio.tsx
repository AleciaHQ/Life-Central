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
const topStyles = ['Fitted tee', 'Tank top', 'Crop top', 'Blouse', 'Off-shoulder', 'Bodysuit', 'Hoodie', 'Jacket'];
const bottomStyles = ['Straight jeans', 'High-waisted jeans', 'Cargo pants', 'Joggers', 'Leggings', 'Shorts', 'Mini skirt', 'Long skirt'];
const shoeStyles = ['Sneakers', 'Boots', 'Sandals', 'Flats', 'Heels'];
const eyeColours = [{ label: 'Warm brown', value: '#4a3028' }, { label: 'Hazel', value: '#8b7547' }, { label: 'Green', value: '#52765a' }, { label: 'Blue', value: '#5e829e' }, { label: 'Grey', value: '#77818a' }, { label: 'Dark brown', value: '#2b1e1a' }];
const skinTones = ['#f2cdb3', '#dca987', '#bd8060', '#9b654d', '#704532', '#4b3028'];
const hairColours = ['#171316', '#35231f', '#70472f', '#a66b3e', '#d2a45e', '#b56e84', '#604c7a'];
const clothingColours = ['#d66d57', '#647f9b', '#805c83', '#4e8279', '#27364b', '#c77f91', '#d3aa75', '#26242d', '#f1e9de'];

export function CharacterStudio({ character, onChange, onSave }: Props) {
  const [tab, setTab] = useState('Face');
  const [expression, setExpression] = useState('neutral');
  const [dialogue, setDialogue] = useState('A little style refresh? Let’s make this character yours.');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [outfitName, setOutfitName] = useState('My look');
  const [savedOutfit, setSavedOutfit] = useState('');
  const [greetingIndex, setGreetingIndex] = useState(0);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
  }, []);

  const update = (key: keyof CharacterLook, value: string | boolean | SavedCharacterOutfit[]) => {
    onChange({ [key]: value } as Partial<CharacterLook>);
  };

  const greet = () => {
    const lines = [
      'Hey! Ready to see what we’re getting into today?',
      'Hehe! Let’s get moving!',
      'Looking good. Now, what are we doing next?',
      'One little change can make a whole new look.',
      'I’m here. Let’s make today count!'
    ];
    const line = lines[greetingIndex % lines.length];
    setGreetingIndex(value => value + 1);
    setDialogue(line);
    const canSpeak = voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window;
    setExpression(canSpeak ? 'speaking' : 'happy');
    if (canSpeak) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(line);
      utterance.rate = 1.02;
      utterance.pitch = 1.08;
      utterance.onend = () => setExpression('neutral');
      window.speechSynthesis.speak(utterance);
    }
  };

  const saveLook = () => {
    const next: SavedCharacterOutfit = {
      name: outfitName.trim() || 'My look',
      topStyle: character.topStyle || 'Fitted tee',
      bottomStyle: character.bottomStyle || 'Straight jeans',
      shoeStyle: character.shoeStyle || 'Sneakers',
      topColor: character.topColor || '#d66d57',
      bottomColor: character.bottomColor || '#27364b',
      shoeColor: character.shoeColor || '#f5eee5',
    };
    const saved = [...(character.savedOutfits || []).filter(item => item.name !== next.name), next];
    update('savedOutfits', saved);
    setSavedOutfit(next.name);
  };

  const loadLook = (name: string) => {
    const look = (character.savedOutfits || []).find(item => item.name === name);
    if (!look) return;
    onChange({ topStyle: look.topStyle, bottomStyle: look.bottomStyle, shoeStyle: look.shoeStyle, topColor: look.topColor, bottomColor: look.bottomColor, shoeColor: look.shoeColor });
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
        <div><span className="eyebrow">YOUR AVATAR, YOUR STYLE</span><h2>Character studio</h2><p>Build her feature by feature. Every layer updates in the live preview.</p></div>
        <button type="button" className="button button-plum" onClick={onSave}>Save character <span>✓</span></button>
      </div>
      <div className="hc-character-workspace">
        <section className="hc-character-preview panel">
          <div className="hc-character-preview-top"><span className="eyebrow">LIVE CHARACTER PREVIEW</span><span className="hc-live-dot">LIVE</span></div>
          <div className="hc-character-stage">
            <div className="hc-character-stage-halo"/>
            <CharacterFigure character={character} large expressionOverride={expression} onInteract={greet}/>
            <div className="hc-character-name"><strong>{character.name || 'Your character'}</strong><span>{character.gender} · animated companion</span></div>
          </div>
          <div className="hc-character-dialogue" aria-live="polite"><span>✦</span><p>{dialogue}</p></div>
          <div className="hc-character-expression-row"><span>Expression</span>{['neutral', 'happy', 'smiling', 'laughing', 'giggling', 'surprised', 'worried', 'sad', 'disappointed', 'frustrated', 'thinking', 'confident', 'excited', 'curious', 'sleeping', 'speaking'].map(item => <button type="button" key={item} className={expression === item ? 'selected' : ''} onClick={() => setExpression(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}</div>
          <div className="hc-character-interaction-row"><button type="button" className="button button-soft" onClick={greet}>Tap to interact <span>↗</span></button><button type="button" className={'hc-voice-toggle ' + (voiceEnabled ? 'enabled' : '')} onClick={() => setVoiceEnabled(value => !value)}>{voiceEnabled ? 'Voice on' : 'Voice off'} <span>{voiceEnabled ? '♫' : '⌁'}</span></button></div>
          <small className="hc-character-speech-note">Voice uses your browser’s built-in speech synthesis. No paid AI service is required.</small>
        </section>
        <section className="hc-character-editor panel">
          <div className="hc-character-tabs" role="tablist" aria-label="Character customisation categories">
            {['Face', 'Hair', 'Wardrobe', 'Body'].map(item => <button type="button" role="tab" aria-selected={tab === item} className={tab === item ? 'active' : ''} key={item} onClick={() => setTab(item)}>{item}</button>)}
          </div>
          {tab === 'Face' && <div className="hc-character-fields">
            <div className="hc-character-section-title"><strong>Facial features</strong><span>Shape the details</span></div>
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
            <div className="hc-character-section-title"><strong>Hair studio</strong><span>Change style and colour</span></div>
            {select('Hairstyle', hairStyles.includes(character.hair) ? character.hair : 'Braids', hairStyles, value => update('hair', value))}
            {palette('Hair colour', hairColours, character.hairColor, value => update('hairColor', value))}
            {colour('Custom hair colour', character.hairColor, value => update('hairColor', value))}
          </div>}
          {tab === 'Wardrobe' && <div className="hc-character-fields">
            <div className="hc-character-section-title"><strong>Mix and match</strong><span>Separate clothing layers</span></div>
            {select('Outfit palette', character.outfit || 'Everyday', ['Everyday', 'Campus', 'Work', 'Church', 'Gym', 'Sleepwear', 'Weekend', 'Denim', 'Floral', 'Evening', 'Cozy', 'Royal'], value => update('outfit', value))}
            {select('Top', character.topStyle || 'Fitted tee', topStyles, value => update('topStyle', value))}
            {colour('Top colour', character.topColor || '#d66d57', value => update('topColor', value))}
            {select('Bottom', character.bottomStyle || 'Straight jeans', bottomStyles, value => update('bottomStyle', value))}
            {colour('Bottom colour', character.bottomColor || '#27364b', value => update('bottomColor', value))}
            {select('Shoes', character.shoeStyle || 'Sneakers', shoeStyles, value => update('shoeStyle', value))}
            {colour('Shoe colour', character.shoeColor || '#f5eee5', value => update('shoeColor', value))}
            <div className="hc-character-saved-outfits"><input aria-label="Outfit name" value={outfitName} onChange={event => setOutfitName(event.target.value)} placeholder="Name this outfit"/><button type="button" className="button button-soft" onClick={saveLook}>Save outfit</button></div>
            {character.savedOutfits && character.savedOutfits.length > 0 && <label className="hc-character-field">Saved outfits<select value={savedOutfit} onChange={event => loadLook(event.target.value)}><option value="">Choose an outfit</option>{character.savedOutfits.map(item => <option key={item.name}>{item.name}</option>)}</select></label>}
            {palette('Quick colour', clothingColours, character.topColor || '#d66d57', value => update('topColor', value))}
          </div>}
          {tab === 'Body' && <div className="hc-character-fields">
            <div className="hc-character-section-title"><strong>Character profile</strong><span>Overall silhouette</span></div>
            {select('Character type', character.gender, ['Female', 'Male'], value => { onChange({ gender: value as CharacterLook['gender'] }); if (value === 'Male') update('facialHair', character.facialHair || 'None'); })}
            {select('Body shape', character.bodyShape || 'Athletic', ['Petite', 'Athletic', 'Curvy', 'Plus size'], value => update('bodyShape', value))}
            <label className="hc-character-field">Character name<input value={character.name} maxLength={24} onChange={event => update('name', event.target.value)}/></label>
            <p className="hc-character-hint">Your appearance is saved with the rest of your Home Central data on this device.</p>
          </div>}
        </section>
      </div>
    </section>
  );
}
