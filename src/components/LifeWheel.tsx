import type { CSSProperties } from 'react';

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

const orbitGroups = [
  { id: 'inner', radius: 72, speed: 'inner', areas: ['health', 'career'], angles: [-90, 90] },
  { id: 'middle', radius: 116, speed: 'middle', areas: ['money', 'relationships', 'personal'], angles: [-90, 30, 150] },
  { id: 'outer', radius: 157, speed: 'outer', areas: ['spiritual', 'fun', 'environment'], angles: [-90, 30, 150] },
] as const;
const planetColours = ['#82b8ae', '#9b83bd', '#e5b66e', '#d78ca0', '#7da2ca', '#a58bc0', '#e59b70', '#86a87d'];
const scoreValue = (value: unknown) => Math.max(0, Math.min(10, Number(value ?? 5)));

export function LifeWheel({ scores, update }: { scores: LifeWheelScores; update: (area: string, score: number) => void }) {
  const values = LIFE_WHEEL_AREAS.map((area) => scoreValue(scores[area.id]));
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const dateLabel = new Intl.DateTimeFormat('en-JM', { month: 'long', year: 'numeric', timeZone: 'America/Jamaica' }).format(new Date());
  const areaById = Object.fromEntries(LIFE_WHEEL_AREAS.map(area => [area.id, area]));
  return (
    <div className="life-wheel-page">
      <section className="page-intro"><div><span className="eyebrow">YOUR PERSONAL CHECK-IN · {dateLabel.toUpperCase()}</span><h1>Your Life Wheel.</h1><p>Each part of your life has its own orbit. Watch the planets move, then rate how each area feels right now.</p></div><span className="life-wheel-average"><strong>{average.toFixed(1)}</strong><small>OUT OF 10</small></span></section>
      <div className="life-wheel-layout">
        <section className="panel life-wheel-chart-panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR LIFE IN MOTION</span><h2>A little universe of you</h2><p className="panel-subtitle">Every planet represents one part of your life. Each orbit moves at its own pace.</p></div><span className="round-soft-icon">✧</span></div>
          <div className="life-wheel-system-wrap">
            <svg className="life-wheel-system" viewBox="0 0 370 370" role="img" aria-label="Eight life areas revolving around you like planets around a sun">
              <defs>
                <radialGradient id="lifeSun"><stop offset="0%" stopColor="#fff8d9"/><stop offset="72%" stopColor="#f4c879"/><stop offset="100%" stopColor="#e4a85e"/></radialGradient>
                <radialGradient id="lifeSpace"><stop offset="0%" stopColor="#fff" stopOpacity=".92"/><stop offset="100%" stopColor="#f4eff8" stopOpacity=".98"/></radialGradient>
                <filter id="lifePlanetGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>
              <circle cx="185" cy="185" r="178" fill="url(#lifeSpace)" stroke="#eee5f1"/>
              {Array.from({length:32},(_,i)=>{const x=16+((i*47)%338);const y=18+((i*83)%334);return <circle key={i} cx={x} cy={y} r={i%4===0?1.6:1} fill="#c9b8d1" opacity={i%3===0?.7:.38}/>;})}
              {orbitGroups.map(group => <g key={group.id} className={'life-orbit-track orbit-' + group.speed}>
                <circle cx="185" cy="185" r={group.radius} fill="none" stroke="#cbbbd5" strokeWidth="1.2" strokeDasharray="3 7" opacity=".72"/>
                {group.areas.map((id,index)=>{
                  const area=areaById[id];
                  const angle=group.angles[index]*Math.PI/180;
                  const x=185+Math.cos(angle)*group.radius;
                  const y=185+Math.sin(angle)*group.radius;
                  const areaIndex=LIFE_WHEEL_AREAS.findIndex(item=>item.id===id);
                  const value=scoreValue(scores[id]);
                  return <g key={id} transform={'translate('+x.toFixed(2)+' '+y.toFixed(2)+')'}>
                    <g className={'life-planet-content face-' + group.speed} filter="url(#lifePlanetGlow)">
                      <circle r="27" fill={planetColours[areaIndex]} stroke="#fff" strokeWidth="3"/>
                      <circle cx="-8" cy="-10" r="7" fill="#fff" opacity=".2"/>
                      <text x="0" y="-1" textAnchor="middle" className="life-planet-name">{area.short}</text>
                      <text x="0" y="12" textAnchor="middle" className="life-planet-score">{value}/10</text>
                    </g>
                    <title>{area.name}: {value} out of 10</title>
                  </g>;
                })}
              </g>)}
              <circle cx="185" cy="185" r="39" fill="#f0d59d" opacity=".22"/>
              <circle cx="185" cy="185" r="31" fill="url(#lifeSun)" stroke="#fff" strokeWidth="3" filter="url(#lifePlanetGlow)"/>
              <path d="M185 160 L188 177 L205 185 L188 189 L185 207 L181 190 L165 185 L181 178Z" fill="#fff7df" opacity=".8"/>
              <text x="185" y="221" textAnchor="middle" className="life-sun-label">YOU</text>
            </svg>
          </div>
          <div className="life-wheel-chart-foot"><span><i/> Your current ratings</span><small>The planets orbit at different speeds.</small></div>
        </section>
        <section className="panel life-wheel-scores">
          <div className="panel-heading"><div><span className="eyebrow">YOUR EIGHT PLANETS</span><h2>How does each feel?</h2></div><span className="round-soft-icon">◷</span></div>
          {LIFE_WHEEL_AREAS.map((area) => {
            const value = scoreValue(scores[area.id]);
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
