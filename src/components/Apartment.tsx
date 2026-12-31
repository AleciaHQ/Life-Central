import { useEffect, useMemo, useState } from 'react';

export type ApartmentRoom = 'Living room' | 'Bedroom' | 'Kitchen' | 'Bathroom';
export type ApartmentPlacement = { id: string; itemId: string };
export type ApartmentData = { decor: Record<ApartmentRoom, ApartmentPlacement[]>; unlockedItems: string[] };

type Furniture = { id: string; name: string; emoji: string; room: ApartmentRoom; unlockAt: number; note: string };
const FURNITURE: Furniture[] = [
  { id: 'sofa', name: 'Soft two-seat sofa', emoji: '🛋️', room: 'Living room', unlockAt: 0, note: 'A cosy place to settle in.' },
  { id: 'coffee-table', name: 'Round coffee table', emoji: '🪵', room: 'Living room', unlockAt: 0, note: 'A little centrepiece for the room.' },
  { id: 'rug', name: 'Lavender area rug', emoji: '🟣', room: 'Living room', unlockAt: 2, note: 'A soft layer under your feet.' },
  { id: 'plant', name: 'Leafy floor plant', emoji: '🪴', room: 'Living room', unlockAt: 3, note: 'A touch of green.' },
  { id: 'floor-lamp', name: 'Warm floor lamp', emoji: '💡', room: 'Living room', unlockAt: 5, note: 'Soft evening lighting.' },
  { id: 'bookshelf', name: 'Tall bookcase', emoji: '📚', room: 'Living room', unlockAt: 7, note: 'For all the stories you collect.' },
  { id: 'artwork', name: 'Framed wall art', emoji: '🖼️', room: 'Living room', unlockAt: 9, note: 'A little personality on the wall.' },
  { id: 'bed', name: 'One-bedroom bed', emoji: '🛏️', room: 'Bedroom', unlockAt: 0, note: 'Your own quiet retreat.' },
  { id: 'nightstand', name: 'Bedside table', emoji: '🗄️', room: 'Bedroom', unlockAt: 0, note: 'Keep the essentials close.' },
  { id: 'bedside-lamp', name: 'Bedside lamp', emoji: '🏮', room: 'Bedroom', unlockAt: 2, note: 'A warm glow before sleep.' },
  { id: 'wardrobe', name: 'Wardrobe', emoji: '🚪', room: 'Bedroom', unlockAt: 4, note: 'A home for your outfits.' },
  { id: 'vanity', name: 'Dressing vanity', emoji: '🪞', room: 'Bedroom', unlockAt: 6, note: 'A spot to get ready.' },
  { id: 'linen', name: 'Soft linen set', emoji: '🧺', room: 'Bedroom', unlockAt: 8, note: 'A fresh little bedroom upgrade.' },
  { id: 'fridge', name: 'Full-size fridge', emoji: '🧊', room: 'Kitchen', unlockAt: 0, note: 'The everyday essential.' },
  { id: 'counter', name: 'Kitchen counter', emoji: '🧱', room: 'Kitchen', unlockAt: 0, note: 'Room to prepare a meal.' },
  { id: 'kettle', name: 'Kettle and tea set', emoji: '🫖', room: 'Kitchen', unlockAt: 2, note: 'For a slower morning.' },
  { id: 'island', name: 'Breakfast island', emoji: '🥣', room: 'Kitchen', unlockAt: 4, note: 'A place to eat or plan.' },
  { id: 'dining', name: 'Two-seat dining set', emoji: '🍽️', room: 'Kitchen', unlockAt: 6, note: 'Make space for good meals.' },
  { id: 'pendant', name: 'Pendant light', emoji: '✨', room: 'Kitchen', unlockAt: 8, note: 'A finishing touch overhead.' },
  { id: 'bath-vanity', name: 'Bathroom vanity', emoji: '🪞', room: 'Bathroom', unlockAt: 0, note: 'A spot to get ready.' },
  { id: 'shower', name: 'Glass shower', emoji: '🚿', room: 'Bathroom', unlockAt: 1, note: 'A fresh start to the day.' },
  { id: 'bath-mat', name: 'Soft bath mat', emoji: '🧺', room: 'Bathroom', unlockAt: 3, note: 'A soft landing after a shower.' },
  { id: 'bath-cabinet', name: 'Linen cabinet', emoji: '🧴', room: 'Bathroom', unlockAt: 5, note: 'Keep your essentials organised.' },
  { id: 'spa-plant', name: 'Spa plant', emoji: '🌿', room: 'Bathroom', unlockAt: 7, note: 'A little calm and greenery.' },
];
const ROOMS: { name: ApartmentRoom; icon: string; subtitle: string }[] = [
  { name: 'Living room', icon: '🛋️', subtitle: 'Your space to relax, host and recharge.' },
  { name: 'Bedroom', icon: '🛏️', subtitle: 'A calm one-bedroom retreat, made yours.' },
  { name: 'Kitchen', icon: '🍽️', subtitle: 'A practical little kitchen for everyday living.' },
  { name: 'Bathroom', icon: '🛁', subtitle: 'Your private spot to get ready and unwind.' },
];
export const EMPTY_APARTMENT: ApartmentData = {
  decor: { 'Living room': [{ id: 'starter-sofa', itemId: 'sofa' }], Bedroom: [{ id: 'starter-bed', itemId: 'bed' }], Kitchen: [{ id: 'starter-fridge', itemId: 'fridge' }, { id: 'starter-counter', itemId: 'counter' }], Bathroom: [{ id: 'starter-bath-vanity', itemId: 'bath-vanity' }] },
  unlockedItems: ['sofa', 'coffee-table', 'bed', 'nightstand', 'fridge', 'counter', 'bath-vanity'],
};

