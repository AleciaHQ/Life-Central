import { useState, type ChangeEvent, type FormEvent } from 'react';

export type AcademicClass = { id: string; weekday: number; startTime: string; endTime: string; room: string };
export type AcademicModule = { id: string; name: string; code: string; lecturer: string; semester: string; credits: number; grade: string; image?: string; notes?: string; classes: AcademicClass[] };
export type AcademicTask = { id: string; title: string; date: string; done: boolean; priority: string };

type Draft = { name: string; code: string; lecturer: string; semester: string; credits: string; grade: string; image: string; notes: string };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const GRADES: Record<string, number> = { 'A+': 4, A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, D: 1, F: 0 };
const EMPTY: Draft = { name: '', code: '', lecturer: '', semester: 'Semester 1', credits: '3', grade: '', image: '', notes: '' };

export function AcademicsRoom({ modules, updateModules, tasks, onAddTask, onToggleTask, currentGpa, onCurrentGpaChange }: {
  modules: AcademicModule[];
  updateModules: (change: (current: AcademicModule[]) => AcademicModule[]) => void;
  tasks: AcademicTask[];
  onAddTask: () => void;
  onToggleTask: (id: string) => void;
  currentGpa: string;
  onCurrentGpaChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slotModuleId, setSlotModuleId] = useState('');
  const [slotDraft, setSlotDraft] = useState({ weekday: '1', startTime: '09:00', endTime: '10:30', room: '' });
  const [message, setMessage] = useState('');
  const [targetGpa, setTargetGpa] = useState('3.5');

  const graded = modules.filter((module) => module.grade && GRADES[module.grade] !== undefined);
  const totalCredits = graded.reduce((sum, module) => sum + Math.max(0, module.credits || 0), 0);
  const moduleGpa = totalCredits ? graded.reduce((sum, module) => sum + GRADES[module.grade] * Math.max(0, module.credits || 0), 0) / totalCredits : null;
  const enteredGpa = currentGpa.trim() ? Number(currentGpa) : null;
  const displayedGpa = enteredGpa !== null && Number.isFinite(enteredGpa) ? enteredGpa : moduleGpa;
  const completedTasks = tasks.filter((task) => task.done).length;
  const openTasks = tasks.filter((task) => !task.done);

  const openCreate = () => { setDraft(EMPTY); setEditingId(null); setShowForm(true); setMessage(''); };
  const openEdit = (module: AcademicModule) => {
    setDraft({ name: module.name, code: module.code, lecturer: module.lecturer, semester: module.semester, credits: String(module.credits), grade: module.grade, image: module.image || '', notes: module.notes || '' });
    setEditingId(module.id);
    setShowForm(true);
    setMessage('');
  };
  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image canvas unavailable');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      setDraft((current) => ({ ...current, image: canvas.toDataURL('image/jpeg', 0.78) }));
      bitmap.close();
      setMessage('Module image added.');
    } catch {
      setMessage('That image could not be added. Try a JPG or PNG image.');
    }
    event.target.value = '';
  };
  const saveModule = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.code.trim()) return;
    const previous = modules.find((module) => module.id === editingId);
    const item: AcademicModule = {
      id: editingId || 'module-' + Date.now(),
      name: draft.name.trim(),
      code: draft.code.trim().toUpperCase(),
      lecturer: draft.lecturer.trim(),
      semester: draft.semester.trim() || 'Unassigned',
      credits: Math.max(0, Number(draft.credits) || 0),
      grade: draft.grade,
      image: draft.image || undefined,
      notes: draft.notes.trim(),
      classes: previous?.classes || [],
    };
    updateModules((current) => editingId ? current.map((module) => module.id === editingId ? item : module) : [...current, item]);
    setShowForm(false);
    setEditingId(null);
    setDraft(EMPTY);
    setMessage(editingId ? 'Module details updated.' : 'Module added to your academic planner.');
  };
  const addClass = (event: FormEvent) => {
    event.preventDefault();
    const module = modules.find((item) => item.id === slotModuleId);
    if (!module || slotDraft.startTime >= slotDraft.endTime) {
      setMessage('Choose a valid class start and end time.');
      return;
    }
    updateModules((current) => current.map((item) => item.id === module.id ? {
      ...item,
      classes: [...item.classes, { id: 'class-' + Date.now(), weekday: Number(slotDraft.weekday), startTime: slotDraft.startTime, endTime: slotDraft.endTime, room: slotDraft.room.trim() }],
    } : item));
    setSlotModuleId('');
    setSlotDraft({ weekday: '1', startTime: '09:00', endTime: '10:30', room: '' });
    setMessage('Class added to your weekly timetable.');
  };
  const removeModule = (module: AcademicModule) => {
    if (!window.confirm('Remove ' + module.code + ' from your academic planner?')) return;
    updateModules((current) => current.filter((item) => item.id !== module.id));
    setMessage('Module removed.');
  };
  const removeClass = (moduleId: string, classId: string) => updateModules((current) => current.map((module) => module.id === moduleId ? { ...module, classes: module.classes.filter((item) => item.id !== classId) } : module));
  const setGrade = (moduleId: string, grade: string) => updateModules((current) => current.map((module) => module.id === moduleId ? { ...module, grade } : module));

  const classes = modules.flatMap((module) => module.classes.map((item) => ({ ...item, module }))).sort((a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime));

  return (
    <div className="academics-room">
      <section className="page-intro"><div><span className="eyebrow">YOUR EDUCATION JOURNEY</span><h1>Campus life.</h1><p>Your modules, timetable, study milestones and academic progress in one place.</p></div><button className="button button-plum" onClick={openCreate}>＋ Add module</button></section>
      <div className="academic-summary-grid">
        <article><span className="eyebrow">YOUR MODULES</span><strong>{modules.length}</strong><small>Courses in this planner</small></article>
        <article><span className="eyebrow">CLASSES PER WEEK</span><strong>{classes.length}</strong><small>Recurring timetable sessions</small></article>
        <article><span className="eyebrow">OPEN ACADEMIC TASKS</span><strong>{openTasks.length}</strong><small>{completedTasks} completed so far</small></article>
        <article><span className="eyebrow">CURRENT GPA</span><strong>{displayedGpa === null ? '—' : displayedGpa.toFixed(2)}</strong><small>{currentGpa.trim() ? 'Your entered GPA' : totalCredits + ' graded credits'}</small></article>
      </div>

      <section className="panel academic-modules-panel">
        <div className="panel-heading"><div><span className="eyebrow">YOUR COURSE COLLECTION</span><h2>My modules</h2><p className="panel-subtitle">Add the module code, lecturer, class details and a picture to recognise each course.</p></div><button className="button button-soft" onClick={openCreate}>＋ New module</button></div>
        {modules.length ? <div className="academic-module-grid">{modules.map((module) => <article className="academic-module-card" key={module.id}>
          <div className="academic-module-image">{module.image ? <img src={module.image} alt={module.name + ' module cover'}/> : <span>📚<small>Module image</small></span>}<b>{module.code}</b></div>
          <div className="academic-module-body"><span className="eyebrow">{module.semester} · {module.credits} CREDITS</span><h3>{module.name}</h3><p>{module.lecturer || 'Lecturer not added'}</p>{module.notes && <p className="academic-module-notes">{module.notes}</p>}
            <label className="academic-grade">Grade so far<select value={module.grade} onChange={(event) => setGrade(module.id, event.target.value)}><option value="">Not graded yet</option>{Object.keys(GRADES).map((grade) => <option key={grade}>{grade}</option>)}</select></label>
            <div className="academic-class-list">{module.classes.length ? module.classes.map((item) => <div key={item.id}><span>{DAYS[item.weekday]} · {item.startTime}–{item.endTime}{item.room ? ' · ' + item.room : ''}</span><button onClick={() => removeClass(module.id, item.id)} aria-label="Remove class">×</button></div>) : <small>No weekly class time added yet.</small>}</div>
            <div className="academic-module-actions"><button onClick={() => { setSlotModuleId(module.id); setMessage(''); }}>＋ Add class time</button><button onClick={() => openEdit(module)}>Edit</button><button onClick={() => removeModule(module)}>Remove</button></div>
          </div>
        </article>)}</div> : <div className="empty-state"><span>🎓</span><strong>Your course shelf is ready.</strong><p>Add your first module. You can attach its image and timetable details when you create it.</p><button className="button button-plum" onClick={openCreate}>Add your first module</button></div>}
      </section>

      <section className="panel academic-timetable-panel">
        <div className="panel-heading"><div><span className="eyebrow">REPEATS EACH WEEK</span><h2>My class timetable</h2><p className="panel-subtitle">Class times you add to a module appear here and in your calendar’s Day view.</p></div><span className="round-soft-icon">▦</span></div>
        {classes.length ? <div className="academic-week-grid">{DAYS.slice(1).concat(DAYS[0]).map((day) => {
          const weekday = DAYS.indexOf(day);
          const items = classes.filter((item) => item.weekday === weekday);
          return <article key={day}><span className="eyebrow">{day.toUpperCase()}</span>{items.length ? items.map((item) => <div className="academic-week-class" key={item.id}><strong>{item.module.code}</strong><b>{item.startTime}–{item.endTime}</b><small>{item.module.name}</small><small>{item.room || 'Room not set'}</small></div>) : <small className="academic-no-class">No classes</small>}</article>;
        })}</div> : <div className="empty-state slim"><span>◷</span><strong>No classes scheduled yet.</strong><p>Add a recurring class time to one of your modules.</p></div>}
        <div className="academic-add-class">
          <h3>Add a timetable entry</h3>
          <form onSubmit={addClass}>
            <label>Module<select required value={slotModuleId} onChange={(event) => setSlotModuleId(event.target.value)}><option value="">Choose a module</option>{modules.map((module) => <option value={module.id} key={module.id}>{module.code} · {module.name}</option>)}</select></label>
            <label>Day<select value={slotDraft.weekday} onChange={(event) => setSlotDraft({ ...slotDraft, weekday: event.target.value })}>{DAYS.map((day, index) => <option value={index} key={day}>{day}</option>)}</select></label>
            <label>Starts<input type="time" required value={slotDraft.startTime} onChange={(event) => setSlotDraft({ ...slotDraft, startTime: event.target.value })}/></label>
            <label>Ends<input type="time" required value={slotDraft.endTime} onChange={(event) => setSlotDraft({ ...slotDraft, endTime: event.target.value })}/></label>
            <label>Room<input value={slotDraft.room} onChange={(event) => setSlotDraft({ ...slotDraft, room: event.target.value })} placeholder="e.g. Lab 2"/></label>
            <button className="button button-plum" disabled={!modules.length}>Add class</button>
          </form>
        </div>
      </section>

      <section className="panel academic-gpa-panel"><div className="panel-heading"><div><span className="eyebrow">ACADEMIC PERFORMANCE</span><h2>GPA tracker</h2><p className="panel-subtitle">Enter your existing GPA below. Grades on your module cards also calculate a separate module average.</p></div><span className="academic-gpa-value">{displayedGpa === null ? '—' : displayedGpa.toFixed(2)}</span></div><div className="academic-gpa-bottom"><label>Current GPA (out of 4.0)<input type="number" step="0.01" min={0} max={4} value={currentGpa} onChange={(event) => onCurrentGpaChange(event.target.value)} placeholder="e.g. 3.25"/></label><label>Target GPA<input type="number" step="0.01" min={0} max={4} value={targetGpa} onChange={(event) => setTargetGpa(event.target.value)}/></label><p>{moduleGpa === null ? 'Your module-grade average will appear here as you add grades.' : 'Calculated module average: ' + moduleGpa.toFixed(2) + '. '}{displayedGpa === null ? 'Enter your current GPA to track where you are starting.' : displayedGpa >= Number(targetGpa) ? 'You are currently at or above your target.' : 'Your target is ' + targetGpa + '. Keep building your module results one assessment at a time.'}</p></div></section>

      <section className="panel academic-task-panel"><div className="panel-heading"><div><span className="eyebrow">ASSIGNMENTS & DEADLINES</span><h2>Academic task list</h2></div><button className="button button-soft" onClick={onAddTask}>＋ Add academic task</button></div>
        {tasks.length ? <div className="academic-task-list">{tasks.slice().sort((a, b) => a.date.localeCompare(b.date)).map((task) => <div className={task.done ? 'academic-task-row done' : 'academic-task-row'} key={task.id}><button className={task.done ? 'academic-task-check checked' : 'academic-task-check'} onClick={() => onToggleTask(task.id)}>{task.done ? '✓' : ''}</button><div><strong>{task.title}</strong><small>{task.date} · {task.priority} priority</small></div><span>{task.done ? 'Completed' : 'Upcoming'}</span></div>)}</div> : <div className="empty-state slim"><span>✎</span><strong>No academic tasks yet.</strong><p>Add an assignment, exam or study milestone and it will also show in your Calendar.</p></div>}
      </section>

      {showForm && <div className="academic-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><form className="academic-module-modal" onSubmit={saveModule}><div className="rr-modal-heading"><div><span className="eyebrow">YOUR COURSE DETAILS</span><h2>{editingId ? 'Edit module' : 'Add a module'}</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)}>×</button></div>
        <div className="academic-form-grid"><label>Module name<input autoFocus required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Database Management"/></label><label>Module code<input required value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.target.value })} placeholder="e.g. INFO 2101"/></label><label>Lecturer<input value={draft.lecturer} onChange={(event) => setDraft({ ...draft, lecturer: event.target.value })} placeholder="Lecturer's name"/></label><label>Semester<input value={draft.semester} onChange={(event) => setDraft({ ...draft, semester: event.target.value })} placeholder="Semester 1"/></label><label>Credits<input type="number" min={0} max={30} value={draft.credits} onChange={(event) => setDraft({ ...draft, credits: event.target.value })}/></label><label className="academic-image-upload">Module image<input type="file" accept="image/*" onChange={uploadImage}/><small>Upload a photo or course image. It will be resized before saving.</small></label><label className="academic-form-wide">Module notes<textarea rows={3} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} placeholder="Add a short note about this module…"/></label></div>
        {draft.image && <div className="academic-image-preview"><img src={draft.image} alt="Module preview"/><button type="button" onClick={() => setDraft({ ...draft, image: '' })}>Remove image</button></div>}
        {message && <p className="helper-text">{message}</p>}
        <div className="rr-modal-actions"><button type="button" className="button button-soft" onClick={() => setShowForm(false)}>Cancel</button><button className="button button-plum">Save module <span>✓</span></button></div></form></div>}
    </div>
  );
}
