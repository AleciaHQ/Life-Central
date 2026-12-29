import { useState } from 'react';

// Microsoft Fluent 3D emoji (MIT), packaged by LobeHub. Falls back to the device's own emoji.
const src = (e: string) => `https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/${[...e].map((c) => c.codePointAt(0)!.toString(16)).join('-')}.webp`;

export function Emoji({ e, size = 48 }: { e: string; size?: number }) {
  const [failed, setFailed] = useState('');
  return failed === e
    ? <span style={{ fontSize: size * 0.85, lineHeight: 1 }}>{e}</span>
    : <img className="emo" src={src(e)} alt="" width={size} height={size} onError={() => setFailed(e)} />;
}
