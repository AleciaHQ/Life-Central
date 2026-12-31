import { useId } from 'react';

export type SavedCharacterOutfit = {
  name: string;
  topStyle: string;
  bottomStyle: string;
  shoeStyle: string;
  topColor: string;
  bottomColor: string;
  shoeColor: string;
  dressStyle?: string;
  hair?: string;
  hairColor?: string;
  earrings?: string;
  necklace?: string;
  wristwear?: string;
  handbag?: string;
  glasses?: string;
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
  faceShape?: string;
  eyeShape?: string;
  eyeColor?: string;
  browShape?: string;
  noseShape?: string;
  lipShape?: string;
  expression?: string;
  topStyle?: string;
  bottomStyle?: string;
  shoeStyle?: string;
  dressStyle?: string;
  topColor?: string;
  bottomColor?: string;
  shoeColor?: string;
  freckles?: boolean;
  makeup?: string;
  facialHair?: string;
  earrings?: string;
  necklace?: string;
  wristwear?: string;
  hairAccessory?: string;
  handbag?: string;
  glasses?: string;
  savedOutfits?: SavedCharacterOutfit[];
  pose?: string;
};

type Props = {
  character: CharacterLook;
  large?: boolean;
  expressionOverride?: string;
  angle?: number;
  pose?: string;
};

const OUTFIT_COLORS: Record<string, { top: string; bottom: string; shoe: string }> = {
  Everyday: { top: '#279052', bottom: '#3d5f83', shoe: '#f0eee7' },
  Campus: { top: '#6687a9', bottom: '#354760', shoe: '#f3eee5' },
  Work: { top: '#283f57', bottom: '#30333d', shoe: '#342e38' },
  Church: { top: '#927092', bottom: '#59465f', shoe: '#4c3d4b' },
  Gym: { top: '#4b9180', bottom: '#293f47', shoe: '#f8f5ee' },
  Sleepwear: { top: '#b29abd', bottom: '#81728f', shoe: '#f4edf2' },
  Weekend: { top: '#c48a70', bottom: '#505967', shoe: '#f3eadd' },
  Denim: { top: '#d9b99d', bottom: '#355d84', shoe: '#eee8df' },
  Evening: { top: '#3b303f', bottom: '#292630', shoe: '#292630' },
};

