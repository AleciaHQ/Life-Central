import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { PetArtwork } from './PetArtwork';

export type ApartmentRoom = 'Living room' | 'Bedroom' | 'Kitchen' | 'Bathroom';
export type ApartmentPlacement = { id: string; itemId: string };
export type ApartmentData = { decor: Record<ApartmentRoom, ApartmentPlacement[]>; unlockedItems: string[]; layoutVersion?: number };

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
  layoutVersion: 2,
  decor: {
    'Living room': [{ id: 'starter-sofa', itemId: 'sofa' }, { id: 'starter-coffee', itemId: 'coffee-table' }, { id: 'starter-plant', itemId: 'plant' }],
    Bedroom: [{ id: 'starter-bed', itemId: 'bed' }, { id: 'starter-nightstand', itemId: 'nightstand' }, { id: 'starter-wardrobe', itemId: 'wardrobe' }],
    Kitchen: [{ id: 'starter-fridge', itemId: 'fridge' }, { id: 'starter-counter', itemId: 'counter' }, { id: 'starter-kettle', itemId: 'kettle' }, { id: 'starter-dining', itemId: 'dining' }],
    Bathroom: [{ id: 'starter-bath-vanity', itemId: 'bath-vanity' }, { id: 'starter-shower', itemId: 'shower' }],
  },
  unlockedItems: ['sofa', 'coffee-table', 'rug', 'plant', 'bed', 'nightstand', 'wardrobe', 'fridge', 'counter', 'kettle', 'dining', 'bath-vanity', 'shower'],
};

