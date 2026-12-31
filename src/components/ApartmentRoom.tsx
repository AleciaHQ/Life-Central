import { useState } from 'react';

type RoomId = 'living' | 'bedroom' | 'kitchen' | 'bathroom';
type DecorItem = { id: string; name: string; icon: string; room: RoomId; unlockAt: number; kind: string };
const ROOMS: { id: RoomId; label: string; icon: string; detail: string }[] = [
  { id: 'living', label: 'Living room', icon: '🛋️', detail: 'Your place to unwind, host and recharge.' },
  { id: 'bedroom', label: 'Bedroom', icon: '🛏️', detail: 'A calm retreat for rest and reset.' },
  { id: 'kitchen', label: 'Kitchen', icon: '🍽️', detail: 'A little space for meals and morning routines.' },
  { id: 'bathroom', label: 'Bathroom', icon: '🛁', detail: 'Your private space for getting ready.' },
];
const DECOR: DecorItem[] = [
  { id: 'sofa-cream', name: 'Cream sofa', icon: '🛋️', room: 'living', unlockAt: 0, kind: 'sofa-cream' },
  { id: 'plant', name: 'Indoor plant', icon: '🪴', room: 'living', unlockAt: 2, kind: 'plant' },
  { id: 'lilac-rug', name: 'Lilac area rug', icon: '🟣', room: 'living', unlockAt: 4, kind: 'rug' },
  { id: 'gallery-wall', name: 'Gallery wall', icon: '🖼️', room: 'living', unlockAt: 6, kind: 'art' },
  { id: 'pendant', name: 'Pendant lighting', icon: '💡', room: 'living', unlockAt: 8, kind: 'pendant' },
  { id: 'bed-cloud', name: 'Cloud-soft bed', icon: '🛏️', room: 'bedroom', unlockAt: 0, kind: 'bed' },
  { id: 'nightstand', name: 'Bedside table', icon: '🪑', room: 'bedroom', unlockAt: 3, kind: 'nightstand' },
  { id: 'vanity', name: 'Vanity mirror', icon: '🪞', room: 'bedroom', unlockAt: 7, kind: 'vanity' },
  { id: 'kitchen-counter', name: 'Kitchen counter', icon: '🥣', room: 'kitchen', unlockAt: 0, kind: 'counter' },
  { id: 'bar-stools', name: 'Breakfast stools', icon: '🪑', room: 'kitchen', unlockAt: 4, kind: 'stools' },
  { id: 'dining-set', name: 'Dining set', icon: '🍽️', room: 'kitchen', unlockAt: 9, kind: 'dining' },
  { id: 'bath-vanity', name: 'Vanity & mirror', icon: '🪞', room: 'bathroom', unlockAt: 0, kind: 'bath-vanity' },
  { id: 'bath-mat', name: 'Soft bath mat', icon: '🧺', room: 'bathroom', unlockAt: 3, kind: 'mat' },
  { id: 'spa-plant', name: 'Spa plant', icon: '🌿', room: 'bathroom', unlockAt: 6, kind: 'spa-plant' },
];
const STARTER: Record<RoomId, string> = { living: 'sofa-cream', bedroom: 'bed-cloud', kitchen: 'kitchen-counter', bathroom: 'bath-vanity' };

export function ApartmentRoom({ completedTasks, decor, onChange }: {
  completedTasks: number;
  decor: Record<string, string>;
  onChange: (room: string, item: string) => void;
}) {
  const [room, setRoom] = useState<RoomId>('living');
  const currentRoom = ROOMS.find((entry) => entry.id === room)!;
  const items = DECOR.filter((item) => item.room === room);
  const current = decor[room] || STARTER[room];
  const unlockedCount = DECOR.filter((item) => completedTasks >= item.unlockAt).length;
  const nextUnlock = DECOR.filter((item) => item.unlockAt > completedTasks).sort((a, b) => a.unlockAt - b.unlockAt)[0];

  return (
    <div className="apartment-home">
      <div className="apartment-toolbar">
        <div><span className="eyebrow">YOUR ONE-BEDROOM FLAT</span><h3>Make yourself at home.</h3><p>Choose a room, then decorate it as you unlock new pieces through completed quests.</p></div>
        <div className="apartment-level"><strong>{completedTasks}</strong><small>quests completed</small></div>
      </div>
      <div className="apartment-room-tabs" role="tablist" aria-label="Apartment rooms">
        {ROOMS.map((item) => <button type="button" key={item.id} role="tab" aria-selected={room === item.id} className={room === item.id ? 'active' : ''} onClick={() => setRoom(item.id)}><span>{item.icon}</span>{item.label}</button>)}
      </div>
      <div className={'apartment-viewport room-' + room} role="img" aria-label={'Decorated ' + currentRoom.label}>
        <div className="apartment-ceiling-light"/>
        <div className="apartment-window"><i/><i/><span/></div>
        <div className="apartment-back-wall"/>
        <div className="apartment-wall-art">{current === 'gallery-wall' || current === 'vanity' ? <><i/><i/><i/></> : <i/>}</div>
        <div className={'apartment-furniture furniture-' + current}/>
        <div className="apartment-furniture-secondary"/>
        <div className="apartment-floor"/>
        <div className="apartment-room-caption"><span>{currentRoom.icon} {currentRoom.label}</span><small>{currentRoom.detail}</small></div>
        <span className="apartment-scene-badge">HOME BASE · BUILD MODE</span>
      </div>
      <div className="apartment-build-panel">
        <div className="apartment-build-heading"><div><span className="eyebrow">BUILD & DECORATE</span><h4>Make this room yours</h4></div><span className="apartment-unlocked-count">{unlockedCount} / {DECOR.length} items unlocked</span></div>
        <div className="apartment-decor-grid">
          {items.map((item) => {
            const unlocked = completedTasks >= item.unlockAt;
            const requirement = 'Unlock after ' + item.unlockAt + ' completed quests';
            return <button type="button" key={item.id} className={'apartment-decor-item ' + (current === item.id ? 'selected' : '') + (!unlocked ? ' locked' : '')} disabled={!unlocked} onClick={() => onChange(room, item.id)}>
              <span className="apartment-decor-icon">{unlocked ? item.icon : '🔒'}</span><strong>{item.name}</strong>
              <small>{unlocked ? current === item.id ? 'In this room' : 'Tap to place' : requirement}</small>
            </button>;
          })}
        </div>
        <div className="apartment-unlock-note">{nextUnlock ? <><span>✦ Next home reward</span><strong>{nextUnlock.icon} {nextUnlock.name}</strong><small>Complete {Math.max(0, nextUnlock.unlockAt - completedTasks)} more {nextUnlock.unlockAt - completedTasks === 1 ? 'quest' : 'quests'} to unlock it.</small></> : <><span>✦ Home designer</span><strong>All décor unlocked!</strong><small>You have completed every home-building milestone.</small></>}</div>
      </div>
    </div>
  );
}