export function CharacterFigure({ character, large = false, expressionOverride, angle = 0, pose }: Props) {
  const id = useId().replace(/:/g, '');
  const skin = character.skin || '#9b654d';
  const hair = character.hairColor || '#171719';
  const eyeColor = character.eyeColor || '#382923';
  const expression = expressionOverride || character.expression || 'smiling';
  const currentPose = pose || character.pose || 'Relaxed';
  const palette = OUTFIT_COLORS[character.outfit] || OUTFIT_COLORS.Everyday;
  const topStyle = character.topStyle || 'Fitted tee';
  const bottomStyle = character.bottomStyle || 'Straight-leg jeans';
  const shoeStyle = character.shoeStyle || 'Sneakers';
  const topColor = character.topColor || palette.top;
  const bottomColor = character.bottomColor || palette.bottom;
  const shoeColor = character.shoeColor || palette.shoe;
  const hairStyle = character.hair || 'Long loose';
  const male = character.gender === 'Male';
  const turn = ((angle % 360) + 360) % 360;
  const frame = Math.round(turn / 45) % 8;
  const view = frame === 0 ? 'Front' : frame === 1 || frame === 7 ? 'Three-quarter' : frame === 2 || frame === 6 ? 'Side' : 'Back';
  const backView = frame >= 3 && frame <= 5;
  const sideView = frame === 2 || frame === 6;
  const facingLeft = frame === 2 || frame === 5 || frame === 6;
  const shapeScale = character.bodyShape === 'Plus size' ? 1.12 : character.bodyShape === 'Curvy' ? 1.06 : character.bodyShape === 'Petite' ? .94 : 1;
  const closedEyes = ['sleeping', 'giggling', 'laughing'].includes(expression);
  const smiling = ['smiling', 'happy', 'confident', 'excited'].includes(expression);
  const openSmile = ['giggling', 'laughing', 'excited'].includes(expression);
  const isDress = !!character.dressStyle && character.dressStyle !== 'None';
  const isSkirt = bottomStyle.includes('skirt');
  const isShort = bottomStyle.includes('shorts');
  const wideLeg = bottomStyle === 'Wide-leg trousers' || bottomStyle === 'Cargo trousers';
  const mouthPath = expression === 'sad' || expression === 'disappointed' || expression === 'worried'
    ? 'M143 221 Q160 207 177 221'
    : expression === 'surprised'
      ? 'M151 216 Q160 210 169 216 Q174 235 160 239 Q146 235 151 216Z'
      : expression === 'frustrated'
        ? 'M143 220 Q160 225 177 220'
        : openSmile
          ? 'M141 215 Q160 249 179 215 Q176 243 160 245 Q144 243 141 215Z'
          : smiling
            ? 'M143 215 Q160 237 177 215'
            : 'M145 221 Q160 224 175 221';

  const hairBack = (() => {
    if (hairStyle === 'Afro') return <g data-part="hair-back" fill={hair} stroke="#282126" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M103 167 C78 122 92 61 127 48 C134 17 163 10 181 31 C210 13 235 42 226 73 C249 103 238 151 216 170 L219 367 L101 367Z"/>
      {[[101,89,15],[123,55,16],[151,36,16],[180,37,16],[210,60,16],[231,96,15],[95,128,14],[230,135,13]].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={p[2]}/>)}
    </g>;
    if (hairStyle === 'Natural curls') return <g data-part="hair-back" fill={hair} stroke="#30242b" strokeWidth="2.3">
      <path d="M106 166 C91 105 106 51 139 38 C173 20 213 44 225 91 C235 146 215 222 225 317 L213 371 L105 371Z"/>
      {[[109,82,10],[130,54,11],[155,39,11],[183,41,11],[209,64,11],[226,99,10],[103,122,10],[224,151,10],[112,190,10],[214,208,10],[117,251,10],[212,267,10]].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={p[2]}/>)}
    </g>;
    if (hairStyle === 'Braids' || hairStyle === 'Locs' || hairStyle === 'Twists') return <g data-part="hair-back" fill="none" strokeLinecap="round">
      <path d="M104 161 C94 88 116 35 160 32 C203 29 229 80 216 161" stroke={hair} strokeWidth="30"/>
      {(hairStyle === 'Braids' ? [111,127,144,162,180,198,214] : hairStyle === 'Locs' ? [112,132,154,178,200,216] : [117,143,177,203]).map((x,i)=><g key={i}>
        <path d={'M'+x+' 107 C'+(x-7)+' 178 '+(x+5)+' 233 '+(x-3)+' 293 L'+(x+3)+' 367'} stroke={hair} strokeWidth={hairStyle === 'Braids' ? 9 : 13}/>
        {hairStyle === 'Braids'
          ? <path d={'M'+x+' 126 l-5 8 10 9 -10 9 10 9 -10 9 10 9 -10 9 10 9 -10 9 10 9 -10 9 10 9'} stroke="#a18383" strokeWidth="2" fill="none" opacity=".7"/>
          : <path d={'M'+(x-3)+' 128 Q'+(x+10)+' 140 '+(x-2)+' 153 Q'+(x+11)+' 168 '+(x-1)+' 182 Q'+(x+11)+' 197 '+x+' 212'} stroke="#98757a" strokeWidth="2.2" fill="none" opacity=".75"/>}
      </g>)}
    </g>;
    if (hairStyle === 'Ponytail') return <g data-part="hair-back" fill={hair} stroke="#2b2227" strokeWidth="2.6" strokeLinejoin="round">
      <path d="M105 162 C91 88 115 34 158 31 C202 29 229 80 214 162 L215 270 L106 270Z"/>
      <path d="M207 65 C254 50 266 94 249 151 C238 186 257 230 227 309 C206 270 217 214 209 179 C194 129 197 91 207 65Z"/>
    </g>;
    if (hairStyle === 'Bun') return <g data-part="hair-back" fill={hair} stroke="#2b2227" strokeWidth="2.6">
      <path d="M105 162 C92 86 115 34 159 31 C202 29 228 80 215 162 L216 296 L105 296Z"/>
      <ellipse cx="160" cy="24" rx="34" ry="25"/>
      <path d="M137 17 Q159 0 181 17 M132 26 Q159 9 187 27" fill="none" stroke="#876b70" strokeWidth="2"/>
    </g>;
    if (hairStyle === 'Short bob') return <g data-part="hair-back" fill={hair} stroke="#2b2227" strokeWidth="2.6">
      <path d="M105 161 C91 86 115 34 159 31 C202 29 228 80 215 161 L230 262 Q204 296 180 270 L140 270 Q115 299 87 262Z"/>
    </g>;
    return <g data-part="hair-back" fill={hair} stroke="#282126" strokeWidth="2.6" strokeLinejoin="round">
      <path d="M104 161 C91 87 114 35 158 31 C202 29 228 79 216 161 Q238 226 221 280 Q239 326 214 369 L188 365 Q211 313 190 278 Q212 227 190 171 L132 171 Q113 226 132 279 Q109 326 130 367 L104 370 Q79 326 99 280 Q82 226 104 161Z"/>
      <path d="M111 190 Q127 225 111 260 Q128 295 112 340 M208 190 Q192 225 208 260 Q191 296 210 340" fill="none" stroke="#8b7075" strokeWidth="2.2"/>
    </g>;
  })();

  const frontHair = (
    <g data-part="hair-front" fill={hair} stroke="#292126" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M104 158 C97 86 120 34 159 32 C200 30 226 79 216 158 Q194 121 176 124 Q148 141 126 121 Q114 134 104 158Z"/>
      {hairStyle === 'Afro' && <g stroke="none">{[[104,91,13],[126,53,13],[153,36,13],[182,38,13],[209,61,13],[228,94,12],[96,125,12],[221,129,12]].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={p[2]}/>)}</g>}
      {hairStyle === 'Natural curls' && <g stroke="none">{[[111,86,9],[130,56,10],[154,40,9],[183,43,10],[208,66,10],[224,94,9],[101,119,9],[219,128,9]].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={p[2]}/>)}</g>}
      {hairStyle === 'Braids' && <g fill="none" strokeLinecap="round"><path d="M117 91 Q111 130 121 168 M139 78 Q133 123 142 160 M181 78 Q188 123 180 160 M202 94 Q211 135 200 169" stroke={hair} strokeWidth="8"/><path d="M117 112l-5 7 10 8 -10 8 10 8 M139 98l-5 7 10 8 -10 8 10 8 M181 98l5 8 -10 8 10 8 -10 8 M202 116l5 7 -10 8 10 8 -10 8" stroke="#a18383" strokeWidth="1.8"/></g>}
      {hairStyle === 'Locs' && <g fill="none" stroke={hair} strokeWidth="9" strokeLinecap="round"><path d="M115 91 Q107 127 119 170 M137 75 Q128 119 139 164 M183 74 Q193 119 181 165 M204 91 Q215 130 202 170"/><path d="M112 112 Q124 118 115 130 Q126 137 119 149 M134 97 Q145 105 137 117 Q148 124 140 136 M187 96 Q176 104 185 116 Q174 124 182 137" stroke="#9b777b" strokeWidth="2"/></g>}
      {hairStyle === 'Twists' && <g fill="none" stroke={hair} strokeWidth="9" strokeLinecap="round"><path d="M115 91 Q107 127 119 170 M137 75 Q128 119 139 164 M183 74 Q193 119 181 165 M204 91 Q215 130 202 170"/><path d="M112 110 Q125 120 114 132 Q127 144 117 156 M134 96 Q147 108 136 120 Q149 132 138 145" stroke="#a08380" strokeWidth="2"/></g>}
      {hairStyle === 'Side part' && <path d="M104 159 Q116 92 145 45 Q144 97 177 113 Q194 123 216 159 Q183 135 163 135 Q129 143 104 159Z" stroke="none"/>}
      {hairStyle === 'Short bob' && <path d="M104 159 Q107 77 160 59 Q211 68 217 159 Q190 135 176 134 Q140 145 104 159Z" stroke="none"/>}
      <path d="M112 113 Q134 79 155 74 M166 74 Q194 78 208 113" fill="none" stroke="#a18b8a" strokeWidth="1.8" opacity=".65"/>
    </g>
  );

  const topPath = topStyle === 'Crop top'
    ? 'M103 263 Q127 244 145 252 L160 267 L175 252 Q195 244 218 263 L210 360 Q160 376 110 360Z'
    : topStyle === 'Off-shoulder'
      ? 'M96 275 Q124 257 145 266 L160 276 L175 266 Q197 257 224 275 L214 418 Q160 430 106 418Z'
      : topStyle === 'Blouse'
        ? 'M102 263 Q128 241 145 252 L160 267 L175 252 Q196 241 218 263 L214 420 Q160 433 106 420Z'
        : topStyle === 'Oversized tee'
          ? 'M88 263 Q123 239 145 253 L160 267 L175 253 Q201 239 232 263 L240 423 Q160 441 80 423Z'
          : topStyle === 'Hoodie'
            ? 'M94 263 Q124 240 145 253 L160 267 L175 253 Q198 240 226 263 L232 420 Q160 437 88 420Z'
            : topStyle === 'Tank top' || topStyle === 'Fitted tank'
              ? 'M109 263 Q129 252 145 255 L153 269 L167 269 L175 255 Q192 252 210 263 L205 412 Q160 425 115 412Z'
              : 'M101 263 Q126 243 145 253 L160 267 L175 253 Q197 243 219 263 L214 419 Q160 433 106 419Z';
  const armLeft = currentPose === 'Wave'
    ? 'M108 273 Q81 264 72 230 Q64 207 75 184'
    : currentPose === 'Hands on hips'
      ? 'M108 273 Q83 295 89 352 Q91 376 126 373'
      : currentPose === 'Arms raised'
        ? 'M108 273 Q82 248 75 211 Q72 190 80 172'
        : 'M108 273 Q88 289 84 332 L74 416 Q73 430 86 431';
  const armRight = currentPose === 'Wave'
    ? 'M212 273 Q241 264 248 230 Q255 207 244 184'
    : currentPose === 'Hands on hips'
      ? 'M212 273 Q237 295 231 352 Q229 376 194 373'
      : currentPose === 'Arms raised'
        ? 'M212 273 Q238 248 245 211 Q248 190 240 172'
        : 'M212 273 Q232 289 236 332 L246 416 Q247 430 234 431';
  const footY = bottomStyle === 'Mini skirt' || bottomStyle === 'Midi skirt' || isShort ? 430 : 430;
  const pantsLeft = wideLeg
    ? 'M113 410 Q136 420 158 412 L153 671 Q130 680 106 668 L94 464Z'
    : 'M117 410 Q138 420 158 413 L153 671 Q133 680 111 668 L108 464Z';
  const pantsRight = wideLeg
    ? 'M162 412 Q184 420 207 410 L226 464 L214 668 Q190 680 167 671Z'
    : 'M162 413 Q183 420 203 410 L212 464 L209 668 Q187 680 167 671Z';

  const frontFigure = (
    <g transform={facingLeft ? 'translate(320 0) scale(-1 1)' : undefined}>
      {hairBack}
      <g className="hc-rig-body" transform={'translate(160 0) scale(' + shapeScale + ' 1) translate(-160 0)'}>
        <g data-part="legs-skin" fill={'url(#' + id + '-skin)'} stroke="#33292c" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M118 412 Q137 423 158 413 L153 673 Q134 684 111 671 L108 463Z"/>
          <path d="M162 413 Q183 423 202 412 L212 463 L209 671 Q187 684 167 673Z"/>
        </g>
        <path d="M143 211 L143 269 Q160 284 177 269 L177 211Z" fill={'url(#' + id + '-skin)'} stroke="#33292c" strokeWidth="2.4"/>
        <path data-part="torso-skin" d={male ? 'M99 260 Q126 238 145 251 L160 267 L175 251 Q200 238 221 260 L236 365 Q214 419 207 430 Q160 444 113 430 Q106 409 84 365Z' : 'M105 260 Q128 241 145 252 L160 267 L175 252 Q194 241 215 260 L229 358 Q208 410 205 430 Q160 443 115 430 Q112 408 91 358Z'} fill={'url(#' + id + '-skin)'} stroke="#33292c" strokeWidth="2.5" strokeLinejoin="round"/>
        <g data-part="arms" stroke="#33292c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d={armLeft} fill={'url(#' + id + '-skin)'}/>
          <path d={armRight} fill={'url(#' + id + '-skin)'}/>
          <path d={currentPose === 'Wave' ? 'M74 190 Q62 181 67 167 Q75 155 84 164 Q91 174 84 191Z' : currentPose === 'Arms raised' ? 'M73 184 Q63 174 71 162 Q80 153 88 164 L85 189Z' : currentPose === 'Hands on hips' ? 'M117 361 Q127 362 132 372 Q131 384 118 384 Q107 377 117 361Z' : 'M74 416 Q67 430 77 443 Q86 450 92 438 L89 422Z'} fill={'url(#' + id + '-skin)'}/>
          <path d={currentPose === 'Wave' ? 'M244 190 Q256 181 251 167 Q243 155 234 164 Q227 174 234 191Z' : currentPose === 'Arms raised' ? 'M247 184 Q257 174 249 162 Q240 153 232 164 L235 189Z' : currentPose === 'Hands on hips' ? 'M203 361 Q193 362 188 372 Q189 384 202 384 Q213 377 203 361Z' : 'M246 416 Q253 430 243 443 Q234 450 228 438 L231 422Z'} fill={'url(#' + id + '-skin)'}/>
        </g>

        {isDress ? (
          <g data-part="dress" stroke="#30272b" strokeWidth="2.5" strokeLinejoin="round">
            <path d={character.dressStyle === 'Maxi dress' ? 'M104 260 Q127 240 145 252 L160 267 L175 252 Q195 240 216 260 L232 696 Q160 714 88 696Z' : character.dressStyle === 'Wrap dress' ? 'M104 260 Q127 240 145 252 L160 267 L175 252 Q195 240 216 260 L210 608 Q160 626 110 608Z' : 'M104 260 Q127 240 145 252 L160 267 L175 252 Q195 240 216 260 L222 542 Q160 558 98 542Z'} fill={'url(#' + id + '-top)'}/>
            <path d="M145 254 L160 282 L179 254 L165 328 L155 328Z" fill={topColor} stroke="#30272b"/>
            <path d={character.dressStyle === 'Maxi dress' ? 'M91 687 Q160 706 229 687' : character.dressStyle === 'Wrap dress' ? 'M110 600 Q160 616 210 600' : 'M99 534 Q160 551 221 534'} fill="none" stroke={palette.top} strokeWidth="4"/>
            <path d="M160 330 L160 545" stroke="#fff" strokeOpacity=".3" strokeWidth="1.6"/>
          </g>
        ) : (
          <>
            <g data-part="top" stroke="#30272b" strokeWidth="2.5" strokeLinejoin="round">
              <path d={topPath} fill={'url(#' + id + '-top)'}/>
              {topStyle === 'Checked jacket' && <g>
                <path d="M104 266 L144 291 L132 339 L111 321 L116 417 M216 266 L176 291 L188 339 L209 321 L204 417" fill="url(#' + id + '-checks)' stroke="#30272b"/>
                <path d="M145 254 L160 292 L175 254 L165 346 L155 346Z" fill="#f0e8dc"/>
                <path d="M160 346 L160 419" stroke="#665b5c" strokeWidth="1.5"/>
                <path d="M112 380 Q160 391 208 380" fill="none" stroke="#3d3437" strokeWidth="1.5"/>
              </g>}
              {topStyle === 'Denim jacket' && <g fill="none" stroke="#d6e4ef" strokeWidth="2"><path d="M105 279 L127 300 L135 413 M215 279 L193 300 L185 413 M160 293 L160 415"/><path d="M112 361 L139 366 L138 395 L111 391Z M181 366 L208 361 L209 391 L182 395Z"/></g>}
              {(topStyle === 'Fitted tee' || topStyle === 'Baby tee' || topStyle === 'Graphic tee') && <path d="M137 254 Q160 279 183 254" fill="none" stroke={palette.top} strokeWidth="3"/>}
              {(topStyle === 'Tank top' || topStyle === 'Fitted tank' || topStyle === 'Bodysuit') && <path d="M138 255 L147 282 L173 282 L182 255" fill="none" stroke={palette.top} strokeWidth="3"/>}
              {topStyle === 'Blouse' && <g><path d="M143 255 L160 281 L177 255 L166 304 L154 304Z" fill="#fff" fillOpacity=".35"/><path d="M160 304 L160 412" stroke={palette.top} strokeWidth="1.5"/>{[324,344,364,384].map(y=><circle key={y} cx="160" cy={y} r="2.4" fill={palette.top} stroke="none"/>)}</g>}
              {topStyle === 'Hoodie' && <g><path d="M132 259 Q160 226 188 259 Q185 294 160 302 Q135 294 132 259Z" fill={topColor}/><path d="M143 327 L160 340 L177 327 M160 340 L160 365" fill="none" stroke={palette.top} strokeWidth="2.2"/></g>}
              {topStyle === 'Graphic tee' && <g><path d="M142 315 Q160 298 178 315 L175 347 Q160 360 145 347Z" fill={palette.top} opacity=".35" stroke="none"/><path d="M151 326 L160 312 L169 326 L160 340Z" fill={palette.top} stroke="none"/></g>}
              {(topStyle === 'Off-shoulder' || topStyle === 'Off-shoulder top') && <path d="M99 276 Q160 296 221 276" fill="none" stroke={palette.top} strokeWidth="4"/>}
              {topStyle === 'Bodysuit' && <path d="M119 411 Q160 428 201 411 L188 438 Q160 451 132 438Z" fill={topColor}/>}
              {topStyle === 'Hoodie' && <path d="M120 396 Q160 409 200 396 L198 414 Q160 427 122 414Z" fill={topColor}/>}
            </g>
            <g data-part="bottom" stroke="#30272b" strokeWidth="2.4" strokeLinejoin="round">
              {isSkirt ? <g>
                <path d={bottomStyle === 'Midi skirt' ? 'M111 410 Q160 429 209 410 L220 597 Q160 615 100 597Z' : 'M111 410 Q160 429 209 410 L218 516 Q160 532 102 516Z'} fill={'url(#' + id + '-bottom)'}/>
                <path d={bottomStyle === 'Midi skirt' ? 'M100 595 Q160 615 220 595' : 'M102 514 Q160 532 218 514'} stroke={palette.top} strokeWidth="3" fill="none"/>
                <path d="M160 431 L160 595 M122 431 Q133 495 124 590 M198 431 Q187 495 196 590" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="2"/>
              </g> : isShort ? <g>
                <path d="M111 410 Q160 428 209 410 L211 505 Q185 514 162 502 L160 487 L158 502 Q135 514 109 505Z" fill={'url(#' + id + '-bottom)'}/>
                <path d="M111 422 Q160 438 209 422 M160 432 L160 502" fill="none" stroke={palette.top} strokeWidth="2"/>
                <path d="M120 454 Q136 460 151 455 M169 455 Q184 460 200 454" fill="none" stroke="#fff" strokeOpacity=".23"/>
              </g> : <g>
                <path d={pantsLeft} fill={'url(#' + id + '-bottom)'}/>
                <path d={pantsRight} fill={'url(#' + id + '-bottom)'}/>
                {bottomStyle.includes('jeans') || bottomStyle === 'Mom jeans' || bottomStyle === 'Straight-leg jeans' ? <g fill="none" stroke={palette.top} strokeWidth="1.8"><path d="M110 430 Q160 447 210 430 M160 438 L160 474"/><path d="M123 444 Q139 455 153 451 M197 444 Q181 455 167 451"/><path d="M109 650 Q132 661 153 650 M167 650 Q188 661 211 650"/></g> : null}
                {bottomStyle === 'Cargo trousers' && <g fill={bottomColor} stroke={palette.top} strokeWidth="1.5"><path d="M108 484 L139 489 L137 535 L105 532Z"/><path d="M181 489 L212 484 L215 532 L183 535Z"/><path d="M109 495 L137 500 M183 500 L211 495"/></g>}
                {bottomStyle === 'Leggings' && <path d="M160 442 L154 645 M160 442 L168 645" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" fill="none"/>}
                {(bottomStyle === 'Joggers') && <path d="M110 650 Q132 661 153 650 M167 650 Q188 661 211 650" stroke={palette.top} strokeWidth="4" fill="none"/>}
              </g>}
            </g>
          </>
        )}

        <g data-part="shoes" stroke="#30272b" strokeWidth="2.3" strokeLinejoin="round">
          {shoeStyle === 'Sandals' ? <g fill="none"><path d="M111 664 Q134 659 153 670 L156 704 Q130 713 100 704Z" fill={skin}/><path d="M167 670 Q186 659 209 664 L220 704 Q190 713 164 704Z" fill={skin}/><path d="M111 677 L148 697 M116 692 L148 679 M171 679 L205 697 M172 697 L210 679" stroke={shoeColor} strokeWidth="6" strokeLinecap="round"/><path d="M111 704 Q133 712 156 704 M164 704 Q189 712 220 704" stroke="#342a2c" strokeWidth="2"/></g>
            : <g fill={'url(#' + id + '-shoe)'}>
              <path d={shoeStyle === 'Boots' ? 'M111 641 L151 641 L154 691 Q156 700 171 708 Q168 720 97 716 Q93 707 108 693Z' : shoeStyle === 'Heels' ? 'M116 665 L151 665 L153 697 L166 704 L164 716 Q128 722 101 713 Q101 703 116 694Z' : shoeStyle === 'Flats' ? 'M115 667 L151 667 L155 697 Q158 709 151 716 Q115 721 99 712 Q99 702 115 692Z' : 'M111 661 L151 661 L155 696 Q161 706 171 710 Q170 722 99 716 Q94 707 108 694Z'}/>
              <path d={shoeStyle === 'Boots' ? 'M169 641 L209 641 L212 693 Q227 707 223 716 Q152 720 149 708Z' : shoeStyle === 'Heels' ? 'M169 665 L204 665 L210 694 Q225 704 219 713 Q192 722 156 716 L154 704Z' : shoeStyle === 'Flats' ? 'M169 667 L205 667 L211 692 Q226 702 221 712 Q205 721 169 716 Q162 707 169 697Z' : 'M169 661 L209 661 L212 694 Q227 707 223 716 Q152 722 149 710Z'}/>
              {shoeStyle === 'Sneakers' && <g fill="none" stroke={shoeColor} strokeWidth="2"><path d="M115 680 L146 680 M117 688 L145 688 M176 680 L206 680 M176 688 L205 688"/></g>}
              <path d="M100 711 Q133 719 171 711 M150 710 Q186 720 222 711" fill="none" stroke="#3c3437" strokeWidth="2.3"/>
              {shoeStyle === 'Boots' && <path d="M112 643 L150 643 M170 643 L208 643" stroke={palette.top} strokeWidth="2" fill="none"/>}
            </g>}
        </g>
      </g>
      <g data-part="neck-and-head" transform={frame === 1 ? 'translate(5 0) skewX(-2)' : undefined}>
        <path data-part="face" d={character.faceShape === 'Round' ? 'M111 126 C111 82 132 64 160 64 C188 64 209 82 209 126 C209 193 191 247 160 263 C129 247 111 193 111 126Z' : 'M111 126 C111 83 132 63 160 63 C188 63 209 83 209 126 C209 194 191 244 160 262 C129 244 111 194 111 126Z'} fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.8" strokeLinejoin="round"/>
        <path d="M109 159 Q99 167 105 190 Q110 202 118 190 M211 159 Q221 167 215 190 Q210 202 202 190" fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.2"/>
        <g data-part="eyebrows" fill="none" stroke="#35282b" strokeWidth={character.browShape === 'Bold' ? 4 : 2.8} strokeLinecap="round">
          {expression === 'worried' || expression === 'sad'
            ? <><path d="M126 145 Q139 135 151 146"/><path d="M169 146 Q181 135 194 145"/></>
            : expression === 'angry' || expression === 'frustrated'
              ? <><path d="M126 144 Q139 151 151 150"/><path d="M169 150 Q181 151 194 144"/></>
              : <><path d="M126 144 Q138 134 151 143"/><path d="M169 143 Q182 134 194 144"/></>}
        </g>
        <g className="hc-rig-eyes" data-part="eyes">
          {closedEyes ? <g fill="none" stroke="#2c2327" strokeWidth="3" strokeLinecap="round"><path d="M126 174 Q139 185 151 174"/><path d="M169 174 Q181 185 194 174"/></g> : <g>
            <ellipse cx="139" cy="175" rx={character.eyeShape === 'Round' ? 12 : 10.5} ry="14" fill="#fffdf8" stroke="#2d2529" strokeWidth="2.2"/>
            <ellipse cx="181" cy="175" rx={character.eyeShape === 'Round' ? 12 : 10.5} ry="14" fill="#fffdf8" stroke="#2d2529" strokeWidth="2.2"/>
            <ellipse cx="140" cy="177" rx="5.2" ry="8" fill={eyeColor}/><ellipse cx="182" cy="177" rx="5.2" ry="8" fill={eyeColor}/>
            <circle cx="142" cy="173" r="2.4" fill="#fff"/><circle cx="184" cy="173" r="2.4" fill="#fff"/>
          </g>}
        </g>
        <path d={character.noseShape === 'Defined' ? 'M160 182 Q154 203 154 207 Q160 212 167 206' : 'M160 183 Q156 198 156 204 Q160 208 165 204'} fill="none" stroke="#674a45" strokeWidth="2.1" strokeLinecap="round"/>
        <path data-part="mouth" d={mouthPath} fill={openSmile || expression === 'surprised' ? '#a64f57' : 'none'} stroke="#51353a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        {character.makeup && character.makeup !== 'None' && <g fill="none" stroke="#9e667b" strokeWidth="2.2" opacity=".62"><path d="M120 190 Q128 197 136 192 M184 192 Q192 197 200 190"/></g>}
        {character.freckles && <g fill="#81564a" opacity=".7"><circle cx="125" cy="202" r="1.8"/><circle cx="132" cy="207" r="1.4"/><circle cx="139" cy="202" r="1.5"/><circle cx="181" cy="202" r="1.5"/><circle cx="188" cy="207" r="1.4"/><circle cx="195" cy="202" r="1.8"/></g>}
        {character.facialHair && character.facialHair !== 'None' && <path d="M126 223 Q160 256 194 223 Q192 246 160 252 Q130 246 126 223Z" fill={hair} opacity=".78"/>}
      </g>

      {frontHair}
      {character.glasses === 'Glasses' && <g fill="none" stroke="#34282b" strokeWidth="2.6"><rect x="121" y="162" width="33" height="27" rx="9"/><rect x="166" y="162" width="33" height="27" rx="9"/><path d="M154 173 Q160 168 166 173 M121 171 L111 168 M199 171 L209 168"/></g>}
      {character.earrings && character.earrings !== 'None' && <g fill="none" stroke="#d6ae66" strokeWidth="2.6"><circle cx="106" cy="196" r={character.earrings === 'Gold hoops' ? 8 : 3}/><circle cx="214" cy="196" r={character.earrings === 'Gold hoops' ? 8 : 3}/></g>}
      {character.necklace && character.necklace !== 'None' && <g fill="none" stroke="#c8a45f" strokeWidth="2"><path d="M135 270 Q160 303 185 270"/><path d="M160 291 L160 302"/>{character.necklace === 'Pendant' && <path d="M155 303 L160 312 L165 303Z" fill="#d7b36b"/></g>}
      {character.wristwear && character.wristwear !== 'None' && <g stroke="#d1ad69" strokeWidth="4" fill="none"><path d="M73 405 Q82 411 88 405"/><path d="M232 405 Q240 411 247 405"/></g>}
      {character.handbag && character.handbag !== 'None' && <g fill="none" stroke="#59434a" strokeWidth="4"><path d="M204 300 Q242 280 262 328 L260 429 Q236 442 216 429Z"/><path d="M215 312 Q232 274 250 318"/></g>}
      {character.hairAccessory && character.hairAccessory !== 'None' && <g fill="none" stroke="#d1ad70" strokeWidth="4"><path d={character.hairAccessory === 'Headband' ? 'M112 98 Q160 44 207 98' : 'M194 92 L205 81'}/><circle cx="207" cy="79" r="5" fill="#e6c889" stroke="#a67c49"/></g>}
    </g>
  );

  const sideFigure = (
    <g transform={facingLeft ? 'translate(320 0) scale(-1 1)' : undefined}>
      <g data-part="back-hair" fill={hair} stroke="#292327" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M120 163 C106 88 129 38 170 33 C213 30 228 81 217 158 Q242 226 225 281 L215 366 L143 366 Q155 311 145 262 Q126 215 120 163Z"/>
      </g>
      <path d="M149 64 C133 67 126 92 128 137 Q127 214 157 252 Q178 240 184 204 Q196 160 186 111 Q181 71 149 64Z" fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.8"/>
      <path d="M150 151 Q136 155 145 172 Q153 184 160 176" fill="none" stroke="#342a2e" strokeWidth="2.3"/>
      <path d="M145 199 Q160 207 172 198" fill="none" stroke="#51353a" strokeWidth="2.5"/>
      <path d="M143 144 Q158 138 174 149" fill="none" stroke="#342a2e" strokeWidth="3"/>
      <path d="M143 263 Q128 275 119 298 L113 421 L145 430 L163 302 Q174 279 184 265Z" fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.5"/>
      <path d="M145 276 Q188 257 199 289 L222 420 L194 431 L168 333" fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.5"/>
      {isDress
        ? <path d="M134 269 Q170 260 186 281 L213 698 Q164 711 103 697 L117 424Z" fill={'url(#' + id + '-top)'} stroke="#30272b" strokeWidth="2.5"/>
        : <g>
          <path d="M134 267 Q165 252 187 277 L207 417 L114 423 L112 302Z" fill={'url(#' + id + '-top)'} stroke="#30272b" strokeWidth="2.5"/>
          <path d={sideView && wideLeg ? 'M112 415 L207 415 L227 671 L179 680 L158 461 L145 680 L100 673Z' : 'M116 414 L204 414 L216 466 L210 671 L174 680 L157 464 L133 679 L109 670 L108 463Z'} fill={'url(#' + id + '-bottom)'} stroke="#30272b" strokeWidth="2.5"/>
        </>}
      <path d="M120 667 L153 667 L155 699 Q168 709 162 716 Q126 722 101 714Z" fill={shoeColor} stroke="#30272b" strokeWidth="2.5"/>
      <path d="M171 667 L204 667 L214 698 Q226 707 219 716 Q185 722 156 715Z" fill={shoeColor} stroke="#30272b" strokeWidth="2.5"/>
      <path d="M124 270 Q105 294 105 347 L91 415 L110 424 L139 338" fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.5"/>
      {frontHair}
    </g>
  );

  const backFigure = (
    <g>
      {hairBack}
      <path d="M143 210 L143 264 Q160 280 177 264 L177 210Z" fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.4"/>
      <path d="M104 260 Q129 240 145 251 L160 267 L175 251 Q194 240 216 260 L230 425 Q160 445 90 425Z" fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.5"/>
      <path d="M108 273 Q90 285 86 340 L73 418 Q72 430 85 433 L101 425 L124 333 M212 273 Q230 285 234 340 L247 418 Q248 430 235 433 L219 425 L196 333" fill={'url(#' + id + '-skin)'} stroke="#342a2e" strokeWidth="2.5"/>
      {isDress
        ? <path d="M104 260 Q160 242 216 260 L232 697 Q160 714 88 697Z" fill={'url(#' + id + '-top)'} stroke="#30272b" strokeWidth="2.5"/>
        : <>
          <path d={topPath} fill={'url(#' + id + '-top)'} stroke="#30272b" strokeWidth="2.5"/>
          <path d="M160 280 L160 418 M117 415 Q160 428 203 415" fill="none" stroke={palette.top} strokeWidth="2.3"/>
          <path d={pantsLeft} fill={'url(#' + id + '-bottom)'} stroke="#30272b" strokeWidth="2.5"/>
          <path d={pantsRight} fill={'url(#' + id + '-bottom)'} stroke="#30272b" strokeWidth="2.5"/>
          <path d="M160 430 L160 671 M112 655 L153 667 M168 667 L210 655" stroke={palette.top} strokeWidth="1.8" fill="none"/>
        </>}
      <path d="M111 662 L151 662 L155 698 Q165 709 161 717 Q126 722 99 714Z" fill={shoeColor} stroke="#30272b" strokeWidth="2.4"/>
      <path d="M169 662 L209 662 L214 698 Q226 709 220 717 Q190 722 156 715Z" fill={shoeColor} stroke="#30272b" strokeWidth="2.4"/>
      {hairStyle === 'Ponytail' && <path d="M205 61 Q251 50 244 119 Q241 177 221 205" fill="none" stroke={hair} strokeWidth="20" strokeLinecap="round"/>}
    </g>
  );

  return (
    <div className={'avatar-art character-illustration hc-character-rig' + (large ? ' avatar-large' : '') + ' hc-view-' + view.toLowerCase().replace(/[^a-z]+/g, '-')} aria-label={character.name + ' full-body illustrated character'}>
      <svg className={'avatar-svg hc-character-svg hc-expression-' + expression + ' hc-pose-' + currentPose.toLowerCase().replace(/[^a-z]+/g, '-')} viewBox="0 0 320 760" preserveAspectRatio="xMidYMax meet" role="img" aria-label={character.name + ', ' + view.toLowerCase() + ' turnaround view'}>
        <defs>
          <pattern id={id + '-checks'} width="13" height="13" patternUnits="userSpaceOnUse">
            <rect width="13" height="13" fill="#eeeae3"/>
            <path d="M0 0H13 M0 0V13 M6.5 0V13 M0 6.5H13" fill="none" stroke="#393238" strokeWidth="1.35"/>
            <path d="M0 0L13 13 M13 0L0 13" fill="none" stroke="#6a5d60" strokeWidth=".55" opacity=".58"/>
          </pattern>
          <linearGradient id={id + '-skin'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff5ea" stopOpacity=".35"/><stop offset=".25" stopColor={skin}/><stop offset="1" stopColor={skin}/></linearGradient>
          <linearGradient id={id + '-top'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22"/><stop offset=".28" stopColor={topColor}/><stop offset="1" stopColor={topColor}/></linearGradient>
          <linearGradient id={id + '-bottom'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16"/><stop offset=".32" stopColor={bottomColor}/><stop offset="1" stopColor={bottomColor}/></linearGradient>
          <linearGradient id={id + '-shoe'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor={shoeColor}/></linearGradient>
          <linearGradient id={id + '-top'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22"/><stop offset=".28" stopColor={topColor}/><stop offset="1" stopColor={topColor}/></linearGradient>
        </defs>
        <ellipse cx="160" cy="735" rx="73" ry="9" fill="#43383a" opacity=".12"/>
        {backView ? backFigure : sideView ? sideFigure : frontFigure}
      </svg>
    </div>
  );
}
