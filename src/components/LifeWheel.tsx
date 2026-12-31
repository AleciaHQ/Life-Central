import type { CSSProperties } from 'react';

export type LifeWheelScores = Record<string, number>;
export const LIFE_WHEEL_AREAS = [
  { id: 'health', name: 'Health', icon: '♡', prompt: 'Energy, movement, rest and wellbeing.' },
  { id: 'career', name: 'Career & study', icon: '✦', prompt: 'Work, education, skills and direction.' },
  { id: 'money', name: 'Finances', icon: '＄', prompt: 'Saving, spending and financial confidence.' },
  { id: 'relationships', name: 'Relationships', icon: '♡', prompt: 'Family, friendships and meaningful connection.' },
  { id: 'personal', name: 'Personal growth', icon: '✧', prompt: 'Learning, confidence and self-development.' },
  { id: 'spiritual', name: 'Spiritual life', icon: '✝', prompt: 'Faith, prayer, values and inner peace.' },
  { id: 'fun', name: 'Fun & recreation', icon: '☼', prompt: 'Joy, hobbies, adventure and rest.' },
  { id: 'environment', name: 'Home & environment', icon: '⌂', prompt: 'Your home, routines and surroundings.' },
] as const;
export const DEFAULT_LIFE_WHEEL: LifeWheelScores = Object.fromEntries(LIFE_WHEEL_AREAS.map((area) => [area.id, 5]));

function point(index: number, value: number, centre = 185, radius = 122) {
  const angle = (Math.PI * 2 * index) / LIFE_WHEEL_AREAS.length - Math.PI / 2;
  const distance = (Math.max(0, Math.min(10, value)) / 10) * radius;
  return [centre + Math.cos(angle) * distance, centre + Math.sin(angle) * distance];
}
const polygon = (values: number[]) => values.map((value, index) => point(index, value).map((part) => part.toFixed(1)).join(',')).join(' ');

export function LifeWheel({ scores, update }: { scores: LifeWheelScores; update: (area: string, score: number) => void }) {
  const values = LIFE_WHEEL_AREAS.map((area) => Math.max(0, Math.min(10, Number(scores[area.id] ?? 5))));
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const dateLabel = new Intl.DateTimeFormat('en-JM', { month: 'long', year: 'numeric', timeZone: 'America/Jamaica' }).format(new Date());
  return (
    <div className="life-wheel-page">
      <section className="page-intro"><div><span className="eyebrow">YOUR PERSONAL CHECK-IN · {dateLabel.toUpperCase()}</span><h1>Your Life Wheel.</h1><p>Rate each area as it feels right now. This is a reflection tool, not a scorecard or a judgement.</p></div><span className="life-wheel-average"><strong>{average.toFixed(1)}</strong><small>OUT OF 10</small></span></section>
      <div className="life-wheel-layout">
        <section className="panel life-wheel-chart-panel">
          <div className="panel-heading"><div><span className="eyebrow">A VIEW OF YOUR LIFE</span><h2>Balance at a glance</h2><p className="panel-subtitle">A wider, rounder shape means these areas feel more balanced to you.</p></div><span className="round-soft-icon">✧</span></div>
          <svg className="life-wheel-chart" viewBox="0 0 370 370" role="img" aria-label="Radar chart of your eight life areas">
            <defs><radialGradient id="lifeWheelBackdrop"><stop offset="0%" stopColor="#ffffff"/><stop offset="72%" stopColor="#faf5fc"/><stop offset="100%" stopColor="#f1e9f5"/></radialGradient><radialGradient id="lifeWheelArea"><stop offset="0%" stopColor="#c7a8d8" stopOpacity=".18"/><stop offset="100%" stopColor="#9071a5" stopOpacity=".55"/></radialGradient><filter id="lifeWheelGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
            <circle cx="185" cy="185" r="166" fill="url(#lifeWheelBackdrop)" stroke="#e6d9ec" strokeWidth="1.5"/>
            <g className="life-wheel-orbiting-axis" aria-hidden="true"><ellipse cx="185" cy="185" rx="151" ry="42" fill="none" stroke="#c9b3d4" strokeWidth="2" strokeDasharray="8 7"/><circle cx="336" cy="185" r="8" fill="#b18ac5" stroke="#fff" strokeWidth="3"/><circle cx="34" cy="185" r="5" fill="#e5bf84" stroke="#fff" strokeWidth="2"/></g>
            {[2,4,6,8,10].map((level) => <polygon key={level} points={polygon(Array(8).fill(level))} fill="none" stroke="#e9e2ed" strokeWidth="1"/>)}
            {LIFE_WHEEL_AREAS.map((area,index) => { const [x,y]=point(index,10); return <line key={area.id} x1="185" y1="185" x2={x} y2={y} stroke="#e9e2ed" strokeWidth="1"/>; })}
            <polygon points={polygon(values)} fill="url(#lifeWheelArea)" stroke="#9679a4" strokeWidth="3" strokeLinejoin="round" filter="url(#lifeWheelGlow)"/>
            {values.map((value,index) => { const [x,y]=point(index,value); return <circle key={index} cx={x} cy={y} r="5" fill="#8e719c" stroke="white" strokeWidth="2"/>; })}
            {LIFE_WHEEL_AREAS.map((area,index) => { const [x,y]=point(index,12,185,158); return <text key={area.id} x={x} y={y} textAnchor="middle" dominantBaseline="middle">{area.name}</text>; })}
            <circle cx="185" cy="185" r="32" fill="#f8f2fa" stroke="#d9c9e2" strokeWidth="1.5"/>
            <text x="185" y="180" textAnchor="middle" className="life-wheel-centre">YOU</text>
            <text x="185" y="197" textAnchor="middle" className="life-wheel-centre-sub">{average.toFixed(1)} / 10</text>
          </svg>
          <div className="life-wheel-chart-foot"><span><i/> Your current ratings</span><small>Updated automatically when you change a score.</small></div>
        </section>
        <section className="panel life-wheel-scores">
          <div className="panel-heading"><div><span className="eyebrow">YOUR EIGHT AREAS</span><h2>How does each feel?</h2></div><span className="round-soft-icon">◷</span></div>
          {LIFE_WHEEL_AREAS.map((area) => {
            const value = Math.max(0, Math.min(10, Number(scores[area.id] ?? 5)));
            return <div className="life-wheel-score-row" key={area.id}>
              <div className="life-wheel-score-heading"><span className="life-wheel-icon">{area.icon}</span><div><strong>{area.name}</strong><small>{area.prompt}</small></div><b>{value}/10</b></div>
              <input aria-label={area.name + ' score out of 10'} type="range" min="0" max="10" step="1" value={value} onChange={(event) => update(area.id, Number(event.target.value))} style={{ '--wheel-progress': (value * 10) + '%' } as CSSProperties}/>
            </div>;
          })}
          <p className="life-wheel-hint">Tip: A low score is not a failure. It simply helps you decide where a little attention might make the biggest difference.</p>
        </section>
      </div>
    </div>
  );
}
