import type { CSSProperties, KeyboardEvent } from 'react';

export type LifeWheelScores = Record<string, number>;
export const LIFE_WHEEL_AREAS = [
  { id: 'health', name: 'Health', short: 'Health', icon: '♡', prompt: 'Energy, movement, rest and wellbeing.' },
  { id: 'career', name: 'Career & study', short: 'Career', icon: '✦', prompt: 'Work, education, skills and direction.' },
  { id: 'money', name: 'Finances', short: 'Money', icon: '＄', prompt: 'Saving, spending and financial confidence.' },
  { id: 'relationships', name: 'Relationships', short: 'Friends', icon: '♡', prompt: 'Family, friendships and meaningful connection.' },
  { id: 'personal', name: 'Personal growth', short: 'Growth', icon: '✧', prompt: 'Learning, confidence and self-development.' },
  { id: 'spiritual', name: 'Spiritual life', short: 'Faith', icon: '✝', prompt: 'Faith, prayer, values and inner peace.' },
  { id: 'fun', name: 'Fun & recreation', short: 'Fun', icon: '☼', prompt: 'Joy, hobbies, adventure and rest.' },
  { id: 'environment', name: 'Home & environment', short: 'Home', icon: '⌂', prompt: 'Your home, routines and surroundings.' },
] as const;
export const DEFAULT_LIFE_WHEEL: LifeWheelScores = Object.fromEntries(LIFE_WHEEL_AREAS.map((area) => [area.id, 5]));
const sliceColours = ['#7fae9f','#8d88b4','#e3b36e','#d58aa0','#719abf','#a78abc','#df9876','#83a77b'];
const scoreValue = (value: unknown) => Math.max(0, Math.min(10, Number(value ?? 5)));
function polar(cx: number, cy: number, radius: number, angle: number) {
  const radians = angle * Math.PI / 180;
  return [cx + Math.cos(radians) * radius, cy + Math.sin(radians) * radius] as const;
}
function slicePath(index: number, score: number) {
  const centre = 200;
  const middle = -90 + index * 45;
  const start = polar(centre, centre, 143, middle - 21.5);
  const end = polar(centre, centre, 143, middle + 21.5);
  const radius = 43 + score * 10;
  const inner = polar(centre, centre, radius * .34, middle - 21.5);
  const outer = polar(centre, centre, radius, middle - 21.5);
  const finish = polar(centre, centre, radius, middle + 21.5);
  const innerFinish = polar(centre, centre, radius * .34, middle + 21.5);
  return `M ${inner[0]} ${inner[1]} L ${outer[0]} ${outer[1]} A ${radius} ${radius} 0 0 1 ${finish[0]} ${finish[1]} L ${innerFinish[0]} ${innerFinish[1]} A ${radius*.34} ${radius*.34} 0 0 0 ${inner[0]} ${inner[1]} Z`;
}
function handleKey(event: KeyboardEvent<SVGGElement>, onSelect: () => void) {
  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(); }
}

export function LifeWheel({ scores, update, onSelect }: { scores: LifeWheelScores; update: (area: string, score: number) => void; onSelect?: (area: string) => void }) {
  const values = LIFE_WHEEL_AREAS.map((area) => scoreValue(scores[area.id]));
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const dateLabel = new Intl.DateTimeFormat('en-JM', { month: 'long', year: 'numeric', timeZone: 'America/Jamaica' }).format(new Date());
  return (
    <div className="life-wheel-page">
      <section className="page-intro"><div><span className="eyebrow">YOUR PERSONAL CHECK-IN · {dateLabel.toUpperCase()}</span><h1>Your Life Wheel.</h1><p>Your life has different parts, and each slice leads to its own space. Select a slice to open that area.</p></div><span className="life-wheel-average"><strong>{average.toFixed(1)}</strong><small>OUT OF 10</small></span></section>
      <div className="life-wheel-layout">
        <section className="panel life-wheel-chart-panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR LIFE AT A GLANCE</span><h2>Your life, in eight slices</h2><p className="panel-subtitle">Tap any section to go directly to that part of Life Central.</p></div><span className="round-soft-icon">✧</span></div>
          <div className="life-pie-wrap">
            <svg className="life-pie-chart" viewBox="0 0 400 400" role="group" aria-label="Clickable pie chart of your eight life areas">
              <defs><radialGradient id="lifePieCentre"><stop offset="0%" stopColor="#fff9e9"/><stop offset="100%" stopColor="#ebd9b1"/></radialGradient><filter id="pieSliceShadow" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#4b3e55" floodOpacity=".13"/></filter></defs>
              <circle cx="200" cy="200" r="190" fill="#faf7fb" stroke="#eee6f0"/>
              {LIFE_WHEEL_AREAS.map((area,index) => {
                const score=values[index];
                const angle=-90+index*45;
                const label=polar(200,200,173,angle);
                const select=()=>onSelect?.(area.id);
                return <g key={area.id} className="life-pie-slice" role="button" tabIndex={0} aria-label={'Open ' + area.name + ', rated ' + score + ' out of 10'} onClick={select} onKeyDown={event=>handleKey(event,select)}>
                  <path d={slicePath(index,score)} fill={sliceColours[index]} stroke="#fff" strokeWidth="4" strokeLinejoin="round" filter="url(#pieSliceShadow)"/>
                  <text x={label[0]} y={label[1]-4} className="life-pie-label" textAnchor="middle">{area.short}</text>
                  <text x={label[0]} y={label[1]+11} className="life-pie-value" textAnchor="middle">{score}/10</text>
                  <title>{area.name}: {score}/10. Select to open.</title>
                </g>;
              })}
              <circle cx="200" cy="200" r="49" fill="url(#lifePieCentre)" stroke="#fff" strokeWidth="4" filter="url(#pieSliceShadow)"/>
              <text x="200" y="193" textAnchor="middle" className="life-pie-you">YOU</text>
              <text x="200" y="211" textAnchor="middle" className="life-pie-average">{average.toFixed(1)} / 10</text>
            </svg>
          </div>
          <div className="life-wheel-chart-foot"><span><i/> Your current ratings</span><small>Select a slice to open its destination.</small></div>
        </section>
        <section className="panel life-wheel-scores">
          <div className="panel-heading"><div><span className="eyebrow">YOUR EIGHT AREAS</span><h2>How does each feel?</h2></div><span className="round-soft-icon">◷</span></div>
          {LIFE_WHEEL_AREAS.map((area) => {
            const value = scoreValue(scores[area.id]);
            return <div className="life-wheel-score-row" key={area.id}>
              <div className="life-wheel-score-heading"><span className="life-wheel-icon">{area.icon}</span><div><strong>{area.name}</strong><small>{area.prompt}</small></div><b>{value}/10</b></div>
              <input aria-label={area.name + ' score out of 10'} type="range" min="0" max="10" step="1" value={value} onChange={(event) => update(area.id, Number(event.target.value))} style={{ '--wheel-progress': (value * 10) + '%' } as CSSProperties}/>
              <button className="life-pie-go" type="button" onClick={()=>onSelect?.(area.id)}>Open {area.short} →</button>
            </div>;
          })}
          <p className="life-wheel-hint">A score is simply a reflection of how things feel today. You can adjust it whenever life changes.</p>
        </section>
      </div>
    </div>
  );
}
