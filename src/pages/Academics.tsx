import { CalendarView, ClassForm } from '../components/Events';
import { Planner } from '../components/Planner';
import { Records, type Row } from '../components/Records';
import { useState } from 'react';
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
  return <Records table="modules" title="Modules" summary={summary} fields={[['name', 'Module name', 'text', true], ['code', 'Code', 'text'], ['credits', 'Credits', 'number'], ['semester', 'Semester', 'text'], ['lecturer', 'Lecturer', 'text'], ['grade', 'Grade', 'text'], ['notes', 'Notes', 'text']]} />;
}
