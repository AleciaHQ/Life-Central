import { useId } from 'react';

type PetProfile = {
  type: 'Dog' | 'Cat' | 'Rabbit' | 'Hamster' | 'Guinea pig' | 'Bird' | 'Turtle' | 'Fish';
  name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string;
  body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long';
  pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string;
};
type Props = { pet: PetProfile; small?: boolean };

export function PetArtwork({ pet, small = false }: Props) {
  const id = useId().replace(/:/g, '');
  const fur = pet.fur || '#bd875f';
  const eye = pet.eyeColor || '#302735';
  const sleepy = pet.mood === 'Sleepy';
  const playful = pet.mood === 'Playful';
  const body = pet.body || 'Standard';
  const longCoat = pet.coat === 'Long';
  const muzzle = '#f4e6d5';
  const stroke = '#4a3934';
  const strokeWidth = 2.4;
  const common = { stroke, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

  return (
    <div className={'pet-art pet-natural-art' + (small ? ' pet-art-small' : '')} aria-label={pet.name + ', ' + (pet.breed || pet.type) + ', ' + pet.mood.toLowerCase()}>
      <svg viewBox="0 0 340 240" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={id + '-coat'} x1="0" y1="0" x2=".92" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".7"/>
            <stop offset=".18" stopColor={fur}/>
            <stop offset=".72" stopColor={fur}/>
            <stop offset="1" stopColor="#49352d" stopOpacity=".22"/>
          </linearGradient>
          <linearGradient id={id + '-light'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".82"/>
            <stop offset="1" stopColor={muzzle}/>
          </linearGradient>
          <linearGradient id={id + '-shell'} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d5ba83"/>
            <stop offset=".52" stopColor="#9a8756"/>
            <stop offset="1" stopColor="#596f4c"/>
          </linearGradient>
          <radialGradient id={id + '-eye'} cx="35%" cy="28%">
            <stop offset="0" stopColor="#fff"/>
            <stop offset=".24" stopColor={eye}/>
            <stop offset="1" stopColor="#171318"/>
          </radialGradient>
          <filter id={id + '-shadow'} x="-25%" y="-25%" width="150%" height="160%">
            <feGaussianBlur stdDeviation="4"/>
          </filter>
        </defs>
        <ellipse cx="165" cy="217" rx="115" ry="10" fill="#4a463f" opacity=".15" filter={'url(#' + id + '-shadow)'}/>

        {pet.type === 'Dog' && <g {...common}>
          {/* Tail joins the rump, not the back outline. */}
          <path className="pet-tail" d="M66 128 C42 122 29 103 36 86 C42 73 56 78 58 90 C59 101 50 105 46 100" fill="none" stroke={'url(#' + id + '-coat)'} strokeWidth="13"/>
          {/* Far legs sit behind the torso. */}
          <path d="M88 157 C89 174 84 190 82 207 Q84 214 100 212 L111 210 L116 188 L119 163Z" fill={fur} opacity=".86"/>
          <path d="M177 151 C184 170 188 188 185 207 Q188 215 205 212 L216 208 L212 183 L210 151Z" fill={fur} opacity=".88"/>
          {/* Natural torso, shoulder and haunch in one connected silhouette. */}
          <path d="M55 137 C51 111 72 91 105 88 C137 82 168 90 192 104 C213 116 224 138 218 163 C212 188 186 199 145 198 C103 197 67 181 57 158Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M72 112 C98 93 127 92 151 101" fill="none" stroke="#fff" strokeWidth="5" opacity=".23"/>
          {/* Near legs with individual joints and paws. */}
          <path d="M73 153 C70 169 72 187 66 204 Q65 213 80 214 L96 213 L100 204 L91 194 L101 165Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M158 161 C160 177 159 192 159 206 Q162 215 179 214 L191 211 L190 202 L181 194 L184 161Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M65 211 Q78 215 97 211 M159 210 Q174 216 190 210" fill="none" stroke="#503c34" strokeWidth="2"/>
          {/* Chest and neck connect directly to the head. */}
          <path d="M164 115 C175 100 188 89 204 86 C222 82 239 94 242 112 L225 151 C207 159 188 155 176 143Z" fill={'url(#' + id + '-coat)'}/>
          <g data-pet-head="true">
            <path d="M194 93 C190 68 207 47 235 48 C260 48 281 68 279 96 C278 119 259 136 234 135 C211 133 197 116 194 93Z" fill={'url(#' + id + '-coat)'}/>
            {/* Ears are rooted on either side of the skull. */}
            <path d="M205 69 C190 57 181 65 184 87 C185 103 194 111 208 107 C214 93 213 80 205 69Z" fill={fur}/>
            <path d="M253 57 C270 43 288 52 286 75 C285 96 275 105 262 102 C256 89 253 73 253 57Z" fill={fur}/>
            <path d="M194 80 Q188 67 192 64 M264 60 Q276 54 280 65" fill="none" stroke="#fff" strokeWidth="3" opacity=".35"/>
            <path d="M242 100 C254 92 275 94 287 107 C294 117 287 129 271 133 C253 136 236 126 230 114Z" fill={'url(#' + id + '-light)'}/>
            {!sleepy ? <ellipse cx="252" cy="81" rx="6" ry="7" fill={'url(#' + id + '-eye)'} stroke="none"/> : <path d="M243 84 Q252 92 260 84" fill="none" strokeWidth="3"/>}
            <path d="M247 71 Q253 67 260 71" fill="none" stroke="#60483c" strokeWidth="2"/>
            <ellipse cx="286" cy="111" rx="7" ry="5.5" fill="#352a2a" stroke="none"/>
            <path d="M282 119 Q275 126 268 121 M282 119 Q289 126 294 120" fill="none" stroke="#76524c" strokeWidth="2"/>
            {playful && !sleepy && <path d="M271 128 Q282 125 286 132 Q283 145 274 140Z" fill="#cb7180" stroke="#8d4e58" strokeWidth="1.5"/>}
          </g>
          <path d="M70 144 Q90 153 112 148 M124 177 Q141 183 153 177" fill="none" stroke="#fff" strokeWidth="2" opacity=".24"/>
          {longCoat && <g fill="none" stroke={fur} strokeWidth="3" opacity=".8"><path d="M65 131 l-8 12 M83 174 l-8 13 M112 185 l-3 15 M143 188 l1 11 M202 145 l9 10"/></g>}
        </g>}

        {pet.type === 'Cat' && <g {...common}>
          <path className="pet-tail" d="M70 151 C43 144 35 120 46 98 C53 84 68 90 68 105 C66 117 55 122 52 114" fill="none" stroke={'url(#' + id + '-coat)'} strokeWidth="11"/>
          <path d="M85 159 C88 179 83 195 82 210 L101 213 L114 208 L115 184 L120 163Z" fill={fur} opacity=".88"/>
          <path d="M172 158 C179 180 179 197 180 211 L198 213 L209 208 L202 184 L207 159Z" fill={fur} opacity=".9"/>
          <path d={body === 'Slim' ? "M62 143 C67 108 98 93 136 99 C174 104 205 130 211 153 C208 181 184 193 144 192 C101 190 70 174 62 143Z" : "M58 142 C62 108 95 89 135 96 C178 101 211 128 213 155 C209 184 180 198 136 195 C91 192 61 174 58 142Z"} fill={'url(#' + id + '-coat)'}/>
          <path d="M75 151 C71 170 74 191 68 208 Q70 216 85 215 L101 211 L99 197 L91 187 L99 163Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M150 160 C154 180 151 195 153 208 Q158 216 174 213 L185 208 L178 194 L179 160Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M66 211 Q82 216 100 211 M152 210 Q168 216 184 210" fill="none" stroke="#51413b" strokeWidth="2"/>
          <path d="M176 123 C181 106 194 94 213 91 C234 88 251 101 255 119 L250 151 C227 162 199 157 181 144Z" fill={'url(#' + id + '-coat)'}/>
          <g data-pet-head="true">
            <path d="M190 97 L194 59 Q196 49 207 57 L228 77 C240 72 253 75 264 83 L282 61 Q291 54 295 67 L299 99 C302 130 282 152 248 155 C216 157 190 136 190 97Z" fill={'url(#' + id + '-coat)'}/>
            <path d="M199 67 L202 60 L216 78 M273 84 L289 65 L289 83" fill="none" stroke="#f1b1ad" strokeWidth="5" opacity=".88"/>
            {!sleepy ? <g fill={'url(#' + id + '-eye)'} stroke="none"><ellipse cx="223" cy="112" rx="5.5" ry="7"/><ellipse cx="267" cy="112" rx="5.5" ry="7"/></g> : <g fill="none" stroke="#4a3934" strokeWidth="3"><path d="M214 113 Q223 121 232 113"/><path d="M258 113 Q267 121 276 113"/></g>}
            <path d="M210 102 Q223 96 234 102 M255 102 Q267 96 280 102" fill="none" stroke="#6c5045" strokeWidth="2"/>
            <ellipse cx="245" cy="135" rx="27" ry="17" fill={'url(#' + id + '-light)'}/>
            <path d="M239 130 Q245 126 251 130 Q250 137 245 138Z" fill="#bb7b80" stroke="none"/>
            <path d="M245 137 Q237 146 228 140 M245 137 Q253 146 263 140" fill="none" strokeWidth="2"/>
            <path d="M220 136 L195 131 M220 142 L195 147 M270 136 L296 131 M270 142 L296 147" fill="none" stroke="#5a4942" strokeWidth="1.5"/>
          </g>
          {longCoat && <g fill="none" stroke={fur} strokeWidth="3"><path d="M70 133 l-8 12 M84 166 l-8 12 M111 184 l-3 13 M143 186 l2 12 M180 127 l10 10"/></g>}
        </g>}

        {pet.type === 'Rabbit' && <g {...common}>
          <path d="M84 160 C65 169 59 190 73 207 Q94 225 122 211 L131 183Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M95 148 C96 112 126 99 157 105 C193 110 208 141 194 174 C178 200 119 199 97 177Z" fill={'url(#' + id + '-coat)'}/>
          <ellipse cx="113" cy="170" rx="35" ry="36" fill={fur} opacity=".82"/>
          <path d="M113 177 C111 192 104 207 106 214 Q121 221 145 215 L151 205 L139 188Z" fill={fur}/>
          <path d="M171 163 C177 177 176 191 178 211 L197 214 L207 208 L196 184 L197 161Z" fill={fur}/>
          <path d="M106 213 Q123 219 145 213 M178 211 Q192 218 207 210" fill="none" stroke="#51413b" strokeWidth="2"/>
          <g data-pet-head="true">
            {/* Long ears grow directly from the crown and have visible inner fur. */}
            <path d="M190 73 C171 42 170 6 186 8 C205 10 213 48 211 79 Q202 91 190 73Z" fill={'url(#' + id + '-coat)'}/>
            <path d="M218 69 C219 33 238 3 251 15 C265 29 244 65 231 84 Q221 86 218 69Z" fill={'url(#' + id + '-coat)'}/>
            <path d="M190 25 Q197 48 202 67 M240 30 Q236 53 228 68" fill="none" stroke="#e9a5aa" strokeWidth="7" strokeLinecap="round"/>
            <ellipse cx="219" cy="113" rx="40" ry="38" fill={'url(#' + id + '-coat)'}/>
            {!sleepy ? <ellipse cx="236" cy="102" rx="5" ry="6" fill={'url(#' + id + '-eye)'} stroke="none"/> : <path d="M229 104 Q236 111 243 104" fill="none" strokeWidth="3"/>}
            <ellipse cx="246" cy="128" rx="21" ry="16" fill={'url(#' + id + '-light)'}/>
            <ellipse cx="252" cy="123" rx="5" ry="4" fill="#bd7883" stroke="none"/>
            <path d="M252 127 Q244 135 239 128 M252 127 Q260 135 266 128" fill="none" strokeWidth="2"/>
            <circle cx="82" cy="183" r="10" fill="#fff" stroke="#bcae9e" strokeWidth="1.5"/>
          </g>
        </g>}

        {pet.type === 'Turtle' && <g {...common}>
          <path d="M75 145 C66 131 62 125 53 128 C41 133 43 156 58 166 L85 174Z" fill="#789968"/>
          <path d="M126 151 C122 165 109 178 110 195 Q114 211 135 206 L153 190 L154 160Z" fill="#789968"/>
          <path d="M190 149 C201 161 210 173 224 175 Q239 172 235 155 L215 135Z" fill="#789968"/>
          <path d="M90 146 C84 162 81 177 68 188 Q69 207 91 206 L117 183 L120 153Z" fill="#789968"/>
          <path d="M75 122 C80 88 119 70 162 77 C205 78 229 102 229 132 C228 165 193 177 148 177 C103 177 74 158 75 122Z" fill={'url(#' + id + '-shell)'}/>
          <path d="M91 125 C93 100 121 86 154 89 C188 90 214 107 212 132 C208 156 179 166 147 165 C113 164 91 151 91 125Z" fill="#c4a66e" stroke="#5f6547" strokeWidth="2.4"/>
          <path d="M151 91 L151 164 M112 104 L133 123 L117 148 M190 103 L171 122 L190 146 M133 91 L128 105 M171 91 L177 106" fill="none" stroke="#81794d" strokeWidth="3"/>
          <path d="M209 111 C220 95 247 93 263 105 C280 117 278 140 261 151 C242 162 220 153 212 138Z" fill={'url(#' + id + '-coat)'}/>
          {!sleepy ? <circle cx="258" cy="119" r="5.5" fill={'url(#' + id + '-eye)'} stroke="none"/> : <path d="M250 122 Q258 129 266 122" fill="none" strokeWidth="3"/>}
          <path d="M260 142 Q270 147 278 140" fill="none" strokeWidth="2"/>
          <path d="M82 153 Q70 169 69 184 M124 162 Q125 178 118 193 M199 155 Q214 168 222 169" fill="none" stroke="#a8c48d" strokeWidth="3" opacity=".55"/>
        </g>}

        {(pet.type === 'Hamster' || pet.type === 'Guinea pig') && <g {...common}>
          <path d="M61 155 C59 119 91 93 139 96 C183 99 218 125 219 161 C218 192 183 206 134 202 C88 199 62 180 61 155Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M87 161 C81 181 77 197 79 211 L103 214 L115 205 L110 177 M168 177 C169 192 165 205 171 214 L193 211 L195 195 L188 173Z" fill={fur}/>
          <circle cx="204" cy="105" r="15" fill={fur}/>
          <circle cx="244" cy="113" r="15" fill={fur}/>
          <circle cx="224" cy="137" r="45" fill={'url(#' + id + '-coat)'}/>
          <ellipse cx="209" cy="148" rx="22" ry="18" fill="#f3e3d8"/>
          <ellipse cx="245" cy="148" rx="22" ry="18" fill="#f3e3d8"/>
          {!sleepy ? <g fill={'url(#' + id + '-eye)'} stroke="none"><circle cx="213" cy="119" r="4.5"/><circle cx="242" cy="119" r="4.5"/></g> : <path d="M205 121 Q213 128 221 121 M234 121 Q242 128 250 121" fill="none" strokeWidth="3"/>}
          <ellipse cx="227" cy="146" rx="6" ry="5" fill="#b87982" stroke="none"/>
          <path d="M227 151 Q220 158 214 152 M227 151 Q234 158 241 152" fill="none" strokeWidth="2"/>
          <path d="M214 146 L192 142 M214 153 L193 158 M242 146 L263 142 M242 153 L263 158" fill="none" stroke="#635049" strokeWidth="1.4"/>
        </g>}

        {pet.type === 'Bird' && <g {...common}>
          <path d="M86 198 Q159 184 246 198" fill="none" stroke="#8c674b" strokeWidth="8"/>
          <path d="M106 170 C74 141 84 83 122 59 C155 37 204 51 220 87 C244 136 198 184 145 183Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M127 131 C97 104 112 82 146 77 C177 76 192 104 185 132 C170 153 144 152 127 131Z" fill="#fff" opacity=".22"/>
          <path d="M210 98 L246 111 L210 126Z" fill="#dd9d48"/>
          {!sleepy ? <circle cx="202" cy="86" r="5.5" fill={'url(#' + id + '-eye)'} stroke="none"/> : <path d="M194 88 Q202 96 210 88" fill="none" strokeWidth="3"/>}
          <path d="M132 177 L127 198 M158 179 L160 199" stroke="#a97b43" strokeWidth="4"/>
          <path d="M119 62 Q145 43 173 58" fill="none" stroke="#fff" strokeWidth="4" opacity=".35"/>
        </g>}

        {pet.type === 'Fish' && <g {...common}>
          <path d="M72 126 L31 91 Q14 127 32 163Z" fill={fur}/>
          <path d="M61 126 C98 72 188 63 244 121 C211 178 108 184 61 126Z" fill={'url(#' + id + '-coat)'}/>
          <path d="M137 78 Q157 50 188 66 L170 94 M136 169 Q159 194 187 176 L169 150" fill={fur}/>
          {!sleepy ? <circle cx="214" cy="110" r="6" fill={'url(#' + id + '-eye)'} stroke="none"/> : <path d="M206 112 Q214 120 222 112" fill="none" strokeWidth="3"/>}
          <circle cx="216" cy="106" r="2" fill="#fff" stroke="none"/>
          <path d="M226 142 Q237 147 246 140" fill="none" strokeWidth="2"/>
          <path d="M88 104 Q113 83 142 99 M91 142 Q120 163 148 143" fill="none" stroke="#fff" strokeWidth="3" opacity=".28"/>
        </g>}

        {pet.pattern === 'Spots' && pet.type !== 'Turtle' && pet.type !== 'Fish' && <g fill="#5b4139" opacity=".34" stroke="none"><ellipse cx="91" cy="129" rx="10" ry="7"/><ellipse cx="125" cy="153" rx="8" ry="6"/><ellipse cx="161" cy="123" rx="9" ry="7"/></g>}
        {pet.pattern === 'Patches' && <path d="M82 114 Q103 99 120 116 Q133 134 112 151 Q89 155 77 137Z" fill="#f3e8d9" opacity=".9" stroke="#6d5548" strokeWidth="1.3"/>}
        {pet.pattern === 'Stripes' && <g fill="none" stroke="#f2dfca" strokeWidth="5" opacity=".56"><path d="M94 111 L103 139 M124 104 L133 139 M154 111 L163 140"/></g>}
        {pet.coat === 'Long' && pet.type !== 'Bird' && pet.type !== 'Fish' && <g fill="none" stroke={fur} strokeWidth="3" opacity=".78"><path d="M53 135 l-9 13 M78 172 l-8 12 M110 190 l-3 14 M149 190 l3 13 M186 166 l7 11"/></g>}
        {pet.accessory === 'Collar' && <path d="M181 141 Q203 153 224 138" fill="none" stroke="#d9b45f" strokeWidth="6" strokeLinecap="round"/>}
        {pet.accessory === 'Bandana' && <path d="M177 137 Q202 150 224 136 L210 167 L200 159 L188 168Z" fill="#c86d7e" stroke="#493934" strokeWidth="2"/>}
        {pet.accessory === 'Bow' && <g fill="#d77e96" stroke="#704b53" strokeWidth="2"><path d="M224 55 Q199 39 201 59 Q208 72 225 64 Q244 75 251 57 Q248 37 224 55Z"/><circle cx="226" cy="60" r="5" fill="#f6d59a"/></g>}
      </svg>
    </div>
  );
}
