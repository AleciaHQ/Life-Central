import { useState } from 'react';

type Parish = {
  name: string;
  short: string;
  capital: string;
  path: string;
  label: [number, number];
  labelWidth: number;
};

const PARISHES: Parish[] = [
  { name: 'Hanover', short: 'Hanover', capital: 'Lucea', path: 'M24 128 L44 103 L66 100 L83 82 L115 86 L118 118 L86 139 L56 139 Z', label: [72, 112], labelWidth: 49 },
  { name: 'Westmoreland', short: 'Westmoreland', capital: 'Savanna-la-Mar', path: 'M24 128 L56 139 L86 139 L118 118 L127 151 L101 175 L71 163 L50 157 Z', label: [72, 151], labelWidth: 72 },
  { name: 'Saint James', short: 'St. James', capital: 'Montego Bay', path: 'M83 82 L115 86 L151 73 L176 90 L164 124 L118 118 Z', label: [131, 101], labelWidth: 43 },
  { name: 'Saint Elizabeth', short: 'St. Elizabeth', capital: 'Black River', path: 'M118 118 L164 124 L188 159 L163 180 L127 151 Z', label: [151, 151], labelWidth: 54 },
  { name: 'Trelawny', short: 'Trelawny', capital: 'Falmouth', path: 'M151 73 L201 66 L227 81 L220 115 L176 130 L164 124 L176 90 Z', label: [190, 95], labelWidth: 47 },
  { name: 'Manchester', short: 'Manchester', capital: 'Mandeville', path: 'M164 124 L176 130 L220 115 L248 143 L225 177 L188 159 Z', label: [207, 149], labelWidth: 58 },
  { name: 'Saint Ann', short: 'St. Ann', capital: "St. Ann's Bay", path: 'M201 66 L255 58 L285 74 L278 109 L220 115 L227 81 Z', label: [247, 88], labelWidth: 39 },
  { name: 'Clarendon', short: 'Clarendon', capital: 'May Pen', path: 'M220 115 L278 109 L307 143 L288 179 L248 186 L225 177 L248 143 Z', label: [267, 151], labelWidth: 50 },
  { name: 'Saint Mary', short: 'St. Mary', capital: 'Port Maria', path: 'M255 58 L310 50 L339 65 L334 100 L278 109 L285 74 Z', label: [302, 79], labelWidth: 39 },
  { name: 'Saint Catherine', short: 'St. Catherine', capital: 'Spanish Town', path: 'M278 109 L334 100 L372 124 L361 153 L307 143 L288 179 Z', label: [327, 133], labelWidth: 56 },
  { name: 'Portland', short: 'Portland', capital: 'Port Antonio', path: 'M310 50 L365 54 L410 55 L442 63 L474 69 L508 85 L534 85 L565 101 L591 103 L620 119 L656 127 L669 140 L648 151 L624 143 L603 129 L575 132 L553 119 L524 121 L500 108 L474 116 L442 104 L410 112 L372 124 L334 100 L339 65 Z', label: [481, 92], labelWidth: 48 },
  { name: 'Saint Andrew', short: 'St. Andrew', capital: 'Half-Way Tree', path: 'M361 153 L372 124 L410 112 L442 104 L474 116 L500 137 L487 164 L461 178 L449 194 L421 180 L400 196 L372 184 Z', label: [419, 151], labelWidth: 50 },
  { name: 'Kingston', short: 'Kingston', capital: 'Kingston', path: 'M461 178 L487 164 L500 176 L489 190 L469 194 Z', label: [490, 211], labelWidth: 48 },
  { name: 'Saint Thomas', short: 'St. Thomas', capital: 'Morant Bay', path: 'M474 116 L500 108 L524 121 L553 119 L575 132 L603 129 L624 143 L648 151 L624 156 L602 172 L575 166 L553 183 L524 176 L500 189 L487 164 L500 137 Z', label: [566, 151], labelWidth: 46 },
];

type Props = {
  currentParish: string;
  currentTown: string;
  onClose: () => void;
  onSelect: (parish: string, town: string) => void;
};

