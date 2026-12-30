export function Line({ data }: { data: [string, number][] }) {
  const max = Math.max(1, ...data.map(([, v]) => v));
  const at = data.map(([, v], i) => [20 + i * (260 / Math.max(1, data.length - 1)), 90 - (v / max) * 70]);
  return (
    <svg className="linechart" viewBox="0 0 300 115" role="img" aria-label={data.map(([l, v]) => `${l}: ${v}`).join(', ')}>
      <polyline points={at.join(' ')} />
      {at.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="4" /><text x={x} y={y - 8}>{data[i][1]}</text><text x={x} y="108">{data[i][0]}</text></g>)}
    </svg>
  );
}
export function Pie({ data }: { data: [string, number][] }) {
  const total = data.reduce((a, [, v]) => a + v, 0);
  if (!total) return <p className="muted">Your chart appears after the first entry.</p>;
  const colour = (i: number) => `color-mix(in srgb, var(--accent) ${100 - i * 18}%, ${i % 2 ? '#fff' : 'var(--ink)'})`;
  let at = 0;
  const stops = data.map(([, v], i) => `${colour(i)} ${at}% ${(at += (v / total) * 100)}%`).join(',');
  return <><div className="pie" style={{ background: `conic-gradient(${stops})` }} /><p>{data.map(([l, v], i) => <span key={l} className="key"><i className="dot" style={{ background: colour(i) }} />{l} {Math.round((v / total) * 100)}%</span>)}</p></>;
}
