// The device's own emoji, centred in a fixed box so rows stay aligned on phones.
export const Emoji = ({ e, size = 48 }: { e: string; size?: number }) => (
  <span className="emo" aria-hidden="true" style={{ width: size, height: size, fontSize: Math.round(size * 0.72) }}>{e}</span>
);
