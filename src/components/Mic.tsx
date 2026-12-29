import { useState } from 'react';

// Uses the browser's own speech recognition. Hidden where the browser has none.
export function Mic({ onText }: { onText: (t: string) => void }) {
  const [listening, setListening] = useState(false);
  const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!Speech) return null;
  const start = () => {
    const rec = new Speech();
    rec.lang = 'en-JM';
    rec.onresult = (e: any) => onText(e.results[0][0].transcript);
    rec.onend = rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  };
  return <button type="button" className="mic" aria-label="Dictate" aria-pressed={listening} disabled={listening} onClick={start}>🎤</button>;
}
