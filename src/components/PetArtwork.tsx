import { useId } from 'react';

type PetProfile = {
  type: 'Dog' | 'Cat' | 'Rabbit' | 'Hamster' | 'Guinea pig' | 'Bird' | 'Turtle' | 'Fish';
  name: string;
  fur: string;
  mood: 'Playful' | 'Curious' | 'Sleepy';
  breed?: string;
  body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy';
  coat?: 'Short' | 'Medium' | 'Long';
  pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes';
  eyeColor?: string;
  accessory?: string;
};

type Props = { pet: PetProfile; small?: boolean };

export function PetArtwork({ pet, small = false }: Props) {
  const id = useId().replace(/:/g, '');
  const fur = pet.fur || '#c58a5b';
  const eye = pet.eyeColor || '#302735';
  const muzzle = '#f5e9db';
  const sleepy = pet.mood === 'Sleepy';
  const curious = pet.mood === 'Curious';
  const body = pet.body || 'Standard';
  const coat = pet.coat || 'Short';
  const accessory = pet.accessory || 'None';
  const headTransform = curious ? 'rotate(-7 166 86)' : undefined;

  return (
    <div className={'pet-art pet-sketch-art' + (small ? ' pet-art-small' : '')} aria-label={pet.name + ', a hand-drawn ' + (pet.breed || pet.type) + ', ' + pet.mood.toLowerCase()}>
      <svg viewBox="0 0 260 210" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={id + '-fur'} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".22"/>
            <stop offset=".32" stopColor={fur}/>
            <stop offset="1" stopColor={fur}/>
          </linearGradient>
          <linearGradient id={id + '-muzzle'} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fffdf8"/>
            <stop offset="1" stopColor={muzzle}/>
          </linearGradient>
          <filter id={id + '-ink'} x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves="1" seed="4" result="grain"/>
            <feDisplacementMap in="SourceGraphic" in2="grain" scale=".45" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs>
        <ellipse cx="133" cy="190" rx="91" ry="9" fill="#463938" opacity=".12"/>

        <g filter={'url(#' + id + '-ink)'} stroke="#34292b" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          {pet.type === 'Dog' && <g>
            <path className="pet-tail" d="M69 127 C39 123 33 100 48 87 C55 81 64 87 62 96" fill="none" stroke={fur} strokeWidth="15"/>
            <path d="M57 125 C64 96 91 88 129 96 C158 98 183 120 183 151 C181 176 158 183 116 180 C79 180 56 163 57 125Z" fill={'url(#' + id + '-fur)'}/>
            <path d="M82 154 Q91 166 83 190 L65 190 Q64 174 70 158 M124 160 Q137 169 133 190 L114 190 Q112 174 115 160 M158 151 Q173 161 171 190 L151 190 Q150 169 151 156" fill={fur}/>
            <path d="M75 147 Q89 158 102 151 M119 151 Q136 160 150 151" fill="none" stroke="#f4d4ae" strokeWidth="2" opacity=".8"/>
            <g transform={headTransform} data-pet-head="true">
              <path d="M126 91 C119 62 133 34 164 31 C196 27 217 48 213 79 C212 110 195 129 168 129 C143 127 128 113 126 91Z" fill={'url(#' + id + '-fur)'}/>
              <path d="M137 54 C119 45 110 59 117 88 C121 108 135 111 146 99" fill={fur}/>
              <path d="M190 48 C215 37 229 54 224 85 C220 106 204 110 195 96" fill={fur}/>
              <path d="M144 94 Q166 84 190 94 Q200 105 188 118 Q165 133 144 116 Q134 106 144 94Z" fill={'url(#' + id + '-muzzle)'}/>
              {!sleepy ? <g fill={eye} stroke="none"><ellipse cx="151" cy="77" rx="5.3" ry="7"/><ellipse cx="187" cy="77" rx="5.3" ry="7"/><circle cx="153" cy="74" r="1.9" fill="#fff"/><circle cx="189" cy="74" r="1.9" fill="#fff"/></g> : <g fill="none" stroke="#34292b" strokeWidth="3"><path d="M143 79 Q151 86 159 79"/><path d="M179 79 Q187 86 195 79"/></g>}
              <ellipse cx="168" cy="101" rx="7" ry="5.3" fill="#33282b" stroke="none"/>
              <path d="M168 107 Q162 115 155 110 M168 107 Q175 115 182 110" fill="none" strokeWidth="2"/>
              {!sleepy && <path d={pet.mood === 'Playful' ? 'M159 115 Q168 135 180 115 Q179 134 168 135 Q158 132 159 115Z' : 'M160 117 Q168 124 177 117'} fill={pet.mood === 'Playful' ? '#c96b73' : 'none'} stroke="#6f454b" strokeWidth="2"/>}
              <path d="M143 67 Q151 62 159 67 M179 67 Q187 62 195 67" fill="none" stroke="#594345" strokeWidth="2"/>
            </g>
            <path d="M66 120 Q81 102 94 110 M80 169 Q92 174 102 169 M146 169 Q158 174 169 166" fill="none" stroke="#f2d2ac" strokeWidth="2" opacity=".7"/>
          </g>}

          {pet.type === 'Cat' && <g>
            {pet.breed === 'Persian' ? <g>
              {/* Persian silhouette: broad round body, full ruff, round head and tiny ears set into the top of the head. */}
              <path d="M55 145 C48 119 65 99 91 99 C106 82 137 83 153 98 C181 91 207 110 207 142 C207 170 184 184 132 184 C83 184 59 171 55 145Z" fill={'url(#' + id + '-fur)'}/>
              <path d="M74 137 Q61 119 75 109 M88 158 Q72 150 78 137 M106 169 Q91 158 99 144 M155 169 Q170 157 164 143 M184 153 Q199 140 187 124" fill="none" stroke={fur} strokeWidth="8" strokeLinecap="round"/>
              <path d="M81 145 C73 122 91 108 108 109 C124 93 151 95 165 110 C185 107 198 124 190 146 C181 168 98 174 81 145Z" fill={'url(#' + id + '-fur)'}/>
              <path d="M111 62 Q107 43 121 38 Q135 35 143 56 Q158 35 174 40 Q187 47 178 65" fill={fur} strokeWidth="3"/>
              <path d="M119 53 Q124 47 132 59 M158 59 Q169 46 177 54" fill="#d99a9c" strokeWidth="1.5"/>
              <path d="M88 88 C88 58 113 38 148 38 C182 38 205 59 204 91 C203 122 180 140 146 140 C111 140 88 119 88 88Z" fill={'url(#' + id + '-fur)'}/>
              <path d="M91 84 Q82 66 98 53 M100 55 Q112 35 129 43 M172 43 Q191 34 201 58 M198 72 Q212 89 199 108" fill="none" stroke={fur} strokeWidth="8" strokeLinecap="round"/>
              <path d="M107 100 Q119 91 132 100 M160 100 Q174 91 185 100" fill="none" stroke="#594345" strokeWidth="2"/>
              {!sleepy ? <g fill={eye} stroke="none"><ellipse cx="124" cy="88" rx="5.2" ry="6.5"/><ellipse cx="169" cy="88" rx="5.2" ry="6.5"/><circle cx="126" cy="86" r="1.7" fill="#fff"/><circle cx="171" cy="86" r="1.7" fill="#fff"/></g> : <g fill="none" stroke="#34292b" strokeWidth="3"><path d="M115 91 Q124 98 133 91"/><path d="M160 91 Q169 98 178 91"/></g>}
              <ellipse cx="147" cy="108" rx="31" ry="23" fill={'url(#' + id + '-muzzle)'}/>
              <ellipse cx="147" cy="103" rx="6" ry="4.5" fill="#a96878" strokeWidth="1.2"/>
              <path d="M147 108 Q140 116 133 111 M147 108 Q154 116 161 111" fill="none" strokeWidth="2"/>
              <path d="M121 108 L99 104 M122 115 L101 118 M174 108 L195 104 M173 115 L194 118" fill="none" stroke="#5b4848" strokeWidth="1.5"/>
              <path d="M78 128 Q65 137 77 151 M190 128 Q205 139 193 153" fill="none" stroke="#fff" strokeWidth="3" opacity=".38"/>
            </g> : <g>
              <path className="pet-tail" d="M69 145 C40 153 36 123 51 112 C61 104 70 116 63 125" fill="none" stroke={fur} strokeWidth="12"/>
              <path d="M71 129 C78 96 111 93 143 105 C171 116 180 148 160 173 Q113 189 77 169Z" fill={'url(#' + id + '-fur)'}/>
              <path d="M91 158 L86 189 L105 189 L112 163 M140 160 L145 190 L163 189 L160 151" fill={fur}/>
              <g transform={headTransform}>
                <path d="M122 75 L122 27 L156 52 Q176 42 209 24 L207 81 Q204 124 166 128 Q128 121 122 75Z" fill={'url(#' + id + '-fur)'}/>
                <path d="M132 55 L131 38 L149 57 M184 56 L200 37 L198 60" fill="#d88f91" strokeWidth="1.7"/>
                {!sleepy ? <g fill={eye} stroke="none"><ellipse cx="148" cy="83" rx="4.7" ry="7"/><ellipse cx="183" cy="83" rx="4.7" ry="7"/></g> : <g fill="none"><path d="M140 85 Q149 92 157 85 M175 85 Q183 92 192 85"/></g>}
                <path d="M160 98 L169 98 L165 103Z" fill="#a96878" strokeWidth="1.5"/>
                <path d="M165 103 Q158 113 151 107 M165 103 Q173 113 180 107" fill="none" strokeWidth="2"/>
                <path d="M145 103 L115 99 M145 109 L116 114 M184 103 L213 99 M184 109 L213 115" fill="none" stroke="#5b4848" strokeWidth="1.4"/>
              </g>
              <path d="M96 142 Q119 151 140 142" fill="none" stroke="#f5d9bd" strokeWidth="2"/>
            </g>}
          </g>}

          {pet.type === 'Rabbit' && <g>
            <path d="M84 131 C82 99 113 89 147 100 C178 111 188 149 164 176 Q113 190 86 167Z" fill={'url(#' + id + '-fur)'}/>
            <path d="M96 45 C84 10 93 -2 109 8 C121 17 124 56 124 75 Q111 86 101 72Z" fill={'url(#' + id + '-fur)'}/>
            <path d="M147 45 C150 10 166 -1 178 13 C187 26 176 61 167 78 Q151 78 147 45Z" fill={'url(#' + id + '-fur)'}/>
            <path d="M102 17 Q105 40 112 65 M164 18 Q164 43 159 65" fill="none" stroke="#e7aab2" strokeWidth="7"/>
            <path d="M102 161 L98 190 L119 190 L124 166 M151 165 L160 190 L180 190 L169 158" fill={fur}/>
            <ellipse cx="162" cy="91" rx="35" ry="34" fill={'url(#' + id + '-fur)'}/>
            {!sleepy ? <g fill={eye} stroke="none"><circle cx="149" cy="85" r="4.4"/><circle cx="176" cy="85" r="4.4"/></g> : <path d="M141 87 Q149 94 157 87 M168 87 Q176 94 184 87" fill="none" strokeWidth="3"/>}
            <ellipse cx="162" cy="103" rx="7" ry="5" fill="#b97883"/>
            <path d="M162 108 Q153 116 147 109 M162 108 Q171 116 178 109" fill="none" strokeWidth="2"/>
            <circle cx="67" cy="149" r="13" fill={muzzle}/>
          </g>}

          {pet.type === 'Hamster' && <g>
            <ellipse cx="120" cy="137" rx="72" ry="49" fill={'url(#' + id + '-fur)'}/>
            <path d="M95 44 Q101 16 120 30 Q133 14 148 37" fill={fur}/>
            <circle cx="164" cy="91" r="48" fill={'url(#' + id + '-fur)'}/>
            <ellipse cx="134" cy="99" rx="18" ry="19" fill="#f3dcd0" strokeWidth="1.4"/>
            <ellipse cx="190" cy="99" rx="18" ry="19" fill="#f3dcd0" strokeWidth="1.4"/>
            {!sleepy ? <g fill={eye} stroke="none"><circle cx="149" cy="78" r="4.5"/><circle cx="179" cy="78" r="4.5"/></g> : <path d="M141 81 Q149 88 157 81 M171 81 Q179 88 187 81" fill="none" strokeWidth="3"/>}
            <ellipse cx="164" cy="104" rx="6" ry="5" fill="#a96e79"/>
            <path d="M164 109 Q156 116 151 110 M164 109 Q172 116 177 110" fill="none" strokeWidth="2"/>
            <path d="M77 166 L73 190 M146 169 L148 191" stroke={fur} strokeWidth="12"/>
          </g>}

          {pet.type === 'Guinea pig' && <g>
            <path d="M47 129 C47 92 82 91 119 103 C147 89 180 103 196 133 C205 159 174 179 126 181 C77 181 47 163 47 129Z" fill={'url(#' + id + '-fur)'}/>
            <ellipse cx="184" cy="109" rx="29" ry="27" fill={'url(#' + id + '-fur)'}/>
            <path d="M164 87 Q170 71 182 85 M201 88 Q212 73 218 95" fill={fur}/>
            {!sleepy ? <g fill={eye} stroke="none"><circle cx="177" cy="104" r="4"/><circle cx="196" cy="104" r="4"/></g> : <path d="M170 106 Q177 112 184 106 M189 106 Q196 112 203 106" fill="none" strokeWidth="3"/>}
            <ellipse cx="196" cy="118" rx="10" ry="7" fill={muzzle}/>
            <path d="M190 121 Q196 128 203 121" fill="none" strokeWidth="2"/>
            <path d="M68 160 L64 189 M155 163 L158 190" stroke={fur} strokeWidth="12"/>
          </g>}

          {pet.type === 'Bird' && <g>
            <path d="M63 179 Q104 167 159 176" fill="none" stroke="#8c674b" strokeWidth="7"/>
            <path d="M102 153 C66 126 75 64 121 45 C160 27 197 53 198 98 C196 142 157 169 102 153Z" fill={'url(#' + id + '-fur)'}/>
            <path d="M111 97 Q71 78 79 135 Q102 152 140 128" fill="#fff" opacity=".20" strokeWidth="1.7"/>
            <path d="M188 85 L220 97 L189 109Z" fill="#e4a34c"/>
            {!sleepy ? <circle cx="177" cy="77" r="5" fill={eye} stroke="none"/> : <path d="M169 79 Q177 87 185 79" fill="none" strokeWidth="3"/>}
            <circle cx="179" cy="74" r="1.8" fill="#fff" stroke="none"/>
            <path d="M131 153 L128 174 M148 153 L151 174" stroke="#ba8247" strokeWidth="3"/>
            <path d="M88 95 Q99 66 121 64 M100 133 Q123 142 145 124" fill="none" stroke="#fff" strokeWidth="2" opacity=".48"/>
          </g>}

          {pet.type === 'Turtle' && <g>
            <path d="M49 133 C47 98 85 79 132 88 C177 83 205 109 207 141 C204 170 78 178 49 147Z" fill="#789a66"/>
            <path d="M68 129 C75 93 109 87 139 98 C165 101 190 117 188 143 C173 162 94 164 68 145Z" fill="#a9bd7d"/>
            <path d="M81 127 Q110 98 139 127 Q166 99 182 128 M111 98 L121 151 M154 102 L145 153" fill="none" stroke="#58754d" strokeWidth="3"/>
            <path d="M65 150 L46 177 L72 185 L91 158 M165 153 L182 180 L206 173 L190 146" fill="#789a66"/>
            <circle cx="211" cy="120" r="25" fill={'url(#' + id + '-fur)'}/>
            {!sleepy ? <circle cx="219" cy="112" r="4" fill={eye} stroke="none"/> : <path d="M211 114 Q219 121 227 114" fill="none" strokeWidth="3"/>}
            <path d="M211 133 Q220 139 228 132" fill="none" strokeWidth="2"/>
          </g>}

          {pet.type === 'Fish' && <g>
            <path d="M52 110 L12 76 L12 151Z" fill={fur}/>
            <path d="M52 110 C74 60 161 50 201 106 C169 164 81 161 52 110Z" fill={'url(#' + id + '-fur)'}/>
            <path d="M118 63 Q135 33 164 54 L151 78 M119 155 Q139 184 167 158 L150 140" fill={fur}/>
            {!sleepy ? <circle cx="175" cy="94" r="5" fill={eye} stroke="none"/> : <path d="M168 96 Q175 103 182 96" fill="none" strokeWidth="3"/>}
            <circle cx="177" cy="91" r="2" fill="#fff" stroke="none"/>
            <path d="M179 126 Q187 132 196 124" fill="none" strokeWidth="2"/>
            <path d="M76 100 Q99 82 122 99 M90 125 Q110 141 135 124" fill="none" stroke="#fff" strokeWidth="2" opacity=".45"/>
            <circle cx="74" cy="97" r="3" fill="#fff" stroke="none" opacity=".55"/>
          </g>}

          {pet.pattern === 'Spots' && <g fill="#604a42" stroke="none" opacity=".48"><ellipse cx="79" cy="127" rx="9" ry="12"/><ellipse cx="115" cy="147" rx="7" ry="9"/><ellipse cx="144" cy="121" rx="8" ry="10"/></g>}
          {pet.pattern === 'Patches' && <path d="M76 114 Q95 97 111 117 Q123 135 105 152 Q83 159 72 139Z" fill="#f7eee2" stroke="#6f574b" strokeWidth="1.5" opacity=".86"/>}
          {pet.pattern === 'Stripes' && <g fill="none" stroke="#f2e4d5" strokeWidth="5" opacity=".72"><path d="M91 107 L100 133 M117 103 L126 133 M143 109 L151 132"/></g>}
          {coat === 'Long' && <g fill="none" stroke={fur} strokeWidth="2.4" opacity=".85"><path d="M58 124 l-8 16 M77 151 l-8 16 M105 165 l-5 17 M143 163 l4 17 M180 139 l11 12"/></g>}
          {coat === 'Medium' && <g fill="none" stroke="#f5d9bb" strokeWidth="1.5" opacity=".65"><path d="M75 118 Q83 111 90 118 M101 155 Q109 148 117 155 M149 145 Q157 139 165 146"/></g>}
        </g>

        {accessory === 'Collar' && <g fill="none" stroke="#d7aa56" strokeWidth="6" strokeLinecap="round"><path d="M133 115 Q159 134 190 115"/><path d="M163 128 L163 141" strokeWidth="2.5"/><circle cx="163" cy="145" r="5" fill="#edc56e" stroke="#926c38" strokeWidth="1.2"/></g>}
        {accessory === 'Bandana' && <path d="M128 112 Q161 132 195 112 L176 160 L159 145 L142 160Z" fill="#c86d7e" stroke="#432f35" strokeWidth="2.5" strokeLinejoin="round"/>}
        {accessory === 'Bow' && <g fill="#d77e96" stroke="#553b43" strokeWidth="2"><path d="M179 48 Q151 27 157 54 Q166 66 181 58 Q197 70 205 54 Q208 29 179 48Z"/><circle cx="181" cy="55" r="5" fill="#f6d59a"/></g>}
        {accessory === 'Cozy sweater' && <g><path d="M59 124 Q117 99 182 128 L174 173 Q118 194 64 165Z" fill="#8b79a5" stroke="#342d3a" strokeWidth="2.8" opacity=".92"/><path d="M68 157 Q120 177 176 156" fill="none" stroke="#d9c9e4" strokeWidth="3"/></g>}
        {accessory === 'Star charm' && <path d="M162 130 L168 144 L183 145 L172 155 L175 170 L162 162 L149 170 L152 155 L141 145 L156 144Z" fill="#e8c26e" stroke="#695337" strokeWidth="2"/>
        }
        {accessory === 'Mini crown' && <path d="M137 40 L142 20 L158 34 L173 15 L185 37 L200 21 L204 48Z" fill="#e3bd67" stroke="#574530" strokeWidth="2.5" strokeLinejoin="round"/>
        }
        {accessory === 'Flower clip' && <g fill="#e7a3b9" stroke="#6d4c59" strokeWidth="1.5"><circle cx="193" cy="50" r="8"/><circle cx="179" cy="50" r="8"/><circle cx="186" cy="39" r="8"/><circle cx="186" cy="61" r="8"/><circle cx="186" cy="50" r="4" fill="#f1d17a"/></g>}
      </svg>
    </div>
  );
}
