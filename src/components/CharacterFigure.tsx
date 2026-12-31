import { useId } from 'react';

export type SavedCharacterOutfit = {
  name: string;
  topStyle: string;
  bottomStyle: string;
  shoeStyle: string;
  topColor: string;
  bottomColor: string;
  shoeColor: string;
  earrings?: string;
  necklace?: string;
  wristwear?: string;
  hairAccessory?: string;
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
  earrings?: string;
  necklace?: string;
  wristwear?: string;
  hairAccessory?: string;
  handbag?: string;
  glasses?: string;
  savedOutfits?: SavedCharacterOutfit[];
};

type Props = { character: CharacterLook; large?: boolean; expressionOverride?: string };

export function CharacterFigure({ character, large = false, expressionOverride }: Props) {
  const id = useId().replace(/:/g, '');
  const skin = character.skin || '#d9ad91';
  const hair = character.hairColor || '#171719';
  const eyes = character.eyeColor || '#30252a';
  const expression = expressionOverride || character.expression || 'smiling';
  const closed = ['sleeping', 'giggling', 'laughing'].includes(expression);
  const mouth = expression === 'sad' || expression === 'disappointed'
    ? 'M137 244 Q150 232 163 244'
    : expression === 'worried'
      ? 'M138 244 Q150 235 162 244'
      : expression === 'surprised'
        ? 'M145 239 Q150 235 155 239 Q160 253 150 257 Q140 253 145 239Z'
        : expression === 'frustrated'
          ? 'M138 244 Q150 248 162 244'
          : expression === 'giggling' || expression === 'laughing' || expression === 'excited'
            ? 'M136 238 Q150 263 164 238 Q160 260 150 261 Q140 260 136 238Z'
            : expression === 'thinking'
              ? 'M139 244 Q150 241 161 244'
              : 'M137 240 Q150 254 163 240';

  return (
    <div className={'avatar-art character-illustration hc-character-rig' + (large ? ' avatar-large' : '')} aria-label={character.name + ' hand-drawn character'}>
      <svg className={'avatar-svg hc-character-svg hc-expression-' + expression} viewBox="0 0 300 520" preserveAspectRatio="xMidYMax meet" role="img" aria-label={character.name + ', hand-drawn character portrait'}>
        <defs>
          <pattern id={id + '-checks'} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill="#eeeae3"/>
            <path d="M0 0H12 M0 0V12 M6 0V12 M0 6H12" fill="none" stroke="#302c30" strokeWidth="1.45"/>
            <path d="M0 0L12 12 M12 0L0 12" fill="none" stroke="#5b5558" strokeWidth=".65" opacity=".7"/>
          </pattern>
          <filter id={id + '-pencil'} x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="7" result="grain"/>
            <feDisplacementMap in="SourceGraphic" in2="grain" scale=".55" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs>

        {/* Long, loose hair is the main silhouette of this portrait. */}
        <g data-part="hair-back" fill={hair} stroke="#211d20" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" filter={'url(#' + id + '-pencil)'}>
          <path d="M93 174 C72 104 90 48 143 36 C190 24 225 65 217 129 C228 199 226 282 240 357 C246 411 235 466 218 493 L190 489 C204 427 191 385 190 335 C187 279 181 231 183 188 C164 215 133 218 114 188 C111 256 103 323 111 379 C117 427 112 468 93 495 L68 488 C84 432 73 390 75 340 C77 278 91 227 93 174Z"/>
          <path d="M101 108 C103 70 125 47 151 45 C181 41 204 67 207 105" fill="none" stroke="#5a5055" strokeWidth="2" opacity=".8"/>
          <path d="M91 156 C83 235 88 301 81 361 C78 411 87 453 78 481 M105 185 C96 256 101 327 96 391 C96 425 99 455 92 477" fill="none" stroke="#74656a" strokeWidth="2.1" opacity=".8"/>
          <path d="M199 175 C210 243 211 308 222 367 C228 414 222 457 229 481 M188 200 C197 271 195 332 205 390 C211 424 207 454 215 478" fill="none" stroke="#74656a" strokeWidth="2.1" opacity=".8"/>
          <path d="M88 203 Q74 255 82 293 M211 220 Q226 279 222 318 M85 354 Q91 389 84 427 M216 354 Q211 396 224 431" fill="none" stroke="#b0a0a0" strokeWidth="1.4" opacity=".55"/>
        </g>

        {/* Checked jacket and the signature green shirt. */}
        <g data-part="jacket" stroke="#292529" strokeWidth="2.8" strokeLinejoin="round">
          <path d="M122 286 Q96 290 73 309 Q54 325 41 382 L22 512 Q83 527 150 516 Q217 527 278 512 L259 382 Q246 325 227 309 Q204 290 178 286 L150 313Z" fill={'url(#' + id + '-checks)'}/>
          <path d="M122 285 L150 312 L131 351 L107 316Z" fill="#e8e4dd"/>
          <path d="M178 285 L150 312 L169 351 L193 316Z" fill="#e8e4dd"/>
          <path d="M122 286 L150 312 L131 351 M178 286 L150 312 L169 351" fill="none" stroke="#282428" strokeWidth="2.4"/>
          <path d="M106 317 L82 370 L99 392 L131 351 M194 317 L218 370 L201 392 L169 351" fill="none" stroke="#4b4549" strokeWidth="2"/>
          <path d="M42 383 Q79 396 112 390 M188 390 Q223 396 258 383" fill="none" stroke="#5e565a" strokeWidth="1.4"/>
          <path d="M86 414 L73 506 M111 411 L104 515 M214 411 L225 515 M189 411 L196 515" fill="none" stroke="#383237" strokeWidth="1.25" opacity=".8"/>
          <circle cx="119" cy="385" r="3.5" fill="#262226"/>
          <circle cx="181" cy="385" r="3.5" fill="#262226"/>
        </g>
        <path d="M126 286 Q150 311 174 286 L193 516 Q150 525 107 516Z" fill="#219653" stroke="#242126" strokeWidth="2.7" strokeLinejoin="round"/>
        <path d="M126 286 L150 311 L174 286 L161 327 L150 342 L139 327Z" fill="#f3eee7" stroke="#272329" strokeWidth="2.2" strokeLinejoin="round"/>
        <path d="M150 342 L150 515" fill="none" stroke="#e7f2e9" strokeWidth="1.5" opacity=".6"/>

        {/* Neck, ears and soft oval face. */}
        <path d="M133 250 L133 292 Q150 309 167 292 L167 250Z" fill={skin} stroke="#292328" strokeWidth="2.5"/>
        <ellipse cx="103" cy="191" rx="10" ry="18" fill={skin} stroke="#292328" strokeWidth="2"/>
        <ellipse cx="197" cy="191" rx="10" ry="18" fill={skin} stroke="#292328" strokeWidth="2"/>
        <path data-part="face" d="M104 132 C104 91 125 78 150 78 C176 78 196 95 196 134 C198 205 182 258 150 275 C118 258 102 205 104 132Z" fill={skin} stroke="#292328" strokeWidth="2.8" strokeLinejoin="round"/>

        {/* Rounded eyes and light, simple facial details from the reference sketch. */}
        <g fill="none" stroke="#292328" strokeLinecap="round" strokeLinejoin="round">
          <path d={expression === 'worried' || expression === 'sad' ? 'M119 157 Q132 145 144 157' : 'M117 154 Q131 142 145 154'} strokeWidth="2.7"/>
          <path d={expression === 'worried' || expression === 'sad' ? 'M155 157 Q168 145 181 157' : 'M155 154 Q169 142 183 154'} strokeWidth="2.7"/>
        </g>
        <g className="hc-rig-eyes">
          {closed ? (
            <g fill="none" stroke="#272328" strokeWidth="3" strokeLinecap="round">
              <path d="M117 180 Q131 192 145 180"/>
              <path d="M155 180 Q169 192 183 180"/>
            </g>
          ) : (
            <g>
              <ellipse cx="131" cy="178" rx="11.5" ry="15" fill="#fffdf9" stroke="#292328" strokeWidth="2.4"/>
              <ellipse cx="169" cy="178" rx="11.5" ry="15" fill="#fffdf9" stroke="#292328" strokeWidth="2.4"/>
              <ellipse cx="132" cy="180" rx="5.5" ry="8.3" fill={eyes}/>
              <ellipse cx="170" cy="180" rx="5.5" ry="8.3" fill={eyes}/>
              <circle cx="134" cy="176" r="2.5" fill="#fff"/>
              <circle cx="172" cy="176" r="2.5" fill="#fff"/>
            </g>
          )}
        </g>
        <path d="M150 188 Q145 205 150 208 Q154 210 157 205" fill="none" stroke="#4d3936" strokeWidth="2.1" strokeLinecap="round"/>
        <path d={mouth} fill={expression === 'surprised' || expression === 'giggling' || expression === 'laughing' || expression === 'excited' ? '#a94e53' : 'none'} stroke="#472d32" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M111 213 Q116 219 121 216 M179 216 Q184 219 189 213" fill="none" stroke="#c98279" strokeWidth="1.4" opacity=".7"/>

        {/* Long front strands frame the face instead of covering its features. */}
        <g data-part="hair-front" fill="none" stroke={hair} strokeLinecap="round" strokeLinejoin="round">
          <path d="M97 151 C87 104 104 60 139 48 C171 36 203 61 207 111 C207 129 203 146 199 160" strokeWidth="11"/>
          <path d="M100 142 C91 208 99 252 93 302 C90 351 98 401 83 461" strokeWidth="12"/>
          <path d="M202 140 C210 208 202 254 211 309 C218 358 208 408 226 460" strokeWidth="12"/>
          <path d="M104 102 Q125 64 146 60 M159 59 Q188 64 198 99 M98 174 Q103 224 100 272 M204 178 Q198 232 203 275" stroke="#75656a" strokeWidth="2.1" opacity=".9"/>
          <path d="M111 117 Q127 96 143 92 M158 91 Q178 94 194 116" stroke="#a59698" strokeWidth="1.6" opacity=".75"/>
        </g>

        {/* Sunglasses resting on top of the hair, as in the Pinterest sketch. */}
        <g data-part="sunglasses" fill="#27252a" stroke="#211f23" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M112 64 Q128 58 143 64 L142 78 Q139 88 127 87 Q115 85 112 74Z"/>
          <path d="M151 64 Q167 58 184 64 L181 75 Q178 86 166 87 Q154 86 151 76Z"/>
          <path d="M143 68 Q147 65 151 68" fill="none" strokeWidth="3"/>
          <path d="M112 68 L101 65 M184 68 L194 65" fill="none"/>
          <path d="M118 68 Q127 64 137 68 M157 68 Q168 64 178 68" fill="none" stroke="#8d868a" strokeWidth="1.4" opacity=".8"/>
        </g>
        <g fill="none" stroke="#5e5358" strokeWidth="1.2" opacity=".55">
          <path d="M105 130 Q100 144 102 160 M195 132 Q200 145 198 160 M91 252 Q85 287 90 318 M209 254 Q216 290 211 320"/>
          <path d="M27 510 Q76 522 115 513 M184 513 Q226 522 274 510"/>
        </g>
      </svg>
    </div>
  );
}
