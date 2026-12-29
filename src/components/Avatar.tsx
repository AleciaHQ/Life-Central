import { useEffect, useRef, useState } from 'react';
import { Bunny } from './Bunny';

export const celebrate = (message = 'You did it!') => window.dispatchEvent(new CustomEvent('celebrate', { detail: message }));

const COLOURS = ['#e4475b', '#f29f3d', '#f4d35e', '#4caf7d', '#3f8efc', '#9b6fc0', '#d4af37'];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

// Paper confetti: two cannons plus a light shower, with gravity, air drag, flutter and tumbling.
function paper(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const w = window.innerWidth, h = window.innerHeight, dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr; canvas.height = h * dpr; ctx.scale(dpr, dpr);
  const bits = Array.from({ length: 220 }, (_, i) => {
    const side = i % 3; // left cannon, right cannon, falling from above
    return {
      x: side === 0 ? 0 : side === 1 ? w : rand(0, w), y: side === 2 ? rand(-h * 0.5, -10) : h,
      vx: side === 0 ? rand(2, w / 55) : side === 1 ? -rand(2, w / 55) : rand(-1, 1), vy: side === 2 ? rand(1, 3) : -rand(h / 75, h / 36),
      w: rand(6, 11), h: i % 9 === 0 ? rand(22, 34) : rand(8, 15), round: i % 11 === 0,
      angle: rand(0, 6.3), spin: rand(-0.15, 0.15), flip: rand(0, 6.3), flipSpeed: rand(0.08, 0.25), colour: COLOURS[i % COLOURS.length],
    };
  });
  let frame = 0, id = 0;
  const tick = () => {
    frame++;
    ctx.clearRect(0, 0, w, h);
    for (const p of bits) {
      p.vx *= 0.975;
      p.vy = Math.min(p.vy * 0.975 + 0.3, 3.2);
      p.flip += p.flipSpeed; p.angle += p.spin;
      p.x += p.vx + Math.sin(p.flip * 0.5) * 1.1; p.y += p.vy;
      const face = Math.cos(p.flip);
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.scale(1, face);
      ctx.globalAlpha = Math.max(0, Math.min(1, (260 - frame) / 60));
      ctx.fillStyle = p.colour;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.3); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      if (face < 0) { ctx.fillStyle = 'rgb(0 0 0 / .25)'; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.round ? p.w : p.h); }
      ctx.restore();
    }
    if (frame < 260) id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

export function Celebration() {
  const [show, setShow] = useState({ at: 0, message: '' });
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const on = (e: Event) => setShow({ at: Date.now(), message: (e as CustomEvent<string>).detail });
    window.addEventListener('celebrate', on);
    return () => window.removeEventListener('celebrate', on);
  }, []);
  useEffect(() => {
    if (!show.at) return;
    const stop = canvas.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? paper(canvas.current) : undefined;
    const timer = setTimeout(() => setShow({ at: 0, message: '' }), 4500);
    return () => { clearTimeout(timer); stop?.(); };
  }, [show.at]);
  if (!show.at) return null;
  return (
    <div className="party" role="status" onClick={() => setShow({ at: 0, message: '' })}>
      <div className="cheer"><Bunny happy size={110} /><br />Congratulations!<br /><small>{show.message}</small></div>
      <canvas ref={canvas} />
    </div>
  );
}
