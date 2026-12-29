export const OPTIONS = {
  animal: ['Puppy', 'Bunny', 'Penguin'],
  outfit: ['None', 'T-shirt', 'Sweater', 'Dress', 'Jacket'],
  colour: ['Gold', 'Rose', 'Sage', 'Sky', 'Red'],
  hat: ['None', 'Beanie', 'Party hat', 'Santa hat', 'Sun hat', 'Graduation cap'],
  extra: ['None', 'Glasses', 'Bow', 'Scarf'],
  shoes: ['None', 'Sneakers', 'Boots'],
};
export type Look = Record<keyof typeof OPTIONS, string>;
export const DEFAULT: Look = { animal: 'Puppy', outfit: 'None', colour: 'Gold', hat: 'None', extra: 'None', shoes: 'None' };
const HEX: Record<string, string> = { Gold: '#d4a93f', Rose: '#df7f9b', Sage: '#86a77b', Sky: '#6fa8d6', Red: '#c4453c' };

export function Mascot({ look, happy, size = 180 }: { look: Look; happy?: boolean; size?: number }) {
  const bird = look.animal === 'Penguin';
  const fur = look.animal === 'Puppy' ? '#d9a86c' : bird ? '#39414f' : '#eee3da';
  const c = HEX[look.colour];
  const top = 'M64 128 Q100 112 136 128 L144 184 Q100 200 56 184 Z';
  return (
    <svg viewBox="0 0 200 240" width={size} role="img" aria-label={`${look.animal} companion`}>
      {look.animal === 'Bunny' && [78, 122].map((x) => <g key={x}><ellipse cx={x} cy="30" rx="13" ry="34" fill={fur} /><ellipse cx={x} cy="32" rx="6" ry="24" fill="#eeb6bd" /></g>)}
      <ellipse cx="100" cy="164" rx="46" ry="52" fill={fur} />
      {[58, 142].map((x) => <ellipse key={x} cx={x} cy="154" rx="11" ry="27" fill={fur} transform={`rotate(${x < 100 ? 22 : -22} ${x} 154)`} />)}
      {bird && <ellipse cx="100" cy="170" rx="31" ry="40" fill="#fff" />}
      {[78, 122].map((x) => <ellipse key={x} cx={x} cy="216" rx="20" ry="10" fill={bird ? '#eda23c' : fur} />)}
      {look.outfit === 'T-shirt' && <path d={top} fill={c} />}
      {look.outfit === 'Sweater' && <><path d={top} fill={c} /><path d="M60 156 H140 M58 170 H142" stroke="#fff" strokeWidth="5" opacity=".6" /></>}
      {look.outfit === 'Dress' && <><path d="M70 126 Q100 114 130 126 L156 202 Q100 218 44 202 Z" fill={c} /><path d="M66 154 H134" stroke="#fff" strokeWidth="4" /></>}
      {look.outfit === 'Jacket' && <><path d={top} fill={c} /><path d="M100 124 V192" stroke="#2b2926" strokeWidth="3" /><path d="M80 122 L100 146 L120 122" fill="#fff" /></>}
      {look.shoes !== 'None' && [78, 122].map((x) => <rect key={x} x={x - 21} y={look.shoes === 'Boots' ? 198 : 209} width="42" height={look.shoes === 'Boots' ? 28 : 17} rx="8" fill={look.shoes === 'Boots' ? '#7a4f32' : c} stroke="#fff" strokeWidth="2" />)}
      <circle cx="100" cy="82" r="50" fill={fur} />
      {look.animal === 'Puppy' && [52, 148].map((x) => <ellipse key={x} cx={x} cy="80" rx="15" ry="34" fill="#9c6b3f" transform={`rotate(${x < 100 ? 18 : -18} ${x} 80)`} />)}
      {bird && <ellipse cx="100" cy="91" rx="36" ry="34" fill="#fff" />}
      {[82, 118].map((x) => happy
        ? <path key={x} d={`M${x - 7} 82 Q${x} 72 ${x + 7} 82`} fill="none" stroke="#2b2926" strokeWidth="4" />
        : <circle key={x} cx={x} cy="79" r="5.5" fill="#2b2926" />)}
      {[70, 130].map((x) => <circle key={x} cx={x} cy="96" r="7" fill="#ee9aa6" opacity=".6" />)}
      {bird ? <path d="M88 92 H112 L100 108 Z" fill="#eda23c" /> : <><ellipse cx="100" cy="93" rx="7" ry="5" fill="#4a302a" /><path d="M88 103 Q100 115 112 103" fill="none" stroke="#4a302a" strokeWidth="3" /></>}
      {look.extra === 'Glasses' && <g fill="none" stroke="#2b2926" strokeWidth="3"><circle cx="82" cy="79" r="13" /><circle cx="118" cy="79" r="13" /><path d="M95 79 H105" /></g>}
      {look.extra === 'Bow' && <path d="M135 46 L113 34 V58 Z M135 46 L157 34 V58 Z" fill={c} />}
      {look.extra === 'Scarf' && <path d="M62 120 Q100 142 138 120 V134 Q100 156 62 134 Z M120 138 L134 176 H116 L108 142 Z" fill={c} />}
      {look.hat === 'Beanie' && <path d="M58 56 Q100 4 142 56 Q100 44 58 56 Z" fill={c} />}
      {look.hat === 'Party hat' && <><path d="M76 42 L100 0 L124 42 Z" fill={c} /><circle cx="100" cy="6" r="6" fill="#fff" /></>}
      {look.hat === 'Santa hat' && <><path d="M66 46 Q90 -6 150 36 L130 46 Z" fill="#c4453c" /><rect x="62" y="40" width="76" height="12" rx="6" fill="#fff" /><circle cx="150" cy="36" r="8" fill="#fff" /></>}
      {look.hat === 'Sun hat' && <><ellipse cx="100" cy="44" rx="66" ry="12" fill="#e5c98b" /><path d="M68 44 Q100 0 132 44 Z" fill="#e5c98b" /><path d="M72 39 H128" stroke={c} strokeWidth="6" /></>}
      {look.hat === 'Graduation cap' && <><path d="M100 14 L154 34 L100 54 L46 34 Z" fill="#2b2926" /><path d="M140 39 V66" stroke="#d4a93f" strokeWidth="4" /></>}
    </svg>
  );
}
