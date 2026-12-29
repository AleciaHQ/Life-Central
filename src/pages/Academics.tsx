import { CalendarView, ClassForm } from '../components/Events';
import { Planner } from '../components/Planner';
import { ModuleCards, Tracks } from '../components/Study';
import { Records, type Row } from '../components/Records';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useRows } from '../lib/useRows';

export function Academics() {
  const { rows: scale, run } = useRows<Row>('grade_scale');
  const [target, setTarget] = useState(3.8);
  const [version, setVersion] = useState(0);
  const points = (g: string) => scale.find((s) => s.letter.toLowerCase() === g?.trim().toLowerCase())?.points;
  const gpa = (mods: Row[]) => {
    const graded = mods.filter((m) => points(m.grade) !== undefined);
    const credits = graded.reduce((a, m) => a + Number(m.credits), 0);
    const total = graded.reduce((a, m) => a + Number(m.credits) * Number(points(m.grade)), 0);
    return { credits, total, value: credits ? (total / credits).toFixed(2) : 'none yet' };
  };
  const summary = (mods: Row[]) => {
    const all = gpa(mods);
    const left = mods.filter((m) => !m.grade).reduce((a, m) => a + Number(m.credits), 0);
    const need = left ? (target * (all.credits + left) - all.total) / left : null;
    const top = Math.max(0, ...scale.map((s) => Number(s.points)));
    return (
      <>
        <p>Cumulative GPA: <strong>{all.value}</strong></p>
        {[...new Set(mods.map((m) => m.semester).filter(Boolean))].map((s) => <p key={s}>{s}: {gpa(mods.filter((m) => m.semester === s)).value}</p>)}
        <label>Target GPA<input type="number" step="0.01" value={target} onChange={(e) => setTarget(Number(e.target.value))} /></label>
        {need !== null && scale.length > 0 && <p>{need > top ? 'The target is above what your remaining modules can reach.' : `Average grade points needed on ungraded modules: ${Math.max(0, need).toFixed(2)}`}</p>}
        <button onClick={() => { run(Promise.resolve({ error: null })); setVersion(version + 1); }}>Recalculate with latest scale</button>
      </>
    );
  };
  return (
    <>
      <h1>School</h1>
      <MySchool />
      <ModuleCards />
      <Tracks />
      <CalendarView />
      <ClassForm />
      <Planner />
      <Records table="grade_scale" title="Grading scale (enter your university’s)" fields={[['letter', 'Grade', 'text', true], ['points', 'Points', 'number', true]]} />
      <Modules key={version} summary={summary} />
      <Records table="assessments" title="Assignments and exams" fields={[['title', 'Title', 'text', true], ['kind', 'Type', ['Assignment', 'Exam']], ['module', 'Module', 'text'], ['due_date', 'Date', 'date'], ['due_time', 'Time', 'time'], ['status', 'Status', ['Not started', 'In progress', 'Submitted', 'Done']], ['result', 'Result', 'text']]} />
    </>
  );
}
function Modules({ summary }: { summary: (r: Row[]) => JSX.Element }) {
  return <Records table="modules" title="Modules" summary={summary} fields={[['name', 'Module name', 'text', true], ['code', 'Code', 'text'], ['credits', 'Credits', 'number'], ['semester', 'Semester', 'text'], ['class_time', 'Class time (e.g. Sat 9am)', 'text'], ['lecturer', 'Lecturer', 'text'], ['grade', 'Grade', 'text'], ['notes', 'Notes', 'text']]} />;
}

function MySchool() {
  const [extras, setExtras] = useState<Record<string, string> | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => { supabase.from('profiles').select('extras').maybeSingle().then(({ data, error }) => error ? setMessage('Could not load your school. Reload to try again.') : setExtras(data?.extras ?? {})); }, []);
  const save = async () => {
    const id = (await supabase.auth.getUser()).data.user?.id;
    const current = (await supabase.from('profiles').select('extras').maybeSingle());
    if (!id || current.error) return setMessage('Could not save. Please try again.');
    const { school = '', programme = '', graduation = '' } = extras ?? {};
    const { error } = await supabase.from('profiles').upsert({ id, extras: { ...current.data?.extras, school, programme, graduation } });
    setMessage(error ? 'Could not save. Please try again.' : 'Saved.');
  };
  return (
    <section>
      <h2>🎓 {extras?.school || 'My school'}</h2>
      {[['school', 'School or university'], ['programme', 'Programme'], ['graduation', 'Expected graduation']].map(([k, label]) => (
        <label key={k}>{label}<input maxLength={100} value={extras?.[k] ?? ''} onChange={(e) => setExtras({ ...extras, [k]: e.target.value })} /></label>))}
      <button disabled={!extras} onClick={save}>Save</button>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