function FurnitureArt({ itemId }: { itemId: string }) {
  const wood = '#9b7968';
  const darkWood = '#74584e';
  const lilac = '#967eaa';
  const pale = '#e9dfea';
  const skin = '#d9b19b';
  let scene: ReactNode = null;
  if (itemId === 'sofa') scene = <><path d="M27 60 Q27 46 42 43 L157 43 Q173 46 173 62 L173 91 L27 91Z" fill={lilac}/><path d="M19 72 Q19 61 31 61 L169 61 Q181 61 181 73 L176 105 Q174 113 164 113 L36 113 Q26 113 24 104Z" fill="#806b98"/><path d="M29 75 Q60 64 96 75 Q130 64 169 75 L164 102 L36 102Z" fill="#b5a0c1"/><path d="M45 49 Q60 39 77 51 L80 75 L43 75Z M113 50 Q134 38 151 51 L155 75 L116 75Z" fill="#e9deed"/><path d="M35 109 L32 124 M165 109 L168 124" stroke={darkWood} strokeWidth="7" strokeLinecap="round"/></>;
  else if (itemId === 'coffee-table') scene = <><ellipse cx="100" cy="104" rx="67" ry="12" fill="rgba(57,43,56,.13)"/><path d="M47 68 L153 68 L143 88 L57 88Z" fill={wood}/><path d="M53 62 Q100 48 147 62 L153 76 Q100 90 47 76Z" fill="#d8b9a3"/><path d="M65 83 L62 115 M135 83 L138 115" stroke={darkWood} strokeWidth="6" strokeLinecap="round"/><path d="M87 51 Q100 41 113 51 L111 62 L89 62Z" fill="#d0b6cf"/><path d="M96 47 L100 36 L104 47" stroke="#7e9d82" strokeWidth="3" fill="none"/></>;
  else if (itemId === 'rug' || itemId === 'bath-mat') scene = <><ellipse cx="100" cy="84" rx="78" ry="35" fill={itemId === 'rug' ? '#b9a5c8' : '#bdd4d3'}/><ellipse cx="100" cy="84" rx="63" ry="25" fill="none" stroke="#f6eff7" strokeWidth="3"/><path d="M42 82 Q100 44 158 82 M42 90 Q100 126 158 90" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2"/></>;
  else if (itemId === 'plant' || itemId === 'spa-plant') scene = <><path d="M78 76 Q100 57 122 76 L116 117 L84 117Z" fill="#d3ad9d"/><path d="M83 83 L117 83 L113 111 L87 111Z" fill="#b98c80"/><path d="M100 80 Q70 51 73 25 Q96 30 101 58 Q105 24 128 17 Q134 47 104 66 Q135 50 149 61 Q133 88 102 77 Q80 91 57 75 Q66 55 100 65" fill="#739879"/><path d="M100 82 L100 35 M101 70 L75 43 M103 70 L131 35" stroke="#527e60" strokeWidth="3" fill="none"/></>;
  else if (itemId === 'floor-lamp' || itemId === 'bedside-lamp' || itemId === 'pendant') scene = <><path d="M96 48 L104 48 L110 113 L90 113Z" fill={wood}/><path d="M74 113 Q100 101 126 113 L121 122 L79 122Z" fill={darkWood}/><path d="M66 48 Q100 16 134 48 L124 70 L76 70Z" fill="#d9c9e2"/><path d="M78 59 L122 59" stroke="#fff4d9" strokeWidth="6"/><circle cx="100" cy="65" r="23" fill="#f7dfa7" opacity=".2"/></>;
  else if (itemId === 'bookshelf') scene = <><rect x="43" y="17" width="114" height="111" rx="5" fill={darkWood}/><rect x="49" y="23" width="102" height="98" fill="#eadfd9"/>{[0,1,2].map(row=><g key={row}><rect x="54" y={30+row*30} width="92" height="4" fill={wood}/>{['#b88c9a','#778e9d','#9a84ad','#c9a46b','#87a18d'].map((col,i)=><rect key={i} x={57+i*18} y={9+row*30} width="13" height="21" rx="2" fill={col}/>)}</g>)}</>;
  else if (itemId === 'artwork') scene = <><rect x="42" y="18" width="116" height="92" fill="#e0d5e7" stroke="#fff" strokeWidth="12"/><circle cx="87" cy="58" r="22" fill="#d5a8aa"/><path d="M76 97 Q105 43 140 93" stroke="#839b8a" strokeWidth="13" fill="none"/><path d="M53 103 L147 103" stroke={wood} strokeWidth="3"/></>;
  else if (itemId === 'bed') scene = <><rect x="30" y="24" width="140" height="100" rx="8" fill={darkWood}/><rect x="34" y="51" width="132" height="65" rx="9" fill="#f3edf4"/><path d="M34 88 Q95 66 166 88 L166 116 L34 116Z" fill="#b6a4c5"/><rect x="43" y="56" width="46" height="25" rx="8" fill="#fff"/><rect x="97" y="56" width="46" height="25" rx="8" fill="#fff"/><path d="M45 112 L43 127 M155 112 L157 127" stroke={darkWood} strokeWidth="6"/></>;
  else if (itemId === 'nightstand') scene = <><rect x="55" y="45" width="90" height="73" rx="5" fill={wood}/><rect x="62" y="52" width="76" height="27" rx="3" fill="#d9baa6"/><rect x="62" y="86" width="76" height="23" rx="3" fill="#c69f8e"/><circle cx="100" cy="65" r="3" fill="#806050"/><circle cx="100" cy="97" r="3" fill="#806050"/><path d="M63 116 L61 127 M137 116 L139 127" stroke={darkWood} strokeWidth="5"/></>;
  else if (itemId === 'wardrobe' || itemId === 'bath-cabinet') scene = <><rect x="47" y="12" width="106" height="119" rx="5" fill={wood}/><rect x="55" y="20" width="43" height="102" fill="#d9c0b0"/><rect x="102" y="20" width="43" height="102" fill="#c8a995"/><path d="M100 20 V123" stroke={darkWood} strokeWidth="3"/><circle cx="91" cy="73" r="3" fill="#765e50"/><circle cx="110" cy="73" r="3" fill="#765e50"/></>;
  else if (itemId === 'vanity' || itemId === 'bath-vanity') scene = <><rect x="40" y="72" width="120" height="43" rx="6" fill={wood}/><rect x="73" y="12" width="54" height="55" rx="26" fill="#dbe8ec" stroke="#fff" strokeWidth="8"/><path d="M50 78 H150 M61 115 L58 129 M140 115 L143 129" stroke={darkWood} strokeWidth="5"/><circle cx="100" cy="94" r="5" fill="#d6b2c5"/></>;
  else if (itemId === 'linen') scene = <><rect x="36" y="48" width="128" height="69" rx="11" fill="#e9e1ed"/><path d="M43 65 Q100 35 157 65 L151 111 L49 111Z" fill="#cbb9d7"/><path d="M47 71 Q70 53 90 69 M111 69 Q135 53 153 71" fill="none" stroke="#fff" strokeWidth="5"/></>;
  else if (itemId === 'fridge') scene = <><rect x="57" y="7" width="86" height="124" rx="9" fill="#dce5e8" stroke="#fff" strokeWidth="5"/><path d="M59 68 H141" stroke="#a7b5bd" strokeWidth="3"/><path d="M126 28 V55 M126 82 V111" stroke="#8197a0" strokeWidth="4" strokeLinecap="round"/><rect x="65" y="15" width="70" height="45" rx="5" fill="#edf3f4" opacity=".7"/></>;
  else if (itemId === 'counter' || itemId === 'island' || itemId === 'dining') scene = <><path d="M25 53 L175 53 L164 70 L36 70Z" fill="#9a7f74"/><path d="M31 70 H169 V116 H31Z" fill="#e4d8d3"/><path d="M45 116 V128 M155 116 V128" stroke={darkWood} strokeWidth="6"/><path d="M49 58 H149" stroke="#fff" strokeWidth="4" opacity=".7"/><circle cx="91" cy="39" r="11" fill="#a8c1a9"/><path d="M91 28 Q76 11 70 29 Q84 42 91 28 M92 27 Q102 7 115 23 Q106 38 92 27" fill="#789b80"/></>;
  else if (itemId === 'kettle') scene = <><path d="M60 55 Q60 29 98 29 Q135 31 133 57 L124 103 Q99 118 72 103Z" fill="#c5b2cd" stroke="#fff" strokeWidth="4"/><path d="M67 48 Q49 44 47 65 Q54 77 67 72 M124 42 Q155 33 157 58 L135 71" fill="none" stroke={darkWood} strokeWidth="7" strokeLinecap="round"/><path d="M86 20 Q90 7 84 0 M106 20 Q116 8 109 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round"/></>;
  else if (itemId === 'shower') scene = <><rect x="37" y="13" width="126" height="115" rx="8" fill="rgba(188,220,229,.34)" stroke="#fff" strokeWidth="7"/><path d="M40 82 H160 M98 16 V125" stroke="#b7cbd1" strokeWidth="3"/><path d="M63 27 Q100 -1 137 27" stroke="#8ca6af" strokeWidth="6" fill="none"/>{[75,89,103,117].map(x=><path key={x} d={'M'+x+' 32 l-5 20'} stroke="#9cc3d2" strokeWidth="3" strokeLinecap="round"/>)}</>;
  else scene = <><rect x="47" y="40" width="106" height="80" rx="12" fill={pale}/><path d="M60 65 H140" stroke={wood} strokeWidth="6"/><circle cx="100" cy="53" r="7" fill={skin}/></>;
  return <svg className="apt-furniture-art" viewBox="0 0 200 140" role="img" aria-label={itemId.replace(/-/g, ' ')}>{scene}</svg>;
}

