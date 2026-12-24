import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  Megaphone,
  Plus,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  apiRequest,
  getSafeHref,
  type ClassInchargeAssignment,
  type HeadAnnouncement,
  type PublishedResult,
  type ResultSubjectEntry,
  type StudentAccount,
  type StudentLeaveRecord,
} from '../../lib/teacherApi';

interface InchargeOverview {
  assignments: ClassInchargeAssignment[];
  students: StudentAccount[];
  results: PublishedResult[];
  leaves: StudentLeaveRecord[];
}

export function ClassInchargePage() {
  const [data, setData] = useState<InchargeOverview | null>(null);
  const [headNotices, setHeadNotices] = useState<HeadAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Result form state
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [examTitle, setExamTitle] = useState('Mid Term Examination 2027');
  const [examTerm, setExamTerm] = useState<'Monthly Test' | 'Mid Term' | 'Final Term' | 'Quiz'>('Mid Term');
  const [remarks, setRemarks] = useState('');
  const [subjects, setSubjects] = useState<ResultSubjectEntry[]>([
    { name: 'English', obtained: 85, total: 100 },
    { name: 'Mathematics', obtained: 80, total: 100 },
    { name: 'Computer Science', obtained: 90, total: 100 },
  ]);
  const [publishing, setPublishing] = useState(false);
  const [leaveNotes, setLeaveNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const [overview, notices] = await Promise.all([
        apiRequest<InchargeOverview>('/incharge/overview'),
        apiRequest<{ announcements: HeadAnnouncement[] }>('/teacher/head-announcements'),
      ]);
      setData(overview);
      setHeadNotices(notices.announcements);
      if (overview.assignments.length > 0 && !selectedAssignmentId) {
        setSelectedAssignmentId(overview.assignments[0].id);
      }
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load Class Incharge panel.');
    } finally {
      setLoading(false);
    }
  }, [selectedAssignmentId]);

  useEffect(() => {
    void load();
  }, [load]);

  const activeAssignment =
    data?.assignments.find((a) => a.id === selectedAssignmentId) || data?.assignments[0] || null;

  const classStudents =
    data?.students.filter(
      (s) =>
        activeAssignment &&
        s.class_id === activeAssignment.class_id &&
        s.section_id === activeAssignment.section_id
    ) || [];

  const handleSelectExistingStudent = (studentId: string) => {
    const found = classStudents.find((s) => s.id === studentId);
    if (found) {
      setStudentName(found.name);
      setRollNumber(found.roll_number);
    }
  };

  const updateSubject = (idx: number, patch: Partial<ResultSubjectEntry>) => {
    setSubjects((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const handlePublishResult = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeAssignment) return;
    setError('');
    setFeedback('');
    setPublishing(true);
    try {
      const res = await apiRequest<{ message: string }>('/incharge/results', {
        method: 'POST',
        body: JSON.stringify({
          student_name: studentName.trim(),
          roll_number: rollNumber.trim(),
          class_id: activeAssignment.class_id,
          section_id: activeAssignment.section_id,
          exam_title: examTitle.trim(),
          exam_term: examTerm,
          subjects,
          remarks: remarks.trim(),
        }),
      });
      setFeedback(res.message);
      setStudentName('');
      setRollNumber('');
      setRemarks('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish result.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteResult = async (id: string) => {
    try {
      await apiRequest(`/incharge/results/${id}`, { method: 'DELETE' });
      setFeedback('Published result deleted.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete result.');
    }
  };

  const handleLeaveDecision = async (id: string, decision: 'Approved' | 'Rejected') => {
    try {
      const res = await apiRequest<{ message: string }>(`/incharge/leaves/${id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision, note: leaveNotes[id] || '' }),
      });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update leave request.');
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-light-on-surface-variant">Loading Class Incharge portal...</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline font-bold text-2xl sm:text-3xl text-light-primary dark:text-white">
          Class Incharge Panel
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400 mt-1">
          Publish official student results (by Name &amp; Roll Number), review student leave requests, and read notices from the School Head.
        </p>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-success">
          {feedback}
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-light-error">
          {error}
        </div>
      )}

      {/* Notices from School Head for Teachers */}
      <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 flex items-center gap-2 font-title text-sm font-semibold text-light-primary dark:text-white">
          <Megaphone className="w-4 h-4 text-light-secondary" aria-hidden="true" />
          <span>Messages from School Head ({headNotices.length})</span>
        </div>
        <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
          {headNotices.length === 0 ? (
            <div className="p-5 text-xs text-light-on-surface-variant dark:text-slate-400">
              No announcements from the School Head right now.
            </div>
          ) : (
            headNotices.map((n) => {
              const href = getSafeHref(n.attachment_url);
              return (
                <div key={n.id} className="p-4 flex flex-col gap-1">
                  <div className="text-xs font-semibold text-light-secondary">
                    {n.category} {n.event_date ? `· ${n.event_date}` : ''}
                  </div>
                  <div className="font-headline font-bold text-base text-light-primary dark:text-white">
                    {n.title}
                  </div>
                  <p className="text-xs text-light-on-surface-variant dark:text-slate-300 leading-relaxed">
                    {n.content}
                  </p>
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-light-primary dark:text-gold-accent hover:underline w-fit"
                    >
                      View Attachment: {n.attachment_name || 'Download'}
                    </a>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {!data || data.assignments.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-10 text-center flex flex-col items-center gap-2">
          <UserCheck className="w-8 h-8 text-light-secondary" aria-hidden="true" />
          <div className="font-title font-semibold text-sm text-light-primary dark:text-white">
            No Class Assigned Yet
          </div>
          <p className="text-xs text-light-on-surface-variant dark:text-slate-400 max-w-md">
            Ask the School Head to assign you as Class Incharge from the Admin Panel → Class Incharges tab. Once assigned, you can publish results and approve student leaves here.
          </p>
        </div>
      ) : (
        <>
          {/* Assigned Class Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-400">
              My Assigned Class(es):
            </span>
            {data.assignments.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelectedAssignmentId(a.id)}
                className={`px-3.5 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                  activeAssignment?.id === a.id
                    ? 'bg-light-primary text-white'
                    : 'bg-white dark:bg-slate-900 border border-light-outline-variant dark:border-slate-700 text-light-primary dark:text-slate-200'
                }`}
              >
                {a.class_name} · {a.section_name}
              </button>
            ))}
          </div>

          {/* Publish Official Result Form */}
          <form
            onSubmit={handlePublishResult}
            className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-light-secondary" aria-hidden="true" />
              <h2 className="font-headline font-bold text-lg text-light-primary dark:text-white">
                Publish Student Result — {activeAssignment?.class_name} ({activeAssignment?.section_name})
              </h2>
            </div>
            <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
              Once published, students can immediately check this result on the public <strong>Results</strong> page by entering their Roll Number, Class, and Section.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {classStudents.length > 0 && (
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    Quick Pick Student
                  </span>
                  <select
                    defaultValue=""
                    onChange={(e) => handleSelectExistingStudent(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="">Select from class...</option>
                    {classStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.roll_number})
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Student Name *
                </span>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Ali Hassan"
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Roll Number *
                </span>
                <input
                  type="text"
                  required
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="e.g. FSD-09A-01"
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm uppercase"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Exam Title *
                </span>
                <input
                  type="text"
                  required
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Term
                </span>
                <select
                  value={examTerm}
                  onChange={(e) =>
                    setExamTerm(e.target.value as 'Monthly Test' | 'Mid Term' | 'Final Term' | 'Quiz')
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  <option value="Monthly Test">Monthly Test</option>
                  <option value="Mid Term">Mid Term</option>
                  <option value="Final Term">Final Term</option>
                  <option value="Quiz">Quiz</option>
                </select>
              </label>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Subject-wise Marks
                </span>
                <button
                  type="button"
                  onClick={() => setSubjects((p) => [...p, { name: '', obtained: 0, total: 100 }])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-light-secondary dark:text-gold-accent hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Subject</span>
                </button>
              </div>
              {subjects.map((sub, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Subject name"
                    value={sub.name}
                    onChange={(e) => updateSubject(idx, { name: e.target.value })}
                    className="col-span-6 px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Obtained"
                    value={sub.obtained}
                    onChange={(e) => updateSubject(idx, { obtained: Number(e.target.value) })}
                    className="col-span-2 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs tabular-nums"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Total"
                    value={sub.total}
                    onChange={(e) => updateSubject(idx, { total: Number(e.target.value) })}
                    className="col-span-2 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label="Remove subject"
                    onClick={() => setSubjects((p) => p.filter((_, i) => i !== idx))}
                    disabled={subjects.length === 1}
                    className="col-span-2 justify-self-end p-1.5 rounded text-light-error hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-end gap-4">
              <label className="flex-1 min-w-[220px] flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Teacher Remarks (optional)
                </span>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Excellent progress, keep it up!"
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
                />
              </label>
              <button
                type="submit"
                disabled={publishing}
                className="px-5 py-2.5 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
              >
                {publishing ? 'Publishing...' : 'Publish Result Live'}
              </button>
            </div>
          </form>

          {/* Student Leave Requests for Class Incharge */}
          <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
              Student Leave Requests ({data.leaves.length})
            </div>
            <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.leaves.length === 0 ? (
                <div className="p-6 text-xs text-light-on-surface-variant dark:text-slate-400">
                  No student leave applications for your class yet.
                </div>
              ) : (
                data.leaves.map((l) => (
                  <div key={l.id} className="p-4 flex flex-col gap-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-light-primary dark:text-white">
                          {l.student_name}
                        </span>{' '}
                        <span className="font-mono text-light-secondary">({l.roll_number})</span>
                        <span className="text-light-on-surface-variant dark:text-slate-400 ml-2 tabular-nums">
                          {l.start_date} to {l.end_date}
                        </span>
                      </div>
                      <span
                        className={`font-semibold ${
                          l.status === 'Approved'
                            ? 'text-success'
                            : l.status === 'Rejected'
                              ? 'text-light-error'
                              : 'text-warning'
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                    <p className="text-light-on-surface dark:text-slate-200">{l.reason}</p>
                    {l.status === 'Pending' ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          placeholder="Reply note..."
                          value={leaveNotes[l.id] || ''}
                          onChange={(e) => setLeaveNotes((p) => ({ ...p, [l.id]: e.target.value }))}
                          className="flex-1 min-w-[180px] px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleLeaveDecision(l.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-success text-white font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLeaveDecision(l.id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-error text-white font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" /> Reject
                        </button>
                      </div>
                    ) : (
                      <div className="text-light-on-surface-variant dark:text-slate-400">
                        Reviewed by <strong>{l.reviewed_by}</strong>
                        {l.reviewer_note ? ` · "${l.reviewer_note}"` : ''}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Published Results History */}
          <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
              Published Results ({data.results.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Exam</th>
                    <th className="py-3 px-4">Marks</th>
                    <th className="py-3 px-4">Grade</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
                  {data.results.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4 font-mono font-semibold text-light-primary dark:text-gold-accent">
                        {r.roll_number}
                      </td>
                      <td className="py-3 px-4 font-semibold">{r.student_name}</td>
                      <td className="py-3 px-4">
                        {r.class_name} · {r.section_name}
                      </td>
                      <td className="py-3 px-4">{r.exam_title}</td>
                      <td className="py-3 px-4 tabular-nums">
                        {r.total_obtained}/{r.total_marks} ({r.percentage}%)
                      </td>
                      <td className="py-3 px-4 font-bold">{r.grade}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteResult(r.id)}
                          className="text-light-error font-semibold hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
