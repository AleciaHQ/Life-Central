import type { CSSProperties } from 'react';

export type SavedCharacterOutfit = {
  name: string;
  topStyle: string;
  bottomStyle: string;
  shoeStyle: string;
  topColor: string;
  bottomColor: string;
  shoeColor: string;
};

export type CharacterLook = {
  name: string;
  gender: 'Female' | 'Male';
  skin: string;
  hair: string;
  hairColor: string;
  outfit: string;
  accessory: string;
  bodyShape?: 'Petite' | 'Curvy' | 'Athletic' | 'Plus size';
  faceShape?: 'Oval' | 'Heart' | 'Round' | 'Angular';
  eyeShape?: 'Almond' | 'Round' | 'Hooded' | 'Upturned';
  eyeColor?: string;
  browShape?: 'Soft' | 'Arched' | 'Straight' | 'Bold';
  noseShape?: 'Soft' | 'Defined' | 'Button';
  lipShape?: 'Natural' | 'Full' | 'Defined';
  expression?: string;
  topStyle?: string;
  bottomStyle?: string;
  shoeStyle?: string;
  topColor?: string;
  bottomColor?: string;
  shoeColor?: string;
  freckles?: boolean;
  makeup?: string;
  facialHair?: string;
  savedOutfits?: SavedCharacterOutfit[];
};

type Props = {
  character: CharacterLook;
  large?: boolean;
  expressionOverride?: string;
  onInteract?: () => void;
};

const OUTFIT_PALETTES: Record<string, { top: string; bottom: string; shoe: string; accent: string }> = {
  Everyday: { top: '#d66d57', bottom: '#27364b', shoe: '#f5eee5', accent: '#f0c68d' },
  Campus: { top: '#647f9b', bottom: '#27394c', shoe: '#eee9e2', accent: '#d7b4c2' },
  Work: { top: '#263d55', bottom: '#2d3443', shoe: '#302b31', accent: '#d8c19a' },
  Church: { top: '#805c83', bottom: '#4b354f', shoe: '#493743', accent: '#ead5ba' },
  Gym: { top: '#4e8279', bottom: '#253b48', shoe: '#f8f6f0', accent: '#b6d5c8' },
  Sleepwear: { top: '#9b86a9', bottom: '#7c698b', shoe: '#eee4ef', accent: '#e8d5ed' },
  Weekend: { top: '#bd805f', bottom: '#514252', shoe: '#f7f0e7', accent: '#f0d3b4' },
  Denim: { top: '#d0a18d', bottom: '#315273', shoe: '#eee8e1', accent: '#8eabc4' },
  Floral: { top: '#c77f91', bottom: '#67516f', shoe: '#f5eee8', accent: '#efc5d0' },
  Evening: { top: '#373045', bottom: '#2e2936', shoe: '#2e2936', accent: '#d8b887' },
  Cozy: { top: '#b88370', bottom: '#66576a', shoe: '#e9e0d8', accent: '#dec5b1' },
  Royal: { top: '#55426f', bottom: '#3e3456', shoe: '#d5c5a5', accent: '#e8c979' },
};

