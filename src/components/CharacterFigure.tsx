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

const PALETTES: Record<string, { top: string; bottom: string; shoes: string; accent: string }> = {
  Everyday: { top: '#d76d58', bottom: '#344b5f', shoes: '#f1e9dd', accent: '#eac58d' },
  Campus: { top: '#6b829a', bottom: '#273d56', shoes: '#f0ece6', accent: '#d9b9c3' },
  Work: { top: '#263d55', bottom: '#323744', shoes: '#302b31', accent: '#d8c19a' },
  Church: { top: '#806184', bottom: '#4c3b56', shoes: '#493743', accent: '#ead5ba' },
  Gym: { top: '#4e8279', bottom: '#263e4a', shoes: '#f8f6f0', accent: '#b6d5c8' },
  Sleepwear: { top: '#9b86a9', bottom: '#7c698b', shoes: '#eee4ef', accent: '#e8d5ed' },
  Weekend: { top: '#bd805f', bottom: '#514252', shoes: '#f7f0e7', accent: '#f0d3b4' },
  Denim: { top: '#d0a18d', bottom: '#315273', shoes: '#eee8e1', accent: '#8eabc4' },
  Floral: { top: '#c77f91', bottom: '#67516f', shoes: '#f5eee8', accent: '#efc5d0' },
  Evening: { top: '#373045', bottom: '#2e2936', shoes: '#2e2936', accent: '#d8b887' },
  Cozy: { top: '#b88370', bottom: '#66576a', shoes: '#e9e0d8', accent: '#dec5b1' },
  Royal: { top: '#55426f', bottom: '#3e3456', shoes: '#d5c5a5', accent: '#e8c979' },
};