const ROOM_CLASS: Record<ApartmentRoom, string> = { 'Living room': 'apt-living', Bedroom: 'apt-bedroom', Kitchen: 'apt-kitchen', Bathroom: 'apt-bathroom' };

export function Apartment({ open, onClose, data, update, completedTasks, pet }: {
  open: boolean;
  onClose: () => void;
  data: ApartmentData;
  update: (change: (current: ApartmentData) => ApartmentData) => void;
  completedTasks: number;
  pet: { type: 'Dog' | 'Cat' | 'Rabbit' | 'Hamster' | 'Guinea pig' | 'Bird' | 'Turtle' | 'Fish'; name: string; fur: string; mood: 'Playful' | 'Curious' | 'Sleepy'; breed?: string; body?: 'Slim' | 'Standard' | 'Round' | 'Fluffy'; coat?: 'Short' | 'Medium' | 'Long'; pattern?: 'Solid' | 'Patches' | 'Spots' | 'Stripes'; eyeColor?: string; accessory?: string };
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
        <section className="apt-dollhouse-overview" aria-label="Isometric overview of your apartment">
          <div className="apt-dollhouse-heading"><div><span className="eyebrow">YOUR LITTLE HOME</span><strong>One cosy apartment, four spaces.</strong></div><small>Tap a room to furnish it</small></div>
          <div className="apt-dollhouse-stage">
            <div className="apt-dollhouse-floor"/>
            <div className="apt-dollhouse-back-wall"/>
            <div className="apt-dollhouse-window window-left"/>
            <div className="apt-dollhouse-window window-right"/>
            <div className="apt-dollhouse-zones">
              {ROOMS.map((item) => <button type="button" key={item.name} aria-pressed={room === item.name} className={'apt-dollhouse-zone zone-' + item.name.toLowerCase().replace(/\s+/g, '-') + (room === item.name ? ' active' : '')} onClick={() => setRoom(item.name)}>
                <span className="apt-zone-furniture">{item.name === 'Kitchen' ? '🧊 🍽️ 🌿' : item.name === 'Bedroom' ? '🛏️ 🪞 🪴' : item.name === 'Living room' ? '🛋️ 📺 🌱' : '🚿 🧺 🫧'}</span>
                <strong>{item.name}</strong><small>{data.decor[item.name]?.length || 0} pieces placed</small>
              </button>)}
            </div>
            <span className="apt-dollhouse-plant plant-a">🪴</span><span className="apt-dollhouse-plant plant-b">🌿</span>
          </div>
        </section>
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
                  return <div className={'apt-placed-item apt-item-' + (index % 6)} key={placement.id} title={item.name}><FurnitureArt itemId={item.id}/><small>{item.name}</small><button onClick={() => removeItem(placement.id)} aria-label={'Remove ' + item.name}>×</button></div>;
                })}
              </div>
              <div className="apt-player-character apt-pet-companion" aria-label={pet.name + ' in the ' + room.toLowerCase()}><PetArtwork pet={pet}/><span>{pet.name}</span></div>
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