export function CharacterFigure({ character, large = false, expressionOverride, onInteract }: Props) {
  const palette = OUTFIT_PALETTES[character.outfit] || OUTFIT_PALETTES.Everyday;
  const skin = character.skin || '#9b654d';
  const hair = character.hair || 'Braids';
  const hairColor = character.hairColor || '#201923';
  const eyeColor = character.eyeColor || '#4a3028';
  const faceShape = character.faceShape || 'Oval';
  const eyeShape = character.eyeShape || 'Almond';
  const browShape = character.browShape || 'Soft';
  const expression = expressionOverride || character.expression || 'neutral';
  const topColor = character.topColor || palette.top;
  const bottomColor = character.bottomColor || palette.bottom;
  const shoeColor = character.shoeColor || palette.shoe;
  const male = character.gender === 'Male';
  const bodyScale = character.bodyShape === 'Plus size' ? 1.11 : character.bodyShape === 'Petite' ? .94 : male ? 1.06 : 1;
  const topStyle = character.topStyle || 'Fitted tee';
  const bottomStyle = character.bottomStyle || 'Straight jeans';
  const shoeStyle = character.shoeStyle || 'Sneakers';
  const facePath = faceShape === 'Heart'
    ? 'M180 61 C157 48 128 68 130 105 C132 145 158 169 180 174 C202 169 228 145 230 105 C232 68 203 48 180 61Z'
    : faceShape === 'Round'
      ? 'M180 57 C148 57 129 79 131 115 C133 151 154 172 180 172 C206 172 227 151 229 115 C231 79 212 57 180 57Z'
      : faceShape === 'Angular'
        ? 'M180 57 C151 57 130 77 133 113 L143 145 L180 176 L217 145 L227 113 C230 77 209 57 180 57Z'
        : 'M180 56 C150 56 130 78 132 114 C134 149 155 171 180 174 C205 171 226 149 228 114 C230 78 210 56 180 56Z';
  const eyeLeft = eyeShape === 'Round'
    ? 'M151 115 Q162 101 174 115 Q162 130 151 115Z'
    : eyeShape === 'Hooded'
      ? 'M151 116 Q162 107 174 116 Q163 125 151 116Z'
      : eyeShape === 'Upturned'
        ? 'M150 116 Q162 101 175 112 Q164 125 150 116Z'
        : 'M151 115 Q162 103 175 115 Q163 128 151 115Z';
  const eyeRight = eyeShape === 'Round'
    ? 'M186 115 Q198 101 209 115 Q198 130 186 115Z'
    : eyeShape === 'Hooded'
      ? 'M186 116 Q198 107 209 116 Q198 125 186 116Z'
      : eyeShape === 'Upturned'
        ? 'M185 112 Q198 101 210 116 Q196 125 185 112Z'
        : 'M185 115 Q198 103 209 115 Q198 128 185 115Z';
  const browLeft = expression === 'worried' || expression === 'sad' ? 'M150 105 Q162 94 175 102' : browShape === 'Straight' ? 'M150 103 Q162 100 175 103' : browShape === 'Bold' ? 'M149 103 Q161 94 176 101' : browShape === 'Arched' ? 'M149 105 Q161 93 176 102' : 'M150 104 Q162 97 175 103';
  const browRight = expression === 'worried' || expression === 'sad' ? 'M185 102 Q198 94 210 105' : browShape === 'Straight' ? 'M185 103 Q198 100 210 103' : browShape === 'Bold' ? 'M184 101 Q199 94 211 103' : browShape === 'Arched' ? 'M184 102 Q199 93 211 105' : 'M185 103 Q198 97 210 104';
  const mouth = expression === 'happy' || expression === 'smiling' || expression === 'excited' || expression === 'giggling' || expression === 'laughing' || expression === 'confident'
    ? 'M163 148 Q180 165 197 148 Q194 172 180 172 Q166 172 163 148Z'
    : expression === 'surprised' || expression === 'speaking'
      ? 'M174 149 Q180 145 186 149 Q189 163 180 165 Q171 163 174 149Z'
      : expression === 'worried' || expression === 'sad' || expression === 'disappointed'
        ? 'M164 157 Q180 147 196 157'
        : expression === 'frustrated'
          ? 'M164 154 Q180 160 196 154'
          : 'M165 151 Q180 157 195 151';
  const hairBack = hair === 'Afro'
    ? 'M119 119 C106 90 115 45 143 37 C151 17 177 19 184 29 C204 13 232 34 237 59 C257 77 244 118 234 134 L225 158 L132 153Z'
    : hair === 'Locs' || hair === 'Braids' || hair === 'Twists'
      ? 'M127 83 C125 44 154 29 181 31 C215 29 238 52 235 91 L237 210 Q225 226 218 207 L215 121 L143 121 L141 207 Q128 222 121 203Z'
      : hair === 'Ponytail'
        ? 'M131 91 C125 46 153 29 181 30 C215 28 239 52 234 96 L235 135 L221 124 Q244 147 240 184 Q226 176 217 144 L142 126 L135 179 L121 177Z'
        : hair === 'Bun'
          ? 'M132 88 C125 46 155 28 181 30 C216 29 237 54 233 96 L226 142 L137 143Z'
          : hair === 'Short bob'
            ? 'M127 93 C124 48 154 29 181 30 C215 28 238 52 234 94 L236 171 Q223 198 207 176 L146 176 Q129 198 119 170Z'
            : 'M127 94 C124 48 154 29 181 30 C215 28 238 52 234 94 L235 184 Q222 208 210 183 L143 184 Q129 207 119 184Z';
  const hairFront = hair === 'Afro'
    ? 'M121 94 C112 48 139 23 163 34 C184 12 220 26 229 50 C248 65 245 96 231 115 Q211 89 193 91 Q162 111 137 94Z'
    : hair === 'Bun'
      ? 'M132 87 C139 42 159 37 181 39 C205 38 222 57 230 91 Q205 83 187 80 Q161 99 132 87Z'
      : hair === 'Short bob'
        ? 'M127 98 C124 50 154 30 181 31 C215 29 238 53 234 99 Q214 85 199 84 Q166 101 137 84Z'
        : hair === 'Straight long'
          ? 'M126 90 C130 45 154 29 181 30 C216 29 238 53 234 95 Q211 88 193 78 Q162 100 136 84Z'
          : hair === 'Wavy long'
            ? 'M126 94 C123 48 153 29 181 30 C217 29 239 54 233 97 Q220 91 214 82 Q203 102 191 83 Q177 104 162 86 Q145 103 135 88Z'
            : hair === 'Ponytail'
              ? 'M127 93 C124 48 154 29 181 30 C215 28 238 52 234 95 Q211 88 192 79 Q164 98 136 84Z'
              : hair === 'Natural curls'
                ? 'M127 94 C117 65 131 29 160 34 C174 16 203 23 210 35 C236 31 247 63 233 98 Q213 84 195 83 Q162 99 136 84Z'
                : 'M127 94 C124 48 154 29 181 30 C215 28 238 52 234 95 Q211 88 192 79 Q164 98 136 84Z';
  const topPath = topStyle === 'Tank top'
    ? 'M143 198 L159 194 L170 210 L190 210 L201 194 L217 198 L226 342 Q180 355 134 342Z'
    : topStyle === 'Crop top'
      ? 'M143 198 L159 194 L170 210 L190 210 L201 194 L217 198 L226 309 Q180 320 134 309Z'
      : topStyle === 'Blouse'
        ? 'M139 200 Q155 190 171 195 L180 211 L189 195 Q208 190 221 200 L230 343 Q180 357 130 343Z'
        : topStyle === 'Off-shoulder'
          ? 'M137 207 Q153 195 170 205 Q180 211 190 205 Q207 195 223 207 L228 343 Q180 355 132 343Z'
          : topStyle === 'Hoodie'
            ? 'M137 198 Q157 187 180 197 Q203 187 223 198 L232 346 Q180 360 128 346Z'
            : topStyle === 'Jacket'
              ? 'M138 198 Q157 188 180 198 Q203 188 222 198 L231 344 Q180 358 129 344Z'
              : 'M139 198 Q157 190 180 199 Q203 190 221 198 L229 343 Q180 356 131 343Z';
  const pants = bottomStyle === 'Mini skirt' || bottomStyle === 'Long skirt'
    ? 'M137 326 Q180 341 223 326 L239 ' + (bottomStyle === 'Mini skirt' ? '406' : '493') + ' Q180 ' + (bottomStyle === 'Mini skirt' ? '414' : '505') + ' 121 ' + (bottomStyle === 'Mini skirt' ? '406' : '493') + 'Z'
    : 'M137 326 Q180 338 223 326 L218 506 Q202 515 186 506 L180 377 L174 506 Q157 515 142 506Z';
  const bottomIsSkirt = bottomStyle === 'Mini skirt' || bottomStyle === 'Long skirt';
  const shoes = shoeStyle === 'Heels'
    ? <g><path d="M137 501 Q155 505 174 499 L176 520 L165 526 L132 525 Q129 514 137 501Z" fill={shoeColor}/><path d="M186 499 Q204 505 222 501 L228 525 L196 527 L184 521Z" fill={shoeColor}/><path d="M165 523 L163 541 M210 524 L213 541" stroke="#29232c" strokeWidth="3"/></g>
    : shoeStyle === 'Sandals'
      ? <g><path d="M133 511 Q151 519 174 509 L176 531 Q157 542 132 531Z M185 509 Q207 519 226 511 L230 531 Q207 542 185 531Z" fill={shoeColor}/><path d="M139 514 L169 528 M192 528 L221 514" stroke="#9a745e" strokeWidth="4" strokeLinecap="round"/></g>
      : shoeStyle === 'Boots'
        ? <g><path d="M139 479 L176 479 L178 530 Q154 540 129 531 L132 510Z M185 479 L220 479 L229 531 Q207 540 184 530Z" fill={shoeColor}/><path d="M135 510 H176 M186 510 H225" stroke="#d7c8b8" strokeWidth="3"/></g>
        : <g><path d="M137 500 Q155 507 176 499 L181 523 Q158 536 128 528 Q127 515 137 500Z M185 499 Q205 507 222 500 L232 528 Q205 536 183 523Z" fill={shoeColor}/><path d="M132 524 Q154 530 178 523 M185 523 Q208 531 229 524" stroke="#cfc6bd" strokeWidth="3" fill="none"/></g>;
  const faceDetails = character.freckles ? <g fill="#8d5848" opacity=".65"><circle cx="148" cy="135" r="1.6"/><circle cx="155" cy="139" r="1.4"/><circle cx="162" cy="136" r="1.3"/><circle cx="198" cy="136" r="1.3"/><circle cx="205" cy="139" r="1.4"/><circle cx="212" cy="135" r="1.6"/></g> : null;
  const mouthFill = expression === 'happy' || expression === 'smiling' || expression === 'excited' || expression === 'giggling' || expression === 'laughing' || expression === 'confident' || expression === 'speaking' || expression === 'surprised';
  const style: CSSProperties = { width: '100%', height: '100%', display: 'block', overflow: 'visible' };
  const artClass = 'avatar-art character-illustration hc-character-rig' + (large ? ' avatar-large' : '');
  return (
    <div className={artClass} aria-label={character.name + ' animated character'}>
      <svg className={'avatar-svg hc-character-svg hc-expression-' + expression} viewBox={large ? '0 0 360 560' : '112 24 136 170'} role="img" aria-label={character.name + ', ' + (character.gender || 'Female') + ' character'} style={style} onClick={onInteract} tabIndex={onInteract ? 0 : undefined} onKeyDown={onInteract ? (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onInteract(); } } : undefined}>
        <defs>
          <linearGradient id="hc-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".18"/><stop offset=".26" stopColor={skin}/><stop offset="1" stopColor={skin}/></linearGradient>
          <linearGradient id="hc-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".14"/><stop offset=".35" stopColor={hairColor}/><stop offset="1" stopColor={hairColor}/></linearGradient>
          <linearGradient id="hc-cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".2"/><stop offset=".25" stopColor={topColor}/><stop offset="1" stopColor={topColor}/></linearGradient>
          <linearGradient id="hc-bottom" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".12"/><stop offset=".25" stopColor={bottomColor}/><stop offset="1" stopColor={bottomColor}/></linearGradient>
        </defs>
        <ellipse cx="180" cy="541" rx="76" ry="10" fill="#493d4a" opacity=".13"/>
        <g className="hc-rig-body" data-part="body">
          <g data-part="legs">
            <path d="M143 326 Q180 344 217 326 L216 500 Q202 511 186 503 L180 377 L174 503 Q158 511 144 500Z" fill={skin} opacity={bottomIsSkirt || bottomStyle === 'Shorts' ? 1 : 0}/>
            {!bottomIsSkirt && bottomStyle !== 'Shorts' && <path d="M137 326 Q180 338 223 326 L218 506 Q202 515 186 506 L180 377 L174 506 Q157 515 142 506Z" fill="url(#hc-bottom)"/>}
            {bottomIsSkirt && <path d={pants} fill="url(#hc-bottom)"/>}
            {!bottomIsSkirt && <g fill="none" stroke="#fff" strokeOpacity=".13" strokeWidth="2"><path d="M180 376 L180 500"/><path d="M145 353 Q151 378 149 400"/><path d="M215 353 Q209 378 211 400"/></g>}
            {bottomStyle === 'Cargo pants' && <g fill={bottomColor} stroke="#fff" strokeOpacity=".18" strokeWidth="1.5"><path d="M139 390 L159 390 L160 421 L140 421Z"/><path d="M202 390 L221 390 L220 421 L201 421Z"/></g>}
            {bottomStyle === 'Shorts' && <g><path d="M137 326 Q180 338 223 326 L216 398 L181 395 L180 377 L174 395 L143 398Z" fill={bottomColor}/><path d="M180 339 L180 394" stroke="#fff" strokeOpacity=".18" strokeWidth="2"/></g>}
            {bottomStyle === 'Leggings' && <path d="M180 378 L180 503" stroke="#fff" strokeOpacity=".08" strokeWidth="2"/>
            }
          </g>
          {shoes}
          <g data-part="arms" fill="url(#hc-skin)" stroke={skin} strokeOpacity=".35" strokeWidth="1">
            <path d="M143 205 Q127 206 123 229 L108 290 Q104 309 114 322 Q124 329 131 315 L149 258 L158 224Z"/>
            <path d="M217 205 Q233 206 237 229 L252 290 Q256 309 246 322 Q236 329 229 315 L211 258 L202 224Z"/>
            <path d="M111 315 Q104 319 108 330 Q117 337 125 327 L126 319Z"/><path d="M249 315 Q256 319 252 330 Q243 337 235 327 L234 319Z"/>
          </g>
          <g data-part="torso" transform={'translate(180 0) scale(' + bodyScale + ' 1) translate(-180 0)'}>
            <path d="M145 196 Q180 183 215 196 L229 278 Q220 316 220 345 Q180 359 140 345 Q140 316 131 278Z" fill="url(#hc-skin)" opacity=".16"/>
            <path d={topPath} fill="url(#hc-cloth)" stroke="#fff" strokeOpacity=".18" strokeWidth="1.5"/>
            {(topStyle === 'Jacket' || topStyle === 'Hoodie') && <path d="M180 202 L180 345 M153 211 Q165 224 180 225 Q195 224 207 211" stroke={palette.accent} strokeWidth={topStyle === 'Hoodie' ? 3 : 2} fill="none" opacity=".85"/>}
            {topStyle === 'Blouse' && <g fill="none" stroke={palette.accent} strokeWidth="2"><path d="M180 215 L180 333"/><circle cx="180" cy="239" r="1.8" fill={palette.accent}/><circle cx="180" cy="263" r="1.8" fill={palette.accent}/><circle cx="180" cy="287" r="1.8" fill={palette.accent}/></g>}
            {topStyle === 'Hoodie' && <path d="M158 198 Q180 182 202 198 Q198 222 180 227 Q162 222 158 198Z" fill={topColor} stroke={palette.accent} strokeWidth="2"/>}
            {topStyle === 'Tank top' && <path d="M169 210 L180 217 L191 210" fill="none" stroke={palette.accent} strokeWidth="2"/>}
            {topStyle === 'Crop top' && <path d="M134 308 Q180 318 226 308" stroke={palette.accent} strokeWidth="3" fill="none"/>}
            {topStyle === 'Off-shoulder' && <path d="M137 211 Q180 229 223 211" stroke={palette.accent} strokeWidth="3" fill="none"/>}
            {character.makeup === 'Soft glam' && <path d="M146 127 Q162 135 176 127 M184 127 Q198 135 214 127" stroke="#9c647e" strokeWidth="2" fill="none" opacity=".55"/>}
            <path d="M146 218 Q155 228 161 245 M214 218 Q205 228 199 245" stroke="#fff" strokeOpacity=".2" strokeWidth="3" fill="none"/>
            <path d="M158 344 Q180 350 202 344" stroke={palette.accent} strokeWidth="2" opacity=".8" fill="none"/>
          </g>
        </g>
        <g data-part="hair-back" fill="url(#hc-hair)"><path d={hairBack}/></g>
        <g data-part="neck"><path d="M166 163 L166 201 Q180 215 194 201 L194 163Z" fill="url(#hc-skin)"/></g>
        <g data-part="face">
          <path d={facePath} fill="url(#hc-skin)" stroke="#6e4b43" strokeOpacity=".12" strokeWidth="1.3"/>
          <path d="M133 117 Q126 129 139 139" fill="none" stroke={skin} strokeWidth="6" strokeLinecap="round"/><path d="M227 117 Q234 129 221 139" fill="none" stroke={skin} strokeWidth="6" strokeLinecap="round"/>
          <ellipse cx="151" cy="140" rx="11" ry="5" fill="#d77e7a" opacity=".12"/><ellipse cx="209" cy="140" rx="11" ry="5" fill="#d77e7a" opacity=".12"/>
          {character.makeup === 'Soft glam' && <g fill="none" stroke="#8e6077" strokeWidth="2.2" strokeLinecap="round"><path d="M149 115 Q161 101 176 114"/><path d="M184 114 Q198 101 211 115"/></g>}
          <g className="hc-rig-eyes" data-part="eyes">
            <path d={browLeft} stroke={hairColor} strokeWidth={browShape === 'Bold' ? 4 : 2.8} strokeLinecap="round" fill="none"/>
            <path d={browRight} stroke={hairColor} strokeWidth={browShape === 'Bold' ? 4 : 2.8} strokeLinecap="round" fill="none"/>
            <path d={eyeLeft} fill="#fffaf5" stroke="#4f3b38" strokeWidth="1.2"/><path d={eyeRight} fill="#fffaf5" stroke="#4f3b38" strokeWidth="1.2"/>
            <ellipse cx="163" cy="115" rx={eyeShape === 'Round' ? 5.8 : 5.2} ry="6.1" fill={eyeColor}/><ellipse cx="198" cy="115" rx={eyeShape === 'Round' ? 5.8 : 5.2} ry="6.1" fill={eyeColor}/>
            <circle cx="163" cy="115" r="2.8" fill="#18151b"/><circle cx="198" cy="115" r="2.8" fill="#18151b"/>
            <circle cx="165" cy="112" r="1.8" fill="#fff"/><circle cx="200" cy="112" r="1.8" fill="#fff"/>
            {eyeShape === 'Hooded' && <g fill="none" stroke={skin} strokeWidth="2.8"><path d="M150 111 Q162 101 176 111"/><path d="M184 111 Q198 101 210 111"/></g>}
          </g>
          <g data-part="nose" fill="none" stroke="#8c5b4c" strokeOpacity=".55" strokeLinecap="round">
            <path d={character.noseShape === 'Button' ? 'M178 119 Q175 134 180 137' : character.noseShape === 'Defined' ? 'M180 119 L176 137 Q180 141 185 137' : 'M180 119 Q177 132 180 137'} strokeWidth="1.7"/>
            <path d="M175 139 Q180 142 185 139" strokeWidth="1.4" opacity=".7"/>
          </g>
          <g data-part="mouth">
            <path d={mouth} fill={mouthFill ? '#9d5360' : 'none'} stroke="#99545d" strokeWidth="2.2" strokeLinecap="round"/>
            {(expression === 'happy' || expression === 'smiling' || expression === 'excited' || expression === 'giggling' || expression === 'laughing') && <path d="M168 151 Q180 158 192 151" fill="none" stroke="#fff4eb" strokeWidth="2.4" strokeLinecap="round"/>}
            {character.lipShape === 'Full' && <path d="M169 148 Q180 143 191 148" fill="none" stroke="#99545d" strokeWidth="1.6"/>}
          </g>
          {faceDetails}
          {character.facialHair && character.facialHair !== 'None' && male && <g data-part="facial-hair" fill={hairColor} opacity=".78"><path d="M151 148 Q157 165 180 169 Q203 165 209 148 Q203 181 180 184 Q157 181 151 148Z"/></g>}
        </g>
        <g data-part="hair-front" fill="url(#hc-hair)">
          <path d={hairFront}/>
          {(hair === 'Braids' || hair === 'Locs' || hair === 'Twists') && <g fill="none" stroke={hairColor} strokeWidth="6" strokeLinecap="round">
            <path d="M131 86 Q118 121 128 176 Q129 195 138 207"/><path d="M145 77 Q133 119 143 177 Q144 194 151 205"/>
            <path d="M215 78 Q229 117 218 177 Q217 194 210 205"/><path d="M230 87 Q242 121 232 174"/>
            {hair === 'Locs' && <path d="M136 99 Q122 133 137 166 M223 100 Q239 134 223 168"/>}
          </g>}
          {hair === 'Natural curls' && <g fill={hairColor}><circle cx="137" cy="61" r="12"/><circle cx="153" cy="42" r="11"/><circle cx="173" cy="35" r="12"/><circle cx="196" cy="40" r="11"/><circle cx="216" cy="57" r="12"/><circle cx="128" cy="78" r="10"/><circle cx="232" cy="79" r="10"/></g>}
          {hair === 'Ponytail' && <path d="M225 70 Q256 76 249 119 Q246 148 228 157 Q239 122 215 106Z" fill={hairColor}/>}
          {hair === 'Bun' && <ellipse cx="181" cy="30" rx="20" ry="16" fill={hairColor}/>}
        </g>
        {character.accessory === 'Gold hoops' && <g data-part="earrings" fill="none" stroke="#e8c27b" strokeWidth="3"><circle cx="132" cy="139" r="8"/><circle cx="228" cy="139" r="8"/></g>}
        {character.accessory === 'Silver studs' && <g data-part="earrings" fill="#e7e8ed"><circle cx="132" cy="139" r="4"/><circle cx="228" cy="139" r="4"/></g>}
        {character.accessory === 'Glasses' && <g data-part="glasses" fill="none" stroke="#423544" strokeWidth="2.6"><rect x="145" y="104" width="31" height="22" rx="8"/><rect x="184" y="104" width="31" height="22" rx="8"/><path d="M176 113 L184 113"/></g>}
        {character.accessory === 'Necklace' && <path data-part="necklace" d="M156 195 Q180 219 204 195" stroke="#e8c27b" strokeWidth="2.6" fill="none"/>}
        {character.accessory === 'Watch' && <rect data-part="watch" x="105" y="306" width="10" height="19" rx="3" fill="#d6bd85"/>}
        {character.accessory === 'Bracelet' && <path data-part="bracelet" d="M107 315 Q116 320 126 314" fill="none" stroke="#e6c17b" strokeWidth="3"/>}
        {character.makeup === 'Soft glam' && <g data-part="makeup" fill="none" stroke="#ac6a81" strokeWidth="1.4"><path d="M150 121 Q162 129 175 121"/><path d="M185 121 Q198 129 210 121"/></g>}
      </svg>
    </div>
  );
}