const ROOM_CLASS: Record<ApartmentRoom, string> = { 'Living room': 'apt-living', Bedroom: 'apt-bedroom', Kitchen: 'apt-kitchen', Bathroom: 'apt-bathroom' };

export function Apartment({ open, onClose, data, update, completedTasks }: {
  open: boolean;
  onClose: () => void;
  data: ApartmentData;
  update: (change: (current: ApartmentData) => ApartmentData) => void;
  completedTasks: number;
}) {
  const [room, setRoom] = useState<ApartmentRoom>('Living room');
  const [showRewards, setShowRewards] = useState(false);
  const placed = data.decor[room] || [];
  const unlocked = useMemo(() => new Set(data.unlockedItems), [data.unlockedItems]);
  const catalog = FURNITURE.filter((item) => item.room === room);
  const unlocksAvailable = FURNITURE.filter((item) => item.unlockAt <= completedTasks && !unlocked.has(item.id));

  useEffect(() => {
    if (!open || !unlocksAvailable.length) return;
    update((current) => ({ ...current, unlockedItems: [...new Set([...current.unlockedItems, ...unlocksAvailable.map((item) => item.id)])] }));
  }, [open, completedTasks]);

  if (!open) return null;

  const addItem = (itemId: string) => update((current) => ({
    ...current,
    decor: { ...current.decor, [room]: [...(current.decor[room] || []), { id: 'placed-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), itemId }] },
  }));
  const removeItem = (placementId: string) => update((current) => ({
    ...current,
    decor: { ...current.decor, [room]: (current.decor[room] || []).filter((item) => item.id !== placementId) },
  }));
  const resetRoom = () => {
    if (!window.confirm('Reset the ' + room.toLowerCase() + ' furniture layout?')) return;
    update((current) => ({ ...current, decor: { ...current.decor, [room]: [] } }));
  };

  return (
    <div className="apartment-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="apartment-experience" role="dialog" aria-modal="true" aria-label="Your apartment">
        <header className="apt-header">
          <div><span className="eyebrow">HOME BASE · ONE-BEDROOM FLAT</span><h2>Your apartment</h2><p>Make this little place feel like home. New pieces arrive as you complete life quests.</p></div>
          <div className="apt-header-actions"><span className="apt-quest-count">✦ {completedTasks} quests complete</span><button className="apt-close" onClick={onClose} aria-label="Close apartment">×</button></div>
        </header>
        <nav className="apt-room-tabs" aria-label="Apartment rooms">
          {ROOMS.map((item) => <button type="button" key={item.name} className={room === item.name ? 'active' : ''} onClick={() => setRoom(item.name)}><span>{item.icon}</span>{item.name}<small>{data.decor[item.name]?.length || 0} placed</small></button>)}
        </nav>
        <div className="apt-layout">
          <section className="apt-room-panel">
            <div className="apt-room-heading"><div><span className="eyebrow">INSIDE YOUR HOME</span><h3>{room}</h3><p>{ROOMS.find((item) => item.name === room)?.subtitle}</p></div><button className="apt-reset" onClick={resetRoom}>Clear room</button></div>
            <div className={'apt-room-scene ' + ROOM_CLASS[room]}>
              <div className="apt-window"><i/><b/><span/></div>
              <div className="apt-wall-art">✧</div>
              <div className="apt-floor"/>
              <div className="apt-room-furniture">
                {placed.map((placement, index) => {
                  const item = FURNITURE.find((entry) => entry.id === placement.itemId);
                  if (!item) return null;
                  return <div className={'apt-placed-item apt-item-' + (index % 6)} key={placement.id} title={item.name}><span>{item.emoji}</span><small>{item.name}</small><button onClick={() => removeItem(placement.id)} aria-label={'Remove ' + item.name}>×</button></div>;
                })}
              </div>
              {placed.length === 0 && <div className="apt-empty-room"><span>✧</span><strong>A fresh start.</strong><small>Choose something from the furniture catalogue to decorate this room.</small></div>}
              <div className="apt-scene-nameplate">HOME CENTRAL · {room.toUpperCase()}</div>
            </div>
            <div className="apt-room-note"><span>TIP</span> Select a piece from the catalogue to place it in this room. Use × on a placed item to remove it.</div>
          </section>
          <aside className="apt-catalog-panel">
            <div className="apt-catalog-heading"><div><span className="eyebrow">YOUR HOME COLLECTION</span><h3>Furniture & decor</h3></div><button className="apt-reward-toggle" onClick={() => setShowRewards((value) => !value)}>{showRewards ? 'Hide rewards' : 'Unlock guide'}</button></div>
            {showRewards && <div className="apt-reward-guide"><strong>Earn new pieces as you go</strong><p>Complete life tasks and quests to unlock more furniture. Each piece stays unlocked once earned.</p><div className="apt-reward-meter"><span style={{ width: Math.min(100, completedTasks / 10 * 100) + '%' }}/></div><small>{completedTasks} completed · {FURNITURE.length} pieces in the collection</small></div>}
            <div className="apt-catalog-list">{catalog.map((item) => {
              const isUnlocked = unlocked.has(item.id) || item.unlockAt <= completedTasks;
              const isPlaced = placed.some((entry) => entry.itemId === item.id);
              return <article key={item.id} className={'apt-furniture-card ' + (!isUnlocked ? 'locked' : '') + (isPlaced ? ' placed' : '')}>
                <span className="apt-furniture-icon">{isUnlocked ? item.emoji : '🔒'}</span>
                <div className="apt-furniture-copy"><strong>{item.name}</strong><small>{isUnlocked ? item.note : 'Unlock after ' + item.unlockAt + ' completed tasks'}</small></div>
                {isUnlocked ? <button onClick={() => addItem(item.id)} disabled={isPlaced}>{isPlaced ? 'Placed' : 'Place'}</button> : <span className="apt-lock-label">{item.unlockAt - completedTasks} to go</span>}
              </article>;
            })}</div>
          </aside>
        </div>
        <footer className="apt-footer"><span>✦ Your apartment saves automatically on this device.</span><button className="button button-plum" onClick={onClose}>Done decorating</button></footer>
      </section>
    </div>
  );
}
