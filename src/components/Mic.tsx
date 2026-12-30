import { useState } from 'react';

// Uses the browser's own speech recognition. Hidden where the browser has none.
export function Mic({ onText }: { onText: (t: string) => void }) {
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState('');
  const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!Speech) return null;
  const start = () => {
    const rec = new Speech();
    rec.lang = 'en-JM';
    rec.onresult = (e: any) => onText(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = (e: any) => { setListening(false); setProblem(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Allow the microphone and turn on Dictation, or use the mic on your keyboard.' : 'I didn’t catch that. Try again, or use the mic on your keyboard.'); };
    setProblem('');
    setListening(true);
    try { rec.start(); } catch { setListening(false); setProblem('Dictation could not start. Use the mic on your keyboard.'); }
  };
  return <><button type="button" className="mic" aria-label="Dictate" aria-pressed={listening} disabled={listening} onClick={start}>{listening ? '👂' : '🎤'}</button>{problem && <small role="alert">{problem}</small>}</>;
}
