import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, FileText, Paperclip, Trash2, Upload, Video } from 'lucide-react';
import { apiRequest, getSafeHref, readFileAsDataUrl } from '../../lib/teacherApi';

interface ClassItem {
  id: string;
  name: string;
}

interface HomeworkItem {
  id: string;
  class_id: string;
  class_name: string;
  subject: string;
  title: string;
  description: string;
  file: string | null;
  file_name: string | null;
  marks: number;
  due_date: string;
  status: string;
}

export function HomeworkPage() {
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Web Development');
  const [classId, setClassId] = useState('c-9');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 86400_000 * 3).toISOString().slice(0, 10));
  const [marks, setMarks] = useState(20);
  const [fileName, setFileName] = useState('');
  const [fileData, setFileData] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    apiRequest<{ homeworks: HomeworkItem[]; classes: ClassItem[] }>('/homework')
      .then((res) => {
        setHomeworks(res.homeworks);
        setClasses(res.classes);
      })
      .catch(() => {});
  };

  useEffect(load, []);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setFileName(file.name);
    setFileData(dataUrl);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiRequest('/homework', {
        method: 'POST',
        body: JSON.stringify({
          title,
          subject,
          class_id: classId,
          description,
          due_date: dueDate,
          marks,
          fileName: fileName || undefined,
          fileData: fileData || undefined,
        }),
      });
      setTitle('');
      setDescription('');
      setFileName('');
      setFileData('');
      setMessage('Homework published successfully.');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload homework.');
    }
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/homework/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Homework Management
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Assign homework with instructions, due dates, marks, and downloadable attachments.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4"
      >
        <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white">
          Upload New Homework
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
          <input
            type="text"
            placeholder="Homework Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="md:col-span-2 px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option>Web Development</option>
            <option>Computer Science</option>
            <option>Mathematics</option>
            <option>Physics</option>
          </select>
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={2}
          placeholder="Description & submission instructions..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
        />

        <div className="flex flex-wrap items-center gap-3.5">
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="hw-due" className="font-semibold">
              Due Date
            </label>
            <input
              id="hw-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent tabular-nums"
            />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="hw-marks" className="font-semibold">
              Marks
            </label>
            <input
              id="hw-marks"
              type="number"
              min={1}
              max={100}
              value={marks}
              onChange={(e) => setMarks(Number(e.target.value))}
              className="w-20 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent tabular-nums"
            />
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-light-surface dark:hover:bg-slate-800">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{fileName || 'Attach File'}</span>
            <input
              type="file"
              className="sr-only"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.ppt,.pptx,.txt"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
          </label>
          <button
            type="submit"
            className="ml-auto px-5 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer"
          >
            Publish Homework
          </button>
        </div>

        {error && <p className="text-xs text-light-error">{error}</p>}
        {message && (
          <p className="text-xs text-success inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {message}
          </p>
        )}
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {homeworks.map((hw) => {
          const fileUrl = getSafeHref(hw.file);
          return (
            <div
              key={hw.id}
              className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-light-secondary dark:text-gold-accent font-semibold">
                    {hw.subject} · {hw.class_name} · {hw.marks} marks
                  </div>
                  <h3 className="font-title text-base font-semibold text-light-primary dark:text-white mt-0.5">
                    {hw.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Delete homework"
                  onClick={() => handleDelete(hw.id)}
                  className="p-1.5 rounded text-light-outline hover:text-light-error cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-light-on-surface-variant dark:text-slate-300 leading-relaxed">
                {hw.description}
              </p>
              <div className="mt-auto pt-2.5 border-t border-light-outline-variant/40 dark:border-slate-800 flex items-center justify-between text-xs tabular-nums">
                <span className="text-light-on-surface-variant dark:text-slate-400">
                  Due: <strong className="text-light-primary dark:text-white">{hw.due_date}</strong> · {hw.status}
                </span>
                {fileUrl && (
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-light-primary dark:text-gold-accent hover:underline"
                  >
                    <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hw.file_name || 'Attachment'}</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface AssignmentItem {
  id: string;
  class_name: string;
  subject: string;
  title: string;
  description: string;
  file: string | null;
  file_name: string | null;
  deadline: string;
  marks: number;
  submissions: Array<{
    id: string;
    student_name: string;
    roll_number: string;
    file_name: string | null;
    submitted_at: string;
    marks_obtained: number | null;
    feedback: string;
    status: string;
  }>;
}

export function AssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Web Development');
  const [classId, setClassId] = useState('c-10');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState(new Date(Date.now() + 86400_000 * 7).toISOString().slice(0, 10));
  const [marks, setMarks] = useState(50);
  const [fileName, setFileName] = useState('');
  const [fileData, setFileData] = useState('');
  const [gradeDrafts, setGradeDrafts] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  const load = () => {
    apiRequest<{ assignments: AssignmentItem[]; classes: ClassItem[] }>('/assignment')
      .then((res) => {
        setAssignments(res.assignments);
        setClasses(res.classes);
      })
      .catch(() => {});
  };

  useEffect(load, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg('');
    await apiRequest('/assignment', {
      method: 'POST',
      body: JSON.stringify({
        title,
        subject,
        class_id: classId,
        description,
        deadline,
        marks,
        fileName: fileName || undefined,
        fileData: fileData || undefined,
      }),
    });
    setTitle('');
    setDescription('');
    setFileName('');
    setFileData('');
    setMsg('Assignment created.');
    load();
  };

  const handleGrade = async (subId: string) => {
    const score = Number(gradeDrafts[subId]);
    if (Number.isNaN(score)) return;
    await apiRequest(`/assignment-submission/${subId}`, {
      method: 'PUT',
      body: JSON.stringify({ marks_obtained: score, feedback: 'Reviewed by teacher' }),
    });
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Assignments &amp; Submissions
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Create assignments with PDF/image uploads and grade student submissions.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-3.5"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Assignment Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option>Web Development</option>
            <option>Computer Science</option>
          </select>
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={2}
          placeholder="Prompt, rubric, and submission guidelines..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
        />

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1.5">
            <span className="font-semibold">Deadline</span>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent tabular-nums"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="font-semibold">Marks</span>
            <input
              type="number"
              value={marks}
              onChange={(e) => setMarks(Number(e.target.value))}
              className="w-20 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent tabular-nums"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 font-medium cursor-pointer hover:bg-light-surface dark:hover:bg-slate-800">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{fileName || 'PDF / Image Upload'}</span>
            <input
              type="file"
              className="sr-only"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setFileName(f.name);
                setFileData(await readFileAsDataUrl(f));
              }}
            />
          </label>
          <button
            type="submit"
            className="ml-auto px-5 py-2 rounded bg-light-primary text-white font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer"
          >
            Create Assignment
          </button>
        </div>
        {msg && <p className="text-xs text-success">{msg}</p>}
      </form>

      <div className="flex flex-col gap-5">
        {assignments.map((asg) => (
          <div
            key={asg.id}
            className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden"
          >
            <div className="p-5 border-b border-light-outline-variant/40 dark:border-slate-800 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-light-secondary dark:text-gold-accent">
                  {asg.subject} · {asg.class_name} · {asg.marks} marks
                </div>
                <h2 className="font-title text-base font-semibold text-light-primary dark:text-white mt-0.5">
                  {asg.title}
                </h2>
                <p className="text-xs text-light-on-surface-variant dark:text-slate-300 mt-1">
                  {asg.description}
                </p>
              </div>
              <div className="text-xs text-light-on-surface-variant dark:text-slate-400 tabular-nums text-right">
                <div>Deadline: {asg.deadline}</div>
                {asg.file_name && <div className="mt-0.5 font-mono">{asg.file_name}</div>}
              </div>
            </div>

            <div className="p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400 mb-3">
                Student Submissions ({asg.submissions.length})
              </h3>
              {asg.submissions.length === 0 ? (
                <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
                  No submissions yet.
                </p>
              ) : (
                <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800 text-xs">
                  {asg.submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <span className="font-semibold text-light-primary dark:text-white">
                          {sub.student_name}
                        </span>{' '}
                        <span className="font-mono text-light-on-surface-variant dark:text-slate-400">
                          ({sub.roll_number})
                        </span>
                        <div className="text-light-on-surface-variant dark:text-slate-400 mt-0.5 tabular-nums">
                          {sub.file_name} · Submitted {sub.submitted_at} · {sub.status}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {sub.marks_obtained !== null ? (
                          <span className="font-mono font-semibold text-success tabular-nums">
                            {sub.marks_obtained}/{asg.marks}
                          </span>
                        ) : (
                          <>
                            <input
                              type="number"
                              min={0}
                              max={asg.marks}
                              placeholder="Score"
                              value={gradeDrafts[sub.id] || ''}
                              onChange={(e) =>
                                setGradeDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))
                              }
                              className="w-20 px-2 py-1 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => handleGrade(sub.id)}
                              className="px-3 py-1 rounded bg-light-primary text-white font-semibold cursor-pointer"
                            >
                              Grade
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SubjectItem {
  id: string;
  code: string;
  name: string;
  class_name: string;
  description: string;
  syllabus_progress: number;
  meet_link: string;
  zoom_link: string;
}

export function SubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [savedId, setSavedId] = useState<string | null>(null);

  const load = () => {
    apiRequest<{ subjects: SubjectItem[] }>('/subjects')
      .then((res) => setSubjects(res.subjects))
      .catch(() => {});
  };

  useEffect(load, []);

  const updateField = (id: string, field: keyof SubjectItem, value: string | number) => {
    setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleSave = async (sub: SubjectItem) => {
    await apiRequest(`/subject/${sub.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        meet_link: sub.meet_link,
        zoom_link: sub.zoom_link,
        syllabus_progress: sub.syllabus_progress,
      }),
    });
    setSavedId(sub.id);
    window.setTimeout(() => setSavedId(null), 2500);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Subjects &amp; Online Classes
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Manage assigned syllabus progress, Google Meet &amp; Zoom links, and launch Live Classes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {subjects.map((sub) => {
          const safeMeet = getSafeHref(sub.meet_link);
          const safeZoom = getSafeHref(sub.zoom_link);
          return (
            <div
              key={sub.id}
              className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4"
            >
              <div>
                <div className="text-xs font-mono font-semibold text-light-secondary dark:text-gold-accent">
                  {sub.code} · {sub.class_name}
                </div>
                <h2 className="font-headline font-bold text-xl text-light-primary dark:text-white mt-0.5">
                  {sub.name}
                </h2>
                <p className="text-xs text-light-on-surface-variant dark:text-slate-300 mt-1">
                  {sub.description}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold">Syllabus Progress</span>
                  <span className="font-mono tabular-nums">{sub.syllabus_progress}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sub.syllabus_progress}
                  onChange={(e) => updateField(sub.id, 'syllabus_progress', Number(e.target.value))}
                  className="w-full accent-[#0B2447]"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 text-xs">
                <label className="flex flex-col gap-1">
                  <span className="font-semibold">Google Meet Link</span>
                  <input
                    type="url"
                    value={sub.meet_link}
                    onChange={(e) => updateField(sub.id, 'meet_link', e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-semibold">Zoom Link</span>
                  <input
                    type="url"
                    value={sub.zoom_link}
                    onChange={(e) => updateField(sub.id, 'zoom_link', e.target.value)}
                    placeholder="https://zoom.us/j/..."
                    className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant/40 dark:border-slate-800">
                {safeMeet && (
                  <a
                    href={safeMeet}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold"
                  >
                    <Video className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Meet Live</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
                {safeZoom && (
                  <a
                    href={safeZoom}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-semibold text-light-primary dark:text-slate-100"
                  >
                    <Video className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Zoom Live</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleSave(sub)}
                  className="ml-auto px-4 py-1.5 rounded bg-light-primary text-white text-xs font-semibold cursor-pointer"
                >
                  {savedId === sub.id ? 'Saved' : 'Save Links'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
