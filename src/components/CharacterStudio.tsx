import { useEffect, useState } from 'react';
import { CharacterFigure, type CharacterLook } from './CharacterFigure';

type Props = {
  character: CharacterLook;
  onChange: (patch: Partial<CharacterLook>) => void;
  onSave: () => void;
};

const expressions = ['neutral', 'smiling', 'happy', 'giggling', 'surprised', 'worried', 'sad', 'disappointed', 'thinking', 'confident', 'sleeping'];
const skinTones = ['#f2cdb3', '#e5b99a', '#d3a081', '#bd8060', '#9b654d', '#704532', '#4b3028'];

export function CharacterStudio({ character, onChange, onSave }: Props) {
  const [expression, setExpression] = useState(character.expression || 'smiling');

  useEffect(() => {
    setExpression(character.expression || 'smiling');
  }, [character.expression]);

  const changeExpression = (value: string) => {
    setExpression(value);
    onChange({ expression: value });
  };

  const cycleExpression = () => {
    const current = expressions.indexOf(expression);
    changeExpression(expressions[(current + 1) % expressions.length]);
  };

  return (
    <section className="hc-character-studio hc-sketch-studio">
      <div className="hc-character-studio-heading">
        <div>
          <span className="eyebrow">YOUR CHARACTER</span>
          <h2>Character portrait</h2>
          <p>A loose, hand-drawn character based on your first Pinterest reference.</p>
        </div>
        <button type="button" className="button button-plum" onClick={onSave}>Save character <span>✓</span></button>
      </div>

      <div className="hc-character-workspace">
        <section className="hc-character-preview panel">
          <div className="hc-character-preview-top">
            <span className="eyebrow">LIVE PORTRAIT</span>
            <span className="hc-live-dot">LIVE</span>
          </div>
          <div className="hc-character-stage hc-sketch-stage">
            <div className="hc-character-stage-halo"/>
            <button type="button" className="hc-character-figure-button" onClick={cycleExpression} aria-label="Tap your character to cycle expressions">
              <CharacterFigure character={character} large expressionOverride={expression}/>
            </button>
            <div className="hc-character-name">
              <strong>{character.name || 'Your character'}</strong>
              <span>Hand-drawn character</span>
            </div>
          </div>
          <div className="hc-character-expression-row">
            <span>Expression</span>
            {expressions.map(item => (
              <button type="button" key={item} className={expression === item ? 'selected' : ''} onClick={() => changeExpression(item)}>
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
          <p className="hc-character-expression-note">Expressions only. No speech, dialogue, or voice.</p>
        </section>

        <section className="hc-character-editor panel hc-sketch-settings">
          <div className="hc-sketch-settings-heading">
            <span className="eyebrow">SIMPLE DETAILS</span>
            <h3>Make it yours</h3>
            <p>The long flowing hair, sunglasses, checked jacket and green top stay consistent with the reference.</p>
          </div>
          <label className="hc-character-field">
            Character name
            <input value={character.name || ''} maxLength={24} onChange={event => onChange({ name: event.target.value })}/>
          </label>
          <div className="hc-character-palette hc-sketch-skin-palette">
            <span>Skin tone</span>
            <div>
              {skinTones.map(value => (
                <button
                  type="button"
                  key={value}
                  className={(character.skin || '#9b654d').toLowerCase() === value.toLowerCase() ? 'selected' : ''}
                  style={{ background: value }}
                  aria-label={'Skin tone ' + value}
                  onClick={() => onChange({ skin: value })}
                />
              ))}
            </div>
          </div>
          <div className="hc-sketch-reference-note">
            <span aria-hidden="true">✎</span>
            <div>
              <strong>One signature look</strong>
              <p>No more outfit builder or dozens of clothing options. The character keeps the same sketch style and outfit throughout Home Central.</p>
            </div>
          </div>
          <button type="button" className="button button-soft hc-sketch-save-button" onClick={onSave}>Save these details</button>
        </section>
      </div>
    </section>
  );
}