export function CharacterFigure({ character, large = false, expressionOverride }: Props) {
  const id = useId().replace(/:/g, '');
  const palette = PALETTES[character.outfit] || PALETTES.Everyday;
  const skin = character.skin || '#9b654d';
  const hairColor = character.hairColor || '#211a21';
  const eyeColor = character.eyeColor || '#4a3028';
  const hairstyle = character.hair === 'Wavy' ? 'Wavy long' : character.hair === 'Straight' ? 'Straight long' : character.hair === 'Short' ? 'Short bob' : character.hair || 'Braids';
  const faceShape = character.faceShape || 'Oval';
  const eyeShape = character.eyeShape || 'Almond';
  const browShape = character.browShape || 'Soft';
  const expression = expressionOverride || character.expression || 'neutral';
  const topStyle = character.topStyle || 'Fitted tee';
  const bottomStyle = character.bottomStyle || 'Cargo pants';
  const shoeStyle = character.shoeStyle || 'Slippers';
  const topColor = character.topColor || palette.top;
  const bottomColor = character.bottomColor || palette.bottom;
  const shoeColor = character.shoeColor || palette.shoes;
  const male = character.gender === 'Male';
  const shapeScale = character.bodyShape === 'Plus size' ? 1.12 : character.bodyShape === 'Curvy' ? 1.055 : character.bodyShape === 'Petite' ? .95 : male ? 1.07 : 1;
  const isShorts = bottomStyle === 'Denim shorts' || bottomStyle === 'Casual shorts' || bottomStyle === 'Shorts';
  const isSkirt = bottomStyle === 'Mini skirt' || bottomStyle === 'Long skirt';
  const isLongSkirt = bottomStyle === 'Long skirt';
  const openToe = shoeStyle === 'Slippers' || shoeStyle === 'Open-toe slides' || shoeStyle === 'Sandals' || shoeStyle === 'Barefoot';
  const earrings = character.earrings || (character.accessory === 'Gold hoops' ? 'Gold hoops' : character.accessory === 'Silver studs' ? 'Studs' : 'None');
  const necklace = character.necklace || (character.accessory === 'Necklace' ? 'Pendant' : 'Fine chain');
  const wristwear = character.wristwear || (character.accessory === 'Watch' ? 'Watch' : 'None');
  const glasses = character.glasses || (character.accessory === 'Glasses' ? 'Glasses' : 'None');
  const hairAccessory = character.hairAccessory || 'None';
  const handbag = character.handbag || 'None';

  const facePath = faceShape === 'Heart'
    ? 'M150 43 C131 32 113 51 115 83 C117 115 133 140 150 148 C167 140 183 115 185 83 C187 51 169 32 150 43Z'
    : faceShape === 'Round'
      ? 'M150 39 C126 39 111 58 114 91 C117 124 134 145 150 148 C166 145 183 124 186 91 C189 58 174 39 150 39Z'
      : faceShape === 'Angular'
        ? 'M150 39 C127 39 112 57 115 90 L124 124 L150 151 L176 124 L185 90 C188 57 173 39 150 39Z'
        : 'M150 39 C126 39 112 58 115 91 C117 122 134 145 150 149 C166 145 183 122 185 91 C188 58 174 39 150 39Z';

  const leftEye = eyeShape === 'Round'
    ? 'M128 91 Q139 77 148 91 Q139 106 128 91Z'
    : eyeShape === 'Hooded'
      ? 'M128 92 Q139 84 148 92 Q139 100 128 92Z'
      : eyeShape === 'Upturned'
        ? 'M127 92 Q138 77 149 89 Q139 102 127 92Z'
        : 'M127 92 Q139 79 149 92 Q139 104 127 92Z';
  const rightEye = eyeShape === 'Round'
    ? 'M152 91 Q163 77 174 91 Q163 106 152 91Z'
    : eyeShape === 'Hooded'
      ? 'M152 92 Q163 84 174 92 Q163 100 152 92Z'
      : eyeShape === 'Upturned'
        ? 'M151 89 Q162 77 175 92 Q163 102 151 89Z'
        : 'M151 92 Q163 79 175 92 Q163 104 151 92Z';
  const brows = expression === 'worried' || expression === 'sad' || expression === 'disappointed'
    ? <g fill="none" stroke={hairColor} strokeWidth="2.6" strokeLinecap="round"><path d="M127 80 Q137 70 149 80"/><path d="M151 80 Q163 70 175 80"/></g>
    : expression === 'frustrated'
      ? <g fill="none" stroke={hairColor} strokeWidth="3" strokeLinecap="round"><path d="M127 83 L148 76"/><path d="M152 76 L175 83"/></g>
      : <g fill="none" stroke={hairColor} strokeWidth={browShape === 'Bold' ? 3.5 : 2.5} strokeLinecap="round">
          <path d={browShape === 'Straight' ? 'M127 81 Q138 79 149 81' : browShape === 'Arched' ? 'M127 83 Q138 72 149 82' : 'M127 82 Q138 75 149 81'}/>
          <path d={browShape === 'Straight' ? 'M151 81 Q163 79 175 81' : browShape === 'Arched' ? 'M151 82 Q163 72 175 83' : 'M151 81 Q163 75 175 82'}/>
        </g>;
  const closedEyes = expression === 'sleeping' || expression === 'giggling' || expression === 'laughing';
  const mouthPath = expression === 'happy' || expression === 'smiling' || expression === 'excited' || expression === 'confident'
    ? 'M137 127 Q150 140 163 127'
    : expression === 'giggling' || expression === 'laughing'
      ? 'M140 126 Q150 146 160 126 Q158 143 150 144 Q142 143 140 126Z'
      : expression === 'surprised'
        ? 'M145 128 Q150 125 155 128 Q160 143 150 145 Q140 143 145 128Z'
        : expression === 'worried' || expression === 'sad' || expression === 'disappointed'
          ? 'M138 137 Q150 126 162 137'
          : expression === 'frustrated'
            ? 'M138 132 Q150 137 162 132'
            : 'M139 130 Q150 135 161 130';

  const scalpCap = hairstyle === 'Afro' || hairstyle === 'Natural curls'
    ? 'M109 88 C104 47 123 17 151 22 C182 17 199 49 191 90 Q177 69 161 73 Q145 84 128 72Z'
    : hairstyle === 'Short bob'
      ? 'M111 91 C106 48 126 21 151 23 C180 22 197 48 190 94 Q172 77 159 74 Q140 84 124 74Z'
      : hairstyle === 'Bun'
        ? 'M111 91 C106 49 126 22 151 23 C180 22 197 49 190 94 Q174 74 160 74 Q140 84 124 74Z'
        : hairstyle === 'Ponytail'
          ? 'M111 91 C106 48 126 21 151 23 C181 22 198 49 190 94 Q173 76 160 73 Q140 84 124 74Z'
          : hairstyle === 'Side part'
            ? 'M111 92 C106 48 126 21 151 23 C180 22 197 49 190 94 Q179 75 164 72 Q143 84 124 74Z'
            : 'M111 92 C106 48 126 21 151 23 C180 22 197 49 190 94 Q176 75 160 73 Q140 84 124 74Z';

  const backHair = (() => {
    if (hairstyle === 'Afro') return <g data-part="hair-back" fill={hairColor} stroke="#2c2029" strokeWidth="1.8">
      <path d="M111 111 C93 88 98 48 119 38 C121 14 145 9 158 21 C177 9 199 26 197 48 C216 62 207 98 190 116 L183 149 L119 149Z"/>
      {[[113,55,11],[126,35,12],[146,28,11],[166,28,12],[185,43,12],[197,63,11],[106,78,11],[198,88,11],[115,105,10],[187,108,10]].map((c,i)=><circle key={i} cx={c[0]} cy={c[1]} r={c[2]} fill={hairColor} stroke="#48303a" strokeWidth="1.3"/>)}
      <g fill="none" stroke="#7b5a63" strokeWidth="1.4" opacity=".55"><path d="M116 47 Q124 36 132 46 M151 20 Q160 16 165 28 M180 36 Q191 39 193 51 M105 75 Q112 66 118 76"/></g>
    </g>;
    if (hairstyle === 'Natural curls') return <g data-part="hair-back" fill={hairColor} stroke="#30222b" strokeWidth="1.4">
      <path d="M113 109 C100 77 105 39 132 29 C157 14 185 31 193 59 C204 92 192 130 183 168 L117 168Z"/>
      {[[114,61,9],[125,43,10],[143,31,10],[162,29,10],[181,44,10],[193,65,9],[108,83,9],[196,90,9],[115,111,9],[190,119,9],[123,137,8],[180,143,8]].map((c,i)=><circle key={i} cx={c[0]} cy={c[1]} r={c[2]} fill={hairColor}/>)}
      <g fill="none" stroke="#7f6266" strokeWidth="1.4" opacity=".65"><path d="M121 54 q7 -9 12 0 q-6 9 -12 0 M151 40 q7 -9 12 0 q-6 9 -12 0 M179 58 q7 -9 12 0 q-6 9 -12 0"/></g>
    </g>;
    if (hairstyle === 'Locs') return <g data-part="hair-back" fill="none" strokeLinecap="round">
      <path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94" stroke={hairColor} strokeWidth="20"/>
      {[116,128,140,160,173,185].map((x,i)=><g key={i}><path d={'M'+x+' 75 C'+(x-6)+' 120 '+(x+5)+' 160 '+(x+(i%2?8:-4))+' 210 C'+(x+(i%2?11:-5))+' 252 '+(x+(i%2?7:-4))+' 285 '+(x+(i%2?10:-6))+' 326'} stroke={hairColor} strokeWidth="9" strokeLinecap="round"/><path d={'M'+(x-2)+' 92 C'+(x-8)+' 138 '+(x+4)+' 180 '+(x+(i%2?6:-3))+' 222'} stroke="#80616a" strokeWidth="1.8" opacity=".55"/></g>)}
      <path d="M109 86 Q116 69 129 80 M171 79 Q185 68 191 89" stroke="#80616a" strokeWidth="2" opacity=".5"/>
    </g>;
    if (hairstyle === 'Braids') return <g data-part="hair-back" fill="none" strokeLinecap="round">
      <path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94" stroke={hairColor} strokeWidth="19"/>
      {[118,130,143,158,171,183].map((x,i)=><g key={i}><path d={'M'+x+' 76 C'+(x-4)+' 121 '+(x+3)+' 161 '+(x-2)+' 207 C'+(x+3)+' 248 '+(x-1)+' 288 '+x+' 337'} stroke={hairColor} strokeWidth="6.5"/><path d={'M'+x+' 82 l-4 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8'} stroke="#95727a" strokeWidth="1.7" opacity=".75" fill="none"/><path d={'M'+(x+2)+' 83 C'+(x+1)+' 135 '+(x+4)+' 179 '+(x+1)+' 230'} stroke="#3d2934" strokeWidth="1" opacity=".65"/></g>)}
    </g>;
    if (hairstyle === 'Twists') return <g data-part="hair-back" fill="none" strokeLinecap="round">
      <path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94" stroke={hairColor} strokeWidth="19"/>
      {[119,134,166,181].map((x,i)=><g key={i}><path d={'M'+x+' 75 C'+(x-4)+' 132 '+(x+5)+' 179 '+x+' 235 C'+(x+3)+' 272 '+x+' 301 '+x+' 325'} stroke={hairColor} strokeWidth="10"/><path d={'M'+(x-4)+' 97 Q'+(x+7)+' 104 '+(x-3)+' 113 Q'+(x+8)+' 122 '+(x-2)+' 131 Q'+(x+8)+' 140 '+(x-1)+' 149 Q'+(x+8)+' 158 '+(x)+' 167 Q'+(x+8)+' 177 '+(x+1)+' 186 Q'+(x+8)+' 195 '+(x+1)+' 204 Q'+(x+8)+' 214 '+x+' 224'} stroke="#98747b" strokeWidth="2" opacity=".75" fill="none"/></g>)}
    </g>;
    if (hairstyle === 'Ponytail') return <g data-part="hair-back">
      <path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94 L188 144 Q177 131 170 116 L126 118Z" fill={hairColor} stroke="#30222b" strokeWidth="2"/>
      <path d="M176 53 C205 49 220 72 212 112 C209 143 222 165 202 190 C191 166 194 145 187 124 C176 101 174 76 176 53Z" fill={hairColor} stroke="#30222b" strokeWidth="2"/>
      <path d="M180 70 Q205 82 204 113 Q202 149 211 162" fill="none" stroke="#80616a" strokeWidth="3" opacity=".7"/>
      <path d="M176 62 Q185 72 197 69" stroke="#d0a16a" strokeWidth="4" fill="none"/>
    </g>;
    if (hairstyle === 'Bun') return <g data-part="hair-back">
      <path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94 L185 148 L117 148Z" fill={hairColor} stroke="#30222b" strokeWidth="2"/>
      <ellipse cx="151" cy="22" rx="22" ry="20" fill={hairColor} stroke="#30222b" strokeWidth="2"/>
      <path d="M137 13 Q151 2 165 15 M132 23 Q148 11 168 24" stroke="#80616a" strokeWidth="2" fill="none"/>
    </g>;
    if (hairstyle === 'Short bob') return <g data-part="hair-back">
      <path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94 L193 173 Q180 195 167 176 L134 176 Q118 194 107 171Z" fill={hairColor} stroke="#30222b" strokeWidth="2"/>
      <path d="M116 97 Q109 142 117 168 M184 96 Q192 137 184 168" fill="none" stroke="#80616a" strokeWidth="2" opacity=".65"/>
    </g>;
    if (hairstyle === 'Wavy long') return <g data-part="hair-back">
      <path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94 Q204 140 188 172 Q204 210 185 250 Q197 284 179 328 L164 326 Q178 284 166 254 Q181 210 164 175 Q179 132 165 102 L132 102 Q120 137 135 174 Q120 211 135 249 Q118 288 132 328 L117 326 Q103 289 119 250 Q100 210 116 174 Q101 137 111 91Z" fill={hairColor} stroke="#30222b" strokeWidth="2"/>
      <path d="M117 133 Q133 155 119 182 Q135 210 120 237 M183 133 Q169 157 184 183 Q168 211 184 239" fill="none" stroke="#80616a" strokeWidth="2.4"/>
    </g>;
    if (hairstyle === 'Straight long') return <g data-part="hair-back">
      <path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94 L192 326 L174 335 L166 125 L134 125 L127 335 L109 326Z" fill={hairColor} stroke="#30222b" strokeWidth="2"/>
      <path d="M119 132 L116 308 M181 132 L184 308" stroke="#80616a" strokeWidth="2.4" opacity=".7"/>
    </g>;
    return <g data-part="hair-back"><path d="M111 91 C108 48 128 22 151 23 C179 22 197 49 190 94 L192 326 L174 335 L166 125 L134 125 L127 335 L109 326Z" fill={hairColor} stroke="#30222b" strokeWidth="2"/></g>;
  })();

  const frontHair = (
    <g data-part="hair-front" fill={hairColor} stroke="#30222b" strokeWidth="1.8" strokeLinejoin="round">
      <path d={scalpCap}/>
      {hairstyle === 'Afro' && <g stroke="none">
        {[[112,60,10],[126,37,11],[145,25,10],[166,27,11],[185,45,10],[194,68,9],[108,83,9],[192,89,9]].map((c,i)=><circle key={i} cx={c[0]} cy={c[1]} r={c[2]} fill={hairColor}/>)}
      </g>}
      {hairstyle === 'Natural curls' && <g stroke="none">
        {[[116,60,8],[130,38,9],[146,30,8],[166,31,9],[183,49,8],[194,70,8],[109,82,8],[192,92,8]].map((c,i)=><circle key={i} cx={c[0]} cy={c[1]} r={c[2]} fill={hairColor}/>)}
      </g>}
      {hairstyle === 'Locs' && <g fill="none" stroke={hairColor} strokeWidth="7" strokeLinecap="round"><path d="M120 66 Q113 91 121 116"/><path d="M132 56 Q126 86 133 112"/><path d="M169 56 Q177 87 169 111"/><path d="M181 67 Q190 90 181 116"/></g>}
      {hairstyle === 'Braids' && <path d="M117 80 Q130 67 143 72 M158 72 Q173 66 185 81" fill="none" stroke="#98747b" strokeWidth="1.7"/>
      }
      {hairstyle === 'Twists' && <path d="M118 78 Q129 67 139 76 Q150 65 161 76 Q172 66 184 79" fill="none" stroke="#98747b" strokeWidth="2"/>
      }
      {hairstyle === 'Wavy long' && <path d="M112 88 Q129 64 140 77 Q151 87 163 72 Q177 63 189 87" fill="none" stroke="#9d7d80" strokeWidth="2"/>
      }
      {hairstyle === 'Straight long' && <path d="M112 89 Q128 70 141 74 Q162 62 189 88" fill="none" stroke="#8f7078" strokeWidth="2"/>
      }
      {hairstyle === 'Short bob' && <path d="M111 84 Q134 48 151 58 Q171 49 190 85 Q171 75 158 75 Q140 85 124 75Z" stroke="none"/>
      }
      {hairstyle === 'Side part' && <path d="M111 83 Q130 47 153 27 Q150 67 178 72 Q146 91 111 83Z" stroke="none"/>
      }
      {hairstyle === 'Bun' && <path d="M115 86 Q134 53 151 58 Q171 51 187 88 Q166 75 150 76 Q130 86 115 86Z" stroke="none"/>
      }
      {hairstyle === 'Ponytail' && <path d="M113 88 Q130 54 151 58 Q173 51 189 88 Q168 75 151 76 Q130 85 113 88Z" stroke="none"/>
      }
    </g>
  );

  const topShape = topStyle === 'Tank top'
    ? 'M112 165 Q124 155 137 157 L143 174 L157 174 L163 157 Q176 155 188 165 L188 291 Q150 303 112 291Z'
    : topStyle === 'Crop top'
      ? 'M109 164 Q128 151 150 159 Q172 151 191 164 L187 243 Q150 253 113 243Z'
      : topStyle === 'Off-shoulder'
        ? 'M108 177 Q128 164 140 174 Q150 180 160 174 Q174 164 192 177 L188 291 Q150 303 112 291Z'
        : topStyle === 'Blouse'
          ? 'M108 164 Q127 151 150 160 Q173 151 192 164 L189 291 Q150 303 111 291Z'
          : topStyle === 'Oversized tee'
            ? 'M103 167 Q126 148 150 158 Q174 148 197 167 L201 313 Q150 324 99 313Z'
            : topStyle === 'Hoodie' || topStyle === 'Sweatshirt'
              ? 'M104 164 Q126 148 150 158 Q174 148 196 164 L199 306 Q150 319 101 306Z'
              : topStyle === 'Jacket'
                ? 'M108 164 Q127 151 150 160 Q173 151 192 164 L189 291 Q150 303 111 291Z'
                : topStyle === 'Bodysuit'
                  ? 'M109 164 Q128 151 150 159 Q172 151 191 164 L190 307 Q150 320 110 307Z'
                  : 'M108 164 Q127 151 150 159 Q173 151 192 164 L189 291 Q150 303 111 291Z';

  const legLeft = 'M119 289 Q133 298 149 293 L151 410 Q148 436 143 463 L137 581 Q126 589 114 582 L121 462 Q126 435 122 410 Q112 348 119 289Z';
  const legRight = 'M181 293 Q197 298 181 289 Q188 348 178 410 Q174 435 179 462 L186 582 Q174 589 163 581 L157 463 Q152 436 149 410 L151 293Z';

  return (
    <div className={'avatar-art character-illustration hc-character-rig' + (large ? ' avatar-large' : '')} aria-label={character.name + ' customizable animated character'}>
      <svg className={'avatar-svg hc-character-svg hc-expression-' + expression} viewBox={large ? '0 0 300 640' : '78 10 144 255'} role="img" aria-label={character.name + ', ' + (character.gender || 'Female') + ' character'}>
        <defs>
          <linearGradient id={id + '-skin'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff4e9" stopOpacity=".36"/><stop offset=".22" stopColor={skin}/><stop offset="1" stopColor={skin}/></linearGradient>
          <linearGradient id={id + '-top'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".24"/><stop offset=".28" stopColor={topColor}/><stop offset="1" stopColor={topColor}/></linearGradient>
          <linearGradient id={id + '-bottom'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16"/><stop offset=".3" stopColor={bottomColor}/><stop offset="1" stopColor={bottomColor}/></linearGradient>
          <linearGradient id={id + '-hair'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16"/><stop offset=".32" stopColor={hairColor}/><stop offset="1" stopColor={hairColor}/></linearGradient>
        </defs>

        <ellipse cx="150" cy="620" rx="56" ry="8" fill="#3a2d38" opacity=".12"/>
        {backHair}

        <g className="hc-rig-body" transform={'translate(150 0) scale(' + shapeScale + ' 1) translate(-150 0)'}>
          {/* Bare legs are drawn first so shorts, skirts and footwear can layer independently. */}
          <g data-part="legs" fill={'url(#' + id + '-skin)'} stroke="#352832" strokeWidth="2.1" strokeLinejoin="round">
            <path d={legLeft}/>
            <path d={legRight}/>
          </g>
          {/* Neck, shoulders, waist and arms form one consistent body underneath the clothes. */}
          <path data-part="neck" d="M139 131 L139 164 Q150 174 161 164 L161 131Z" fill={'url(#' + id + '-skin)'} stroke="#352832" strokeWidth="1.8"/>
          <path data-part="torso-skin" d={male ? 'M105 159 Q127 145 150 151 Q173 145 195 159 L204 224 Q191 265 187 295 Q150 310 113 295 Q109 265 96 224Z' : 'M111 160 Q130 148 150 156 Q170 148 189 160 L198 222 Q183 264 183 294 Q150 306 117 294 Q117 264 102 222Z'} fill={'url(#' + id + '-skin)'} stroke="#352832" strokeWidth="2.1" strokeLinejoin="round"/>
          <g data-part="arms" fill={'url(#' + id + '-skin)'} stroke="#352832" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M112 164 Q99 170 99 194 L94 246 Q91 267 96 289 Q98 299 106 298 Q114 296 112 285 L111 252 L124 205 L132 177Z"/>
            <path d="M188 164 Q201 170 201 194 L206 246 Q209 267 204 289 Q202 299 194 298 Q186 296 188 285 L189 252 L176 205 L168 177Z"/>
            <path d="M96 286 Q90 295 95 306 Q101 314 109 304 L110 294Z"/>
            <path d="M204 286 Q210 295 205 306 Q199 314 191 304 L190 294Z"/>
          </g>
          {/* Individual top garment. Its outline and seam details change with the selected cut. */}
          <g data-part="top" stroke="#332833" strokeWidth="2.1" strokeLinejoin="round">
            <path d={topShape} fill={'url(#' + id + '-top)'}/>
            {(topStyle === 'Fitted tee' || topStyle === 'Oversized tee') && <g fill="none" stroke={palette.accent} strokeWidth="2.2"><path d="M111 177 Q100 188 99 209"/><path d="M189 177 Q200 188 201 209"/><path d="M121 287 Q150 297 179 287"/></g>}
            {(topStyle === 'Tank top' || topStyle === 'Crop top' || topStyle === 'Bodysuit') && <g fill="none" stroke={palette.accent} strokeWidth="2.5"><path d="M136 159 L142 176 L158 176 L164 159"/></g>}
            {topStyle === 'Crop top' && <path d="M113 243 Q150 253 187 243" fill="none" stroke="#302a32" strokeWidth="2.2"/>}
            {topStyle === 'Off-shoulder' && <path d="M109 178 Q150 195 191 178" fill="none" stroke={palette.accent} strokeWidth="3.2"/>}
            {topStyle === 'Blouse' && <g><path d="M139 161 L150 182 L161 161 L157 191 L143 191Z" fill="#fff" fillOpacity=".34" stroke={palette.accent}/><path d="M150 190 L150 286" stroke={palette.accent} strokeWidth="1.7"/>{[210,230,250,270].map(y=><circle key={y} cx="150" cy={y} r="2.1" fill={palette.accent} stroke="none"/>)}</g>}
            {topStyle === 'Jacket' && <g fill="none"><path d="M130 162 L145 192 L139 219 L126 205 L132 291" stroke={palette.accent} strokeWidth="3"/><path d="M170 162 L155 192 L161 219 L174 205 L168 291" stroke={palette.accent} strokeWidth="3"/><path d="M150 194 L150 288" stroke="#fff" strokeOpacity=".55" strokeWidth="1.3"/></g>}
            {topStyle === 'Hoodie' && <g><path d="M128 160 Q150 139 172 160 Q171 183 150 190 Q129 183 128 160Z" fill={topColor} stroke={palette.accent}/><path d="M139 206 L150 215 L161 206 M150 215 L150 238" fill="none" stroke={palette.accent} strokeWidth="2"/><path d="M127 271 Q150 262 173 271 L171 288 Q150 294 129 288Z" fill={topColor} stroke={palette.accent}/></g>}
            {topStyle === 'Sweatshirt' && <path d="M116 281 Q150 290 184 281" stroke={palette.accent} strokeWidth="5" fill="none"/>}
            {topStyle === 'Bodysuit' && <path d="M122 288 Q150 305 178 288 L171 308 Q150 320 129 308Z" fill={topColor} stroke={palette.accent}/>}
          </g>

          {/* Bottom garments: separate legs, waistband, pockets, hems and seams. */}
          <g data-part="bottom" stroke="#302833" strokeWidth="2" strokeLinejoin="round">
            {isSkirt
              ? <g>
                  <path d={isLongSkirt ? 'M113 284 Q150 298 187 284 L202 574 Q150 589 98 574Z' : 'M113 284 Q150 298 187 284 L195 402 Q150 414 105 402Z'} fill={'url(#' + id + '-bottom)'}/>
                  <path d="M113 292 Q150 304 187 292" fill="none" stroke={palette.accent} strokeWidth="2.4"/>
                  <path d={isLongSkirt ? 'M150 306 L150 573 M118 306 Q130 430 123 566 M182 306 Q170 430 177 566' : 'M150 305 L150 404 M127 308 Q134 358 128 400 M173 308 Q166 358 172 400'} fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="2"/>
                  {isLongSkirt && <path d="M102 565 Q150 581 198 565" fill="none" stroke={palette.accent} strokeWidth="2"/>}
                </g>
              : isShorts
                ? <g>
                    <path d="M114 284 Q150 298 186 284 L188 368 Q169 377 151 365 L150 351 L149 365 Q131 377 112 368Z" fill={'url(#' + id + '-bottom)'}/>
                    <path d="M114 295 Q150 307 186 295 M150 305 L150 365" fill="none" stroke={palette.accent} strokeWidth="2"/>
                    <path d="M120 325 Q132 330 143 326 M157 326 Q169 330 180 325" fill="none" stroke="#fff" strokeOpacity=".24" strokeWidth="1.5"/>
                    {bottomStyle === 'Denim shorts' && <g fill="none" stroke={palette.accent} strokeWidth="2"><path d="M113 362 Q132 370 149 360"/><path d="M151 360 Q168 370 187 362"/><path d="M125 310 L121 345 M175 310 L179 345"/></g>}
                </g>
                : <g>
                    <path d="M114 283 Q150 299 186 283 L151 410 Q149 432 143 462 L137 582 Q126 590 114 582 L121 462 Q126 435 122 410Z" fill={'url(#' + id + '-bottom)'}/>
                    <path d="M186 283 Q150 299 114 283 L149 410 Q151 432 157 462 L163 582 Q174 590 186 582 L179 462 Q174 435 178 410Z" fill="none" stroke="none"/>
                    <path d="M186 283 Q150 299 114 283 L149 410 Q151 432 157 462 L163 582 Q174 590 186 582 L179 462 Q174 435 178 410Z" fill={'url(#' + id + '-bottom)'}/>
                    <path d="M114 295 Q150 309 186 295" fill="none" stroke={palette.accent} strokeWidth="2.6"/>
                    {bottomStyle === 'High-waisted jeans' && <path d="M114 284 Q150 300 186 284 L186 311 Q150 324 114 311Z" fill={bottomColor} stroke={palette.accent} strokeWidth="1.8"/>}
                    {(bottomStyle === 'Straight jeans' || bottomStyle === 'High-waisted jeans' || bottomStyle === 'Denim shorts' || bottomStyle === 'Cargo pants') && <g fill="none" stroke={palette.accent} strokeWidth="1.8"><path d="M150 307 L150 343 Q145 351 150 359"/><path d="M120 313 Q133 329 145 328"/><path d="M180 313 Q167 329 155 328"/><path d="M122 405 Q135 414 145 405 M178 405 Q165 414 155 405"/></g>}
                    {bottomStyle === 'Cargo pants' && <g fill={bottomColor} stroke={palette.accent} strokeWidth="1.7"><path d="M115 365 L137 370 L135 405 L113 402Z"/><path d="M163 370 L185 365 L187 402 L165 405Z"/><path d="M116 372 L135 376 M165 376 L184 372"/></g>}
                    {bottomStyle === 'Joggers' && <g fill="none" stroke={palette.accent} strokeWidth="3"><path d="M116 566 Q126 577 138 568"/><path d="M162 568 Q174 577 184 566"/></g>}
                    {bottomStyle === 'Leggings' && <g fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.4"><path d="M150 324 L143 562 M150 324 L163 562"/></g>}
                </g>}
          </g>

          {/* The feet are separate from shoes so open-toe footwear can show actual toes. */}
          <g data-part="feet" stroke="#302833" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M126 574 Q132 582 132 592 L118 601 Q106 606 108 614 Q111 619 151 617 Q159 614 151 606 L145 590 L143 575Z" fill={'url(#' + id + '-skin)'}/>
            <path d="M174 574 Q168 582 168 592 L182 601 Q194 606 192 614 Q189 619 149 617 Q141 614 149 606 L155 590 L157 575Z" fill={'url(#' + id + '-skin)'}/>
            {!openToe && <g fill={shoeColor} stroke="#302833" strokeWidth="2"><path d={shoeStyle === 'Boots' ? 'M121 552 L144 552 L151 610 Q134 622 104 615 Q102 606 118 594Z' : shoeStyle === 'Heels' ? 'M126 576 L144 576 L151 604 Q141 616 105 613 Q104 604 119 592Z' : 'M122 578 L145 578 L153 606 Q142 620 105 613 Q102 603 117 591Z'}/><path d={shoeStyle === 'Boots' ? 'M159 552 L179 552 L182 594 Q198 606 196 615 Q166 622 149 610Z' : shoeStyle === 'Heels' ? 'M156 576 L174 576 L181 592 Q196 604 195 613 Q159 616 149 604Z' : 'M155 578 L178 578 L183 591 Q198 603 195 613 Q158 620 147 606Z'}/></g>}
            {openToe && <g fill="none" stroke="#302833" strokeWidth="1.7">
              <path d={shoeStyle === 'Slippers' ? 'M109 604 Q126 597 151 606 L151 617 Q127 623 108 615Z' : shoeStyle === 'Sandals' ? 'M108 606 Q128 598 151 608 L151 617 Q127 623 108 615Z' : shoeStyle === 'Open-toe slides' ? 'M109 604 Q129 598 151 606 L151 617 Q127 623 108 615Z' : 'M109 608 Q127 618 151 614 M149 614 Q173 618 192 608'}/>
              {shoeStyle !== 'Barefoot' && <path d={shoeStyle === 'Slippers' ? 'M119 593 Q132 584 148 594 L148 605 Q132 600 117 605Z' : shoeStyle === 'Sandals' ? 'M115 594 L145 602 M155 602 L185 594 M128 587 L136 599 M164 599 L172 587' : 'M116 592 Q132 584 147 593 L148 601 Q132 596 116 602 M184 592 Q168 584 153 593 L152 601 Q168 596 184 602' } fill={shoeColor} stroke={shoeColor} strokeWidth="5" strokeLinecap="round"/>}
            </g>}
            {openToe && <g fill={skin} stroke="#302833" strokeWidth="1.1">
              {[0,1,2,3].map(i=><ellipse key={'lt'+i} cx={112+i*7.2} cy={609-i*1.3} rx={i===0?3.4:2.4} ry={i===0?4.2:3.2}/>)}
              {[0,1,2,3].map(i=><ellipse key={'rt'+i} cx={188-i*7.2} cy={609-i*1.3} rx={i===0?3.4:2.4} ry={i===0?4.2:3.2}/>)}
              {[0,1,2,3].map(i=><path key={'ln'+i} d={'M'+(111+i*7.2)+' 608 l2 -1'} stroke="#f6d7ca" strokeWidth="1"/>)}
              {[0,1,2,3].map(i=><path key={'rn'+i} d={'M'+(189-i*7.2)+' 608 l-2 -1'} stroke="#f6d7ca" strokeWidth="1"/>)}
            </g>}
            {shoeStyle === 'Heels' && <g fill="none" stroke="#302833" strokeWidth="2.8"><path d="M138 603 L136 623 L126 623"/><path d="M162 603 L164 623 L174 623"/></g>}
          </g>
        </g>

        {/* Hair behind the face and shoulders; each texture uses its own construction. */}
        <g data-part="neck-and-head">
          <path d="M141 130 L141 162 Q150 171 159 162 L159 130Z" fill={'url(#' + id + '-skin)'} stroke="#302833" strokeWidth="1.8"/>
          <path d={facePath} fill={'url(#' + id + '-skin)'} stroke="#302833" strokeWidth="2.1" strokeLinejoin="round"/>
          <path d="M115 101 Q108 113 119 121 M185 101 Q192 113 181 121" stroke="#302833" strokeWidth="1.7" fill="none"/>
          {character.makeup === 'Soft glam' && <path d="M126 93 Q139 103 149 94 M151 94 Q163 103 176 93" stroke="#98647c" strokeWidth="2" fill="none" opacity=".55"/>}
          {brows}
          <g className="hc-rig-eyes" data-part="eyes">
            {closedEyes
              ? <g fill="none" stroke="#302833" strokeWidth="2.4" strokeLinecap="round"><path d="M127 94 Q138 102 149 94"/><path d="M151 94 Q163 102 175 94"/></g>
              : <g>
                  <path d={leftEye} fill="#fffaf5" stroke="#302833" strokeWidth="1.5"/>
                  <path d={rightEye} fill="#fffaf5" stroke="#302833" strokeWidth="1.5"/>
                  <ellipse cx={expression === 'thinking' ? 141 : 138} cy={expression === 'thinking' ? 87 : 92} rx="4.1" ry="5.4" fill={eyeColor}/>
                  <ellipse cx={expression === 'thinking' ? 165 : 163} cy={expression === 'thinking' ? 87 : 92} rx="4.1" ry="5.4" fill={eyeColor}/>
                  <circle cx={expression === 'thinking' ? 141 : 138} cy={expression === 'thinking' ? 87 : 92} r="2.3" fill="#17141a"/>
                  <circle cx={expression === 'thinking' ? 165 : 163} cy={expression === 'thinking' ? 87 : 92} r="2.3" fill="#17141a"/>
                  <circle cx="140" cy="89" r="1.4" fill="#fff"/><circle cx="165" cy="89" r="1.4" fill="#fff"/>
                </g>}
            {expression === 'sleeping' && <path d="M126 91 Q138 99 149 91 M151 91 Q163 99 175 91" stroke="#302833" strokeWidth="2" fill="none"/>}
          </g>
          <path d={character.noseShape === 'Button' ? 'M149 103 Q146 115 150 117' : character.noseShape === 'Defined' ? 'M150 102 L146 116 Q150 119 154 116' : 'M150 103 Q147 114 150 117'} stroke="#8b5b4d" strokeWidth="1.7" fill="none" strokeLinecap="round"/>
          <path d={mouthPath} fill={expression === 'giggling' || expression === 'laughing' || expression === 'surprised' ? '#9e5661' : 'none'} stroke="#8d4d58" strokeWidth={character.lipShape === 'Full' ? 2.8 : 2.2} strokeLinecap="round"/>
          {character.freckles && <g fill="#815246" opacity=".68"><circle cx="127" cy="112" r="1.5"/><circle cx="132" cy="116" r="1.2"/><circle cx="138" cy="113" r="1.1"/><circle cx="162" cy="113" r="1.1"/><circle cx="168" cy="116" r="1.2"/><circle cx="173" cy="112" r="1.5"/></g>}
          {character.facialHair && character.facialHair !== 'None' && male && <path d="M130 119 Q150 148 170 119 Q166 153 150 154 Q134 153 130 119Z" fill={hairColor} opacity=".82"/>}
        </g>

        {frontHair}
        {glasses !== 'None' && <g data-part="glasses" fill="none" stroke="#302833" strokeWidth="2.2"><path d="M123 86 Q137 80 149 87 L149 101 Q137 108 126 100Z"/><path d="M151 87 Q163 80 177 86 L174 100 Q163 108 151 101Z"/><path d="M149 91 L151 91"/></g>}
        {earrings !== 'None' && <g data-part="earrings" fill="none" stroke="#d8b36f" strokeWidth="2.6">
          {earrings === 'Gold hoops' && <g><circle cx="115" cy="117" r="6.2"/><circle cx="185" cy="117" r="6.2"/></g>}
          {earrings === 'Studs' && <g fill="#d8b36f"><circle cx="115" cy="117" r="3.2"/><circle cx="185" cy="117" r="3.2"/></g>}
          {earrings === 'Drops' && <g><path d="M115 116 L115 126 L111 132 L119 132 L115 126"/><path d="M185 116 L185 126 L181 132 L189 132 L185 126"/></g>}
        </g>}
        {necklace !== 'None' && <g data-part="necklace" fill="none" stroke="#d8b36f" strokeWidth="2.4">
          <path d={necklace === 'Layered' ? 'M130 157 Q150 182 170 157 M135 160 Q150 190 165 160' : 'M132 157 Q150 183 168 157'}/>
          {necklace === 'Pendant' && <path d="M150 178 L145 185 L150 191 L155 185Z" fill="#d8b36f"/>}
        </g>}
        {wristwear !== 'None' && <g data-part="wristwear" fill="none" stroke="#d8b36f" strokeWidth="2.7">
          {wristwear === 'Watch' && <g><rect x="91" y="285" width="12" height="18" rx="3" fill="#d8b36f" stroke="#8b6d52"/><rect x="93" y="289" width="8" height="10" rx="1" fill="#f4e4c2" stroke="none"/></g>}
          {wristwear === 'Bracelet' && <path d="M92 292 Q100 298 109 292"/>}
          {wristwear === 'Bangles' && <g><path d="M92 288 Q100 294 109 288"/><path d="M92 294 Q100 300 109 294"/><path d="M92 300 Q100 306 109 300"/></g>}
        </g>}
        {hairAccessory === 'Headband' && <path data-part="headband" d="M112 72 Q150 37 189 72" stroke="#c18b9c" strokeWidth="5" fill="none"/>}
        {hairAccessory === 'Clips' && <g data-part="hair-clips" stroke="#e4c37c" strokeWidth="3" strokeLinecap="round"><path d="M174 47 L184 56 M184 47 L174 56"/><path d="M117 53 L127 62 M127 53 L117 62"/></g>}
        {hairAccessory === 'Scarf' && <path data-part="hair-scarf" d="M113 66 Q150 88 188 66" stroke="#d78ca0" strokeWidth="7" fill="none"/>}
        {handbag !== 'None' && <g data-part="handbag" stroke="#302833" strokeWidth="1.8"><path d="M184 188 Q209 213 214 269" stroke="#6a4b49" fill="none" strokeWidth="3"/><path d="M197 269 Q213 259 229 269 L232 302 Q214 311 196 302Z" fill={handbag === 'Backpack' ? '#697e90' : '#8b637a'}/><path d="M202 272 Q214 280 226 272" stroke={palette.accent} fill="none"/></g>}
      </svg>
    </div>
  );
}
