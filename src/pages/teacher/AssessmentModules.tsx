import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, Video } from 'lucide-react';
import { apiRequest, getSafeHref } from '../../lib/teacherApi';

interface ClassItem {
  id: string;
  name: string;
}

interface StudentBasic {
  id: string;
  roll_number: string;
  name: string;
  class_id: string;
}

function getLetterGrade(pct: number): string {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

export function MarksPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<StudentBasic[]>([]);
  const [classId, setClassId] = useState('c-9');
  const [subject, setSubject] = useState('Web Development');
  const [term, setTerm] = useState<'Mid Term' | 'Final Term' | 'Monthly Test'>('Mid Term');
  const [scores, setScores] = useState<Record<string, number>>({});
  const [savedMsg, setSavedMsg] = useState('');

  const loadMarks = useCallback(async () => {
    const res = await apiRequest<{
      classes: ClassItem[];
      students: StudentBasic[];
      marks: Array<{ student_id: string; marks: number }>;
    }>(
      `/marks?class_id=${encodeURIComponent(classId)}&subject=${encodeURIComponent(
        subject
      )}&term=${encodeURIComponent(term)}`
    );
    setClasses(res.classes);
    const classStudents = res.students.filter((s) => s.class_id === classId);
    setStudents(classStudents);
    const nextScores: Record<string, number> = {};
    classStudents.forEach((s) => {
      const m = res.marks.find((row) => row.student_id === s.id);
      nextScores[s.id] = m ? m.marks : 0;
    });
    setScores(nextScores);
    setSavedMsg('');
  }, [classId, subject, term]);

  useEffect(() => {
    loadMarks();
  }, [loadMarks]);

  const handleSave = async () => {
    const res = await apiRequest<{ message: string }>('/marks', {
      method: 'POST',
      body: JSON.stringify({
        class_id: classId,
        subject,
        term,
        total_marks: 100,
        entries: students.map((s) => ({ student_id: s.id, marks: scores[s.id] ?? 0 })),
      }),
    });
    setSavedMsg(res.message);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
            Marks Management
          </h1>
          <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
            Enter and update Mid Term, Final Term, and Monthly Test scores out of 100.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={term}
            onChange={(e) => setTerm(e.target.value as 'Mid Term' | 'Final Term' | 'Monthly Test')}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option>Mid Term</option>
            <option>Final Term</option>
            <option>Monthly Test</option>
          </select>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option>Web Development</option>
            <option>Computer Science</option>
            <option>Mathematics</option>
            <option>Physics</option>
          </select>
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
          >
            Save Marks
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-success">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 text-xs uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">Roll No.</th>
                <th className="py-3 px-4 font-semibold">Student</th>
                <th className="py-3 px-4 font-semibold text-right">Marks (out of 100)</th>
                <th className="py-3 px-4 font-semibold text-right">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {students.map((s) => {
                const val = scores[s.id] ?? 0;
                return (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                      {s.roll_number}
                    </td>
                    <td className="py-3 px-4 font-semibold text-light-primary dark:text-white whitespace-nowrap">
                      {s.name}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={val}
                        onChange={(e) =>
                          setScores((prev) => ({
                            ...prev,
                            [s.id]: Math.min(100, Math.max(0, Number(e.target.value))),
                          }))
                        }
                        className="w-24 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-right font-mono text-xs tabular-nums"
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-light-secondary dark:text-gold-accent tabular-nums">
                      {getLetterGrade(val)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface TimetableSlot {
  id: string;
  class_name: string;
  section_name: string;
  subject: string;
  day: string;
  start_time: string;
  end_time: string;
  room: string;
  meet_link: string;
  zoom_link: string;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export function TimetablePage() {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  useEffect(() => {
    apiRequest<{ timetable: TimetableSlot[] }>('/timetable')
      .then((res) => setSlots(res.timetable))
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Class Schedule / Timetable
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Your weekly teaching schedule with direct Google Meet and Zoom Live Class links.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {DAYS.map((day) => {
          const daySlots = slots
            .filter((s) => s.day === day)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));
          const isToday = day === todayName;
          return (
            <div
              key={day}
              className={`bg-white dark:bg-slate-900 border rounded-lg overflow-hidden flex flex-col ${
                isToday
                  ? 'border-gold-accent ring-1 ring-gold-accent/40'
                  : 'border-light-outline-variant/60 dark:border-slate-800'
              }`}
            >
              <div
                className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider flex items-center justify-between ${
                  isToday
                    ? 'bg-light-primary text-gold-accent'
                    : 'bg-light-surface dark:bg-slate-800 text-light-primary dark:text-slate-200'
                }`}
              >
                <span>{day}</span>
                {isToday && <span className="text-[10px]">Today</span>}
              </div>
              <div className="p-3 flex flex-col gap-2.5 flex-1">
                {daySlots.length === 0 ? (
                  <p className="text-xs text-light-on-surface-variant dark:text-slate-400 p-2">
                    No classes scheduled.
                  </p>
                ) : (
                  daySlots.map((slot) => {
                    const meetUrl = getSafeHref(slot.meet_link);
                    return (
                      <div
                        key={slot.id}
                        className="p-3 rounded border border-light-outline-variant/50 dark:border-slate-700 bg-light-surface/60 dark:bg-slate-800/50 flex flex-col gap-1.5"
                      >
                        <div className="font-mono text-[11px] font-semibold text-light-secondary dark:text-gold-accent tabular-nums">
                          {slot.start_time} – {slot.end_time}
                        </div>
                        <div className="font-title text-sm font-semibold text-light-primary dark:text-white leading-snug">
                          {slot.subject}
                        </div>
                        <div className="text-xs text-light-on-surface-variant dark:text-slate-400">
                          {slot.class_name} {slot.section_name} · {slot.room}
                        </div>
                        {meetUrl && (
                          <a
                            href={meetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-light-primary dark:text-gold-accent hover:underline"
                          >
                            <Video className="w-3 h-3" aria-hidden="true" />
                            <span>Live Class</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ExamItem {
  id: string;
  class_id: string;
  class_name: string;
  subject: string;
  title: string;
  exam_type: string;
  exam_date: string;
  duration_minutes: number;
  total_marks: number;
  status: string;
  results: Array<{
    id: string;
    student_id: string;
    student_name: string;
    roll_number: string;
    marks_obtained: number;
    grade: string;
    remarks: string;
  }>;
}

export function ExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<StudentBasic[]>([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Web Development');
  const [classId, setClassId] = useState('c-9');
  const [examType, setExamType] = useState<'Test' | 'Quiz' | 'Mid Term' | 'Final Term'>('Quiz');
  const [examDate, setExamDate] = useState(new Date(Date.now() + 86400_000 * 5).toISOString().slice(0, 10));
  const [totalMarks, setTotalMarks] = useState(25);
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [resultDrafts, setResultDrafts] = useState<Record<string, number>>({});

  const load = () => {
    apiRequest<{ exams: ExamItem[]; classes: ClassItem[]; students: StudentBasic[] }>('/exams')
      .then((res) => {
        setExams(res.exams);
        setClasses(res.classes);
        setStudents(res.students);
      })
      .catch(() => {});
  };

  useEffect(load, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/exams', {
      method: 'POST',
      body: JSON.stringify({
        title,
        subject,
        class_id: classId,
        exam_type: examType,
        exam_date: examDate,
        total_marks: totalMarks,
        duration_minutes: examType === 'Quiz' ? 30 : 60,
      }),
    });
    setTitle('');
    load();
  };

  const openEntry = (exam: ExamItem) => {
    setActiveExamId(exam.id);
    const next: Record<string, number> = {};
    students
      .filter((s) => s.class_id === exam.class_id)
      .forEach((s) => {
        const existing = exam.results.find((r) => r.student_id === s.id);
        next[s.id] = existing ? existing.marks_obtained : 0;
      });
    setResultDrafts(next);
  };

  const saveResults = async (exam: ExamItem) => {
    await apiRequest('/exam-results', {
      method: 'POST',
      body: JSON.stringify({
        exam_id: exam.id,
        results: students
          .filter((s) => s.class_id === exam.class_id)
          .map((s) => ({
            student_id: s.id,
            marks_obtained: resultDrafts[s.id] ?? 0,
            remarks: '',
          })),
      }),
    });
    setActiveExamId(null);
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Exams, Tests &amp; Quizzes
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Create tests or quizzes, enter student marks, and review published results.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-center"
      >
        <input
          type="text"
          required
          placeholder="Test or Quiz Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="md:col-span-2 px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
        />
        <select
          value={examType}
          onChange={(e) => setExamType(e.target.value as 'Test' | 'Quiz' | 'Mid Term' | 'Final Term')}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
        >
          <option>Quiz</option>
          <option>Test</option>
          <option>Mid Term</option>
          <option>Final Term</option>
        </select>
        <select
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
        >
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          className="px-2.5 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs tabular-nums"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
        >
          Create
        </button>
        <div className="md:col-span-6 flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-1.5">
            <span className="font-semibold">Subject</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-2.5 py-1 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option>Web Development</option>
              <option>Computer Science</option>
              <option>Mathematics</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5">
            <span className="font-semibold">Total Marks</span>
            <input
              type="number"
              min={5}
              max={200}
              value={totalMarks}
              onChange={(e) => setTotalMarks(Number(e.target.value))}
              className="w-20 px-2.5 py-1 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent tabular-nums"
            />
          </label>
        </div>
      </form>

      <div className="flex flex-col gap-4">
        {exams.map((exam) => (
          <div
            key={exam.id}
            className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-light-secondary dark:text-gold-accent">
                  {exam.exam_type} · {exam.subject} · {exam.class_name}
                </div>
                <h2 className="font-title text-base font-semibold text-light-primary dark:text-white">
                  {exam.title}
                </h2>
                <div className="text-xs text-light-on-surface-variant dark:text-slate-400 tabular-nums mt-0.5">
                  Date: {exam.exam_date} · {exam.duration_minutes} mins · {exam.total_marks} marks ·{' '}
                  {exam.status}
                </div>
              </div>
              <button
                type="button"
                onClick={() => openEntry(exam)}
                className="px-3.5 py-1.5 rounded bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold cursor-pointer"
              >
                {exam.results.length > 0 ? 'Update Marks' : 'Enter Marks'}
              </button>
            </div>

            {activeExamId === exam.id && (
              <div className="pt-3 border-t border-light-outline-variant/40 dark:border-slate-800 flex flex-col gap-2">
                {students
                  .filter((s) => s.class_id === exam.class_id)
                  .map((s) => (
                    <div key={s.id} className="flex items-center justify-between text-xs">
                      <span>
                        <strong className="font-mono">{s.roll_number}</strong> · {s.name}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={exam.total_marks}
                        value={resultDrafts[s.id] ?? 0}
                        onChange={(e) =>
                          setResultDrafts((prev) => ({
                            ...prev,
                            [s.id]: Math.min(exam.total_marks, Math.max(0, Number(e.target.value))),
                          }))
                        }
                        className="w-20 px-2 py-1 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-right font-mono tabular-nums"
                      />
                    </div>
                  ))}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveExamId(null)}
                    className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => saveResults(exam)}
                    className="px-4 py-1.5 rounded bg-light-primary text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Results
                  </button>
                </div>
              </div>
            )}

            {exam.results.length > 0 && activeExamId !== exam.id && (
              <div className="pt-3 border-t border-light-outline-variant/40 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-light-on-surface-variant dark:text-slate-400">
                      <th className="py-1 pr-4">Roll No.</th>
                      <th className="py-1 pr-4">Student</th>
                      <th className="py-1 pr-4 text-right">Score</th>
                      <th className="py-1 text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exam.results.map((r) => (
                      <tr key={r.id}>
                        <td className="py-1 pr-4 font-mono tabular-nums">{r.roll_number}</td>
                        <td className="py-1 pr-4">{r.student_name}</td>
                        <td className="py-1 pr-4 text-right font-mono tabular-nums">
                          {r.marks_obtained}/{exam.total_marks}
                        </td>
                        <td className="py-1 text-right font-semibold text-light-secondary dark:text-gold-accent">
                          {r.grade}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
