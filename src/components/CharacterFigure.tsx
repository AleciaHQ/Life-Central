import type { CSSProperties } from 'react';

type CharacterFigureProps = { name: string; skin: string; hair: string; hairColor: string; outfit: string; accessory: string; large?: boolean };
const OUTFITS: Record<string, { top: string; trim: string; bottom: string; shoe: string }> = {
  Everyday: { top: '#3f6478', trim: '#d8e9ef', bottom: '#263849', shoe: '#f2eee8' },
  Campus: { top: '#a85e75', trim: '#f7dce5', bottom: '#423d5c', shoe: '#f4f0eb' },
  Work: { top: '#36495e', trim: '#d4c1a0', bottom: '#252d3d', shoe: '#292733' },
  Church: { top: '#80638d', trim: '#f1e3f4', bottom: '#47354d', shoe: '#3e2c3d' },
  Gym: { top: '#3e7c75', trim: '#d2eee4', bottom: '#273b48', shoe: '#f8f6f1' },
  Sleepwear: { top: '#8b789d', trim: '#eadff1', bottom: '#756582', shoe: '#e6dce9' },
  Weekend: { top: '#bf805e', trim: '#f5dfcc', bottom: '#544052', shoe: '#f7f1e8' },
};

export function CharacterFigure({ name, skin, hair, hairColor, outfit, accessory, large = false }: CharacterFigureProps) {
  const clothes = OUTFITS[outfit] || OUTFITS.Everyday;
  const hairIsAfro = hair === 'Afro';
  const hairIsBraided = hair === 'Braids' || hair === 'Locs';
  const hairIsShort = hair === 'Short';
  const hairIsStraight = hair === 'Straight';
  const hairIsWavy = hair === 'Wavy';
  const style: CSSProperties = { width: '100%', height: '100%', display: 'block', overflow: 'visible' };
  return (
    <svg className={large ? 'character-figure large' : 'character-figure'} viewBox="0 0 240 340" role="img" aria-label={name + ', ' + outfit + ' outfit'} style={style}>
      <defs>
        <linearGradient id="figureSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={skin}/><stop offset="1" stopColor={skin} stopOpacity=".86"/></linearGradient>
        <linearGradient id="figureHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hairColor} stopOpacity=".9"/><stop offset="1" stopColor={hairColor}/></linearGradient>
        <linearGradient id="figureTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={clothes.trim}/><stop offset=".26" stopColor={clothes.top}/><stop offset="1" stopColor={clothes.top} stopOpacity=".8"/></linearGradient>
      </defs>
      <ellipse cx="120" cy="322" rx="69" ry="11" fill="#47364f" opacity=".14"/>
      <path d="M93 236 Q90 266 86 298 L82 316 Q98 326 111 318 L122 258 L131 318 Q148 327 162 317 L151 235Z" fill={clothes.bottom}/>
      <path d="M81 311 Q74 320 77 328 Q90 334 111 328 L113 321 Q100 325 82 315Z" fill={clothes.shoe}/>
      <path d="M132 321 Q146 327 163 316 L171 323 Q171 332 151 333 L132 330Z" fill={clothes.shoe}/>
      <path d="M87 148 Q69 153 66 177 L57 222 Q54 235 66 239 Q77 240 82 226 L99 185Z" fill={skin}/>
      <path d="M150 149 Q170 151 175 176 L187 210 Q193 223 183 231 Q171 236 165 222 L146 184Z" fill={skin}/>
      <path d="M86 144 Q96 132 120 134 Q144 133 154 146 L160 202 Q155 226 158 245 Q139 258 101 251 Q83 246 81 230 L88 194Z" fill={clothes.top}/>
      <path d="M94 147 Q104 163 120 165 Q138 160 148 146" stroke={clothes.trim} strokeWidth="3" fill="none" opacity=".85"/>
      <path d="M116 165 L119 245" stroke={clothes.trim} strokeWidth="2" opacity=".45"/>
      <path d="M101 138 Q120 147 140 138 L145 148 Q120 162 96 148Z" fill={clothes.trim} opacity=".85"/>
      <path d="M110 119 L109 142 Q120 153 133 142 L129 119Z" fill={skin}/>
      <path d="M80 84 Q75 42 115 35 Q163 29 164 86 L158 150 Q151 167 143 154 L147 103 Q119 119 94 100 L91 153 Q77 154 75 137Z" fill={hairColor}/>
      {hairIsAfro && <path d="M75 84 Q65 48 86 38 Q91 12 119 22 Q144 8 160 37 Q180 50 165 89 Q160 113 143 102 L91 103 Q77 103 75 84Z" fill={hairColor}/>}
      {hairIsBraided && <g fill="none" stroke={hairColor} strokeWidth="5" strokeLinecap="round"><path d="M89 70 Q77 112 88 157"/><path d="M102 55 Q91 105 100 169"/><path d="M139 52 Q151 105 142 168"/><path d="M153 67 Q169 111 158 153"/></g>}
      {hairIsWavy && <path d="M82 87 Q74 44 109 34 Q133 24 154 45 Q169 62 158 91 Q150 73 142 70 Q117 88 96 69Z" fill={hairColor}/>}
      {hairIsStraight && <path d="M82 78 Q78 37 119 34 Q163 31 161 80 L157 159 Q144 151 143 105 Q112 122 96 98 L91 155 L79 151Z" fill={hairColor}/>}
      {hairIsShort && <path d="M82 79 Q83 36 120 34 Q157 33 161 76 L150 90 Q128 69 101 86Z" fill={hairColor}/>}
      <ellipse cx="120" cy="88" rx="36" ry="43" fill={skin}/>
      <path d="M86 78 Q91 33 123 35 Q154 35 158 80 Q143 68 130 66 Q111 78 91 68Z" fill={hairColor}/>
      {hairIsAfro && <path d="M79 81 Q66 47 86 38 Q91 12 119 22 Q144 8 160 37 Q180 50 165 89 Q151 72 143 69 Q117 86 93 70Z" fill={hairColor}/>}
      <path d="M102 91 Q108 87 113 92" stroke="#352c31" strokeWidth="2.8" strokeLinecap="round" fill="none"/>
      <path d="M129 92 Q135 87 140 91" stroke="#352c31" strokeWidth="2.8" strokeLinecap="round" fill="none"/>
      <ellipse cx="108" cy="99" rx="2.8" ry="3.7" fill="#2e2830"/><ellipse cx="134" cy="99" rx="2.8" ry="3.7" fill="#2e2830"/>
      <path d="M120 102 L117 113 Q120 116 124 113" stroke="#9c645e" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <path d="M111 124 Q120 131 130 123" stroke="#8c4e59" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <path d="M84 91 Q78 93 83 106" stroke={hairColor} strokeWidth="5" fill="none" strokeLinecap="round"/>
      <path d="M156 90 Q164 94 157 108" stroke={hairColor} strokeWidth="5" fill="none" strokeLinecap="round"/>
      {accessory === 'Gold hoops' && <g fill="none" stroke="#e5bd78" strokeWidth="2.6"><circle cx="84" cy="111" r="6"/><circle cx="156" cy="111" r="6"/></g>}
      {accessory === 'Silver studs' && <g fill="#e4e8eb" stroke="#fff" strokeWidth="1"><circle cx="84" cy="110" r="3"/><circle cx="156" cy="110" r="3"/></g>}
      {accessory === 'Glasses' && <g fill="none" stroke="#594a60" strokeWidth="2.4"><rect x="92" y="89" width="24" height="18" rx="6"/><rect x="124" y="89" width="24" height="18" rx="6"/><path d="M116 96H124"/></g>}
      {accessory === 'Necklace' && <path d="M103 140 Q120 157 137 140" fill="none" stroke="#e4c17e" strokeWidth="2.5"/>}
      {accessory === 'Watch' && <rect x="179" y="214" width="9" height="16" rx="3" fill="#d7c18c"/>}
      <path d="M84 157 Q72 176 68 218" stroke="rgba(255,255,255,.28)" strokeWidth="3" fill="none"/>
      <path d="M156 159 Q172 184 181 211" stroke="rgba(255,255,255,.28)" strokeWidth="3" fill="none"/>
      <path d="M100 247 Q120 259 158 247" stroke={clothes.trim} strokeWidth="3" fill="none" opacity=".8"/>
    </svg>
  );
}