const islandOutline = 'M24 128 L44 103 L66 100 L83 82 L115 86 L151 73 L201 66 L255 58 L310 50 L365 54 L410 55 L442 63 L474 69 L508 85 L534 85 L565 101 L591 103 L620 119 L656 127 L669 140 L648 151 L624 156 L602 172 L575 166 L553 183 L524 176 L500 189 L474 180 L449 194 L421 180 L400 196 L372 184 L361 153 L307 143 L288 179 L248 186 L225 177 L188 159 L163 180 L127 151 L101 175 L71 163 L50 157 Z';

export function JamaicaParishMap({ currentParish, currentTown, onClose, onSelect }: Props) {
  const [selected, setSelected] = useState(() => PARISHES.find(item => item.name === currentParish) || PARISHES[12]);
  const [town, setTown] = useState(currentTown || selected.capital);

  const chooseParish = (parish: Parish) => {
    setSelected(parish);
    setTown(parish.capital);
  };

  return (
    <section className="jamaica-picker panel" aria-label="Choose your Jamaican parish">
      <div className="jamaica-picker-heading">
        <div><span className="eyebrow">YOUR HOME BASE · JAMAICA</span><h2>Choose your parish</h2><p>Tap a parish on the island, then choose the town or community for your village.</p></div>
        <button type="button" className="jamaica-picker-close" onClick={onClose} aria-label="Close Jamaica map">×</button>
      </div>
      <div className="jamaica-picker-layout">
        <div className="jamaica-island-wrap">
          <svg className="jamaica-island-map" viewBox="0 0 700 246" role="img" aria-label="Illustrative map of Jamaica divided into its fourteen parishes">
            <defs>
              <filter id="jamaica-map-shadow" x="-10%" y="-15%" width="120%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#466c48" floodOpacity=".18"/></filter>
            </defs>
            <path d={islandOutline} fill="#a7cf92" stroke="#557e58" strokeWidth="4" strokeLinejoin="round" filter="url(#jamaica-map-shadow)"/>
            {PARISHES.map((parish, index) => (
              <g key={parish.name} className={selected.name === parish.name ? 'jamaica-parish selected' : 'jamaica-parish'} onClick={() => chooseParish(parish)} role="button" tabIndex={0} aria-label={parish.name + ', capital ' + parish.capital} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseParish(parish); } }}>
                <path d={parish.path} fill={selected.name === parish.name ? '#f3c66e' : ['#8fbe7c','#a5cc8f','#82b66f','#acd39a','#79aa68','#9ac786','#b6d59e','#8abd78','#a6cc8d','#76aa69','#b0cf91','#85b879','#f0ce7e','#95c184'][index]} stroke="#f8f8ec" strokeWidth="2.3" strokeLinejoin="round"/>
                <text x={parish.label[0]} y={parish.label[1]} textLength={parish.labelWidth} lengthAdjust="spacingAndGlyphs">{parish.short}</text>
              </g>
            ))}
            <path d={islandOutline} fill="none" stroke="#537b55" strokeWidth="3.2" strokeLinejoin="round" pointerEvents="none"/>
            <path d="M484 190 L490 202" fill="none" stroke="#456d49" strokeWidth="2.2" strokeLinecap="round" pointerEvents="none"/>
            <path d="M480 197 Q510 205 537 197" stroke="#73a8b8" strokeWidth="2" fill="none" opacity=".65"/>
            <text x="515" y="239" className="jamaica-map-water-label">CARIBBEAN SEA</text>
          </svg>
          <div className="jamaica-map-caption"><span>14 parishes</span><span>Interactive parish overview · not a survey map</span></div>
        </div>
        <aside className="jamaica-parish-details">
          <span className="eyebrow">SELECTED PARISH</span>
          <h3>{selected.name}</h3>
          <p>Parish capital</p>
          <label>Village or community<input value={town} maxLength={32} onChange={event => setTown(event.target.value)} /></label>
          <button type="button" className="button button-plum" onClick={() => onSelect(selected.name, town.trim() || selected.capital)}>Make this my village <span>→</span></button>
          <div className="jamaica-parish-list" aria-label="All fourteen parishes">
            {PARISHES.map(parish => <button type="button" key={parish.name} className={selected.name === parish.name ? 'active' : ''} onClick={() => chooseParish(parish)}><span>{parish.name}</span><small>{parish.capital}</small></button>)}
          </div>
        </aside>
      </div>
    </section>
  );
}
