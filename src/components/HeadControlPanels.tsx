import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Megaphone,
  Send,
  Trash2,
  Upload,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  adminRequest,
  getSafeHref,
  readFileAsDataUrl,
  type ClassInchargeAssignment,
  type HeadAnnouncement,
  type PublishedResult,
  type SchoolClassItem,
  type SchoolSectionItem,
  type StudentAccount,
  type StudentLeaveRecord,
  type TeacherProfile,
} from '../lib/teacherApi';

export interface HeadOverviewData {
  announcements: HeadAnnouncement[];
  incharges: ClassInchargeAssignment[];
  classes: SchoolClassItem[];
  sections: SchoolSectionItem[];
  teachers: TeacherProfile[];
  studentLeaves: StudentLeaveRecord[];
  publishedResults: PublishedResult[];
  students: StudentAccount[];
}

export function useHeadOverview() {
  const [data, setData] = useState<HeadOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const res = await adminRequest<HeadOverviewData>('/head/overview');
      setData(res);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load School Head data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}

export function HeadAnnouncementsTab({
  data,
  onReload,
}: {
  data: HeadOverviewData;
  onReload: () => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState<'students' | 'teachers' | 'both'>('students');
  const [category, setCategory] = useState<'General' | 'Holiday' | 'Datesheet' | 'Exam' | 'Event'>('Holiday');
  const [eventDate, setEventDate] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileData, setFileData] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 7 * 1024 * 1024) {
      setError('Attachment must be under 7 MB.');
      return;
    }
    try {
      const encoded = await readFileAsDataUrl(file);
      setFileName(file.name);
      setFileData(encoded);
      setError('');
    } catch {
      setError('Could not read attachment.');
    }
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    if (!title.trim() || !content.trim()) {
      setError('Please enter a title and notice message.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await adminRequest<{ message: string }>('/head/announcements', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          audience,
          category,
          event_date: eventDate,
          fileName: fileName || undefined,
          fileData: fileData || undefined,
        }),
      });
      setTitle('');
      setContent('');
      setEventDate('');
      setFileName('');
      setFileData('');
      setFeedback(res.message);
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish notice.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    setFeedback('');
    try {
      await adminRequest(`/head/announcements/${id}`, { method: 'DELETE' });
      setFeedback('Notice removed.');
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete notice.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handlePublish}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4"
      >
        <div className="flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-light-secondary" aria-hidden="true" />
          <h2 className="font-headline font-bold text-lg text-light-primary dark:text-white">
            Send Notice / Update (Holidays, Datesheet, Alerts)
          </h2>
        </div>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Send announcements directly to <strong>Teachers</strong> (shows in Teacher Portal),{' '}
          <strong>Students</strong> (shows on the public Student Updates page &amp; Student Dashboards), or{' '}
          <strong>Both</strong>.
        </p>

        {feedback && (
          <div className="px-3.5 py-2.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-success">
            {feedback}
          </div>
        )}
        {error && (
          <div className="px-3.5 py-2.5 rounded bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-light-error">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">Send To</span>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as 'students' | 'teachers' | 'both')}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="students">Students Only (Updates Page &amp; Portal)</option>
              <option value="teachers">Teachers Only (Teacher Dashboard)</option>
              <option value="both">Both Teachers &amp; Students</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">Category</span>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as 'General' | 'Holiday' | 'Datesheet' | 'Exam' | 'Event')
              }
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="Holiday">Holiday / Chutti</option>
              <option value="Datesheet">Datesheet</option>
              <option value="Exam">Exam Notice</option>
              <option value="Event">Event</option>
              <option value="General">General Announcement</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Effective Date (optional)
            </span>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
            Notice Title
          </span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Tomorrow Holiday Notice / Final Term Datesheet"
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
            Message Details
          </span>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write complete announcement details for teachers or students..."
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-dashed border-light-outline-variant dark:border-slate-700 text-xs font-semibold text-light-primary dark:text-slate-200 cursor-pointer hover:bg-light-surface dark:hover:bg-slate-800">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{fileName ? `Attached: ${fileName}` : 'Attach Datesheet PDF / Image (optional)'}</span>
            <input
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{submitting ? 'Publishing...' : 'Publish Notice'}</span>
          </button>
        </div>
      </form>

      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
          Published Head Notices ({data.announcements.length})
        </div>
        <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
          {data.announcements.length === 0 ? (
            <div className="p-6 text-xs text-light-on-surface-variant dark:text-slate-400">
              No announcements sent yet.
            </div>
          ) : (
            data.announcements.map((a) => {
              const href = getSafeHref(a.attachment_url);
              return (
                <div key={a.id} className="p-4 flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-light-secondary">{a.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-light-primary dark:text-gold-accent uppercase">
                        For: {a.audience === 'both' ? 'Teachers & Students' : a.audience}
                      </span>
                      {a.event_date && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums text-light-on-surface-variant dark:text-slate-400">
                            <Calendar className="w-3 h-3" aria-hidden="true" />
                            {a.event_date}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-headline font-bold text-base text-light-primary dark:text-white">
                      {a.title}
                    </h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-slate-300 leading-relaxed">
                      {a.content}
                    </p>
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary dark:text-gold-accent hover:underline mt-1 w-fit"
                      >
                        <span>{a.attachment_name || 'Open Attachment'}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(a.id)}
                    aria-label={`Delete ${a.title}`}
                    className="p-2 rounded text-light-error hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export function HeadInchargesTab({
  data,
  onReload,
}: {
  data: HeadOverviewData;
  onReload: () => Promise<void>;
}) {
  const [teacherId, setTeacherId] = useState(data.teachers[0]?.id || '');
  const [classId, setClassId] = useState(data.classes[0]?.id || '');
  const [sectionId, setSectionId] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const availableSections = data.sections.filter((s) => s.class_id === classId);
  useEffect(() => {
    if (!availableSections.some((s) => s.id === sectionId)) {
      setSectionId(availableSections[0]?.id || '');
    }
  }, [classId, availableSections, sectionId]);

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSaving(true);
    try {
      const res = await adminRequest<{ message: string }>('/head/incharges', {
        method: 'POST',
        body: JSON.stringify({
          teacher_id: teacherId,
          class_id: classId,
          section_id: sectionId,
        }),
      });
      setFeedback(res.message);
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not assign Class Incharge.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await adminRequest(`/head/incharges/${id}`, { method: 'DELETE' });
      setFeedback('Assignment removed.');
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove assignment.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleAssign}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4"
      >
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-light-secondary" aria-hidden="true" />
          <h2 className="font-headline font-bold text-lg text-light-primary dark:text-white">
            Assign Class Incharge (Teacher → Class &amp; Section)
          </h2>
        </div>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Assigned Class Incharge teachers receive access to publish official results (by Name &amp; Roll Number) and review student leave applications for their class.
        </p>

        {feedback && (
          <div className="px-3.5 py-2.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-success">
            {feedback}
          </div>
        )}
        {error && (
          <div className="px-3.5 py-2.5 rounded bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-light-error">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Select Teacher
            </span>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {data.teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.teacher_code}) — {t.department}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">Class</span>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {data.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">Section</span>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {availableSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-fit inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
        >
          <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{saving ? 'Assigning...' : 'Assign as Class Incharge'}</span>
        </button>
      </form>

      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
          Current Class Incharges ({data.incharges.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Section</th>
                <th className="py-3 px-4">Incharge Teacher</th>
                <th className="py-3 px-4">Teacher ID</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.incharges.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-light-on-surface-variant">
                    No Class Incharge assignments yet.
                  </td>
                </tr>
              ) : (
                data.incharges.map((inc) => (
                  <tr key={inc.id}>
                    <td className="py-3 px-4 font-semibold text-light-primary dark:text-white">
                      {inc.class_name}
                    </td>
                    <td className="py-3 px-4">{inc.section_name}</td>
                    <td className="py-3 px-4 font-semibold">{inc.teacher_name}</td>
                    <td className="py-3 px-4 font-mono tabular-nums">{inc.teacher_code}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemove(inc.id)}
                        className="text-xs font-semibold text-light-error hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function HeadStudentLeavesTab({
  data,
  onReload,
}: {
  data: HeadOverviewData;
  onReload: () => Promise<void>;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const handleDecision = async (id: string, decision: 'Approved' | 'Rejected') => {
    setError('');
    setFeedback('');
    try {
      const res = await adminRequest<{ message: string }>(`/head/leaves/${id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision, note: notes[id] || '' }),
      });
      setFeedback(res.message);
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update leave status.');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
      <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
        Student Leave Requests ({data.studentLeaves.length})
      </div>
      {feedback && (
        <div className="m-4 px-3.5 py-2.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-success">
          {feedback}
        </div>
      )}
      {error && (
        <div className="m-4 px-3.5 py-2.5 rounded bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-light-error">
          {error}
        </div>
      )}
      <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
        {data.studentLeaves.length === 0 ? (
          <div className="p-8 text-center text-xs text-light-on-surface-variant dark:text-slate-400">
            No student leave requests submitted yet.
          </div>
        ) : (
          data.studentLeaves.map((l) => (
            <div key={l.id} className="p-4 flex flex-col gap-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-headline font-bold text-base text-light-primary dark:text-white">
                    {l.student_name}
                  </span>{' '}
                  <span className="font-mono text-light-secondary">({l.roll_number})</span>
                  <div className="text-light-on-surface-variant dark:text-slate-400 mt-0.5">
                    {l.class_name} · {l.section_name} · Sent to:{' '}
                    <strong className="uppercase">{l.send_to}</strong> · Dates:{' '}
                    <span className="tabular-nums">
                      {l.start_date} to {l.end_date}
                    </span>
                  </div>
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
              <p className="text-light-on-surface dark:text-slate-200 leading-relaxed">{l.reason}</p>
              {l.status === 'Pending' ? (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Optional reply note..."
                    value={notes[l.id] || ''}
                    onChange={(e) => setNotes((p) => ({ ...p, [l.id]: e.target.value }))}
                    className="flex-1 min-w-[180px] px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleDecision(l.id, 'Approved')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-success text-white font-semibold cursor-pointer hover:opacity-90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(l.id, 'Rejected')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-error text-white font-semibold cursor-pointer hover:opacity-90"
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Reject
                  </button>
                </div>
              ) : (
                <div className="text-light-on-surface-variant dark:text-slate-400">
                  Reviewed by <strong>{l.reviewed_by || 'Head'}</strong>
                  {l.reviewer_note ? ` · "${l.reviewer_note}"` : ''}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function HeadResultsAndStudentsTab({
  data,
  onReload,
}: {
  data: HeadOverviewData;
  onReload: () => Promise<void>;
}) {
  const [passwords, setPasswords] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const handleSetPassword = async (studentId: string) => {
    setError('');
    setFeedback('');
    const pw = (passwords[studentId] || '').trim();
    if (pw.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    try {
      const res = await adminRequest<{ message: string }>('/head/students/set-password', {
        method: 'POST',
        body: JSON.stringify({ student_id: studentId, password: pw }),
      });
      setPasswords((p) => ({ ...p, [studentId]: '' }));
      setFeedback(res.message);
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to set password.');
    }
  };

  const handleDeleteResult = async (id: string) => {
    setError('');
    setFeedback('');
    try {
      await adminRequest(`/head/results/${id}`, { method: 'DELETE' });
      setFeedback('Published result removed.');
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete result.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {feedback && (
        <div className="px-3.5 py-2.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-success">
          {feedback}
        </div>
      )}
      {error && (
        <div className="px-3.5 py-2.5 rounded bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-light-error">
          {error}
        </div>
      )}

      {/* Published Results Overview */}
      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
          All Published Results ({data.publishedResults.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Class / Section</th>
                <th className="py-3 px-4">Exam</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.publishedResults.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-light-on-surface-variant">
                    No published results yet. Class Incharges publish them from their dashboard.
                  </td>
                </tr>
              ) : (
                data.publishedResults.map((r) => (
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
                        className="text-light-error hover:underline font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manage Student Login Passwords */}
      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 flex items-center gap-2 font-title text-sm font-semibold text-light-primary dark:text-white">
          <KeyRound className="w-4 h-4 text-light-secondary" aria-hidden="true" />
          <span>Student Accounts &amp; Login Passwords ({data.students.length})</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Class / Section</th>
                <th className="py-3 px-4">Login Status</th>
                <th className="py-3 px-4">Set / Reset Password</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.students.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 px-4 font-mono font-semibold text-light-primary dark:text-gold-accent">
                    {s.roll_number}
                  </td>
                  <td className="py-2.5 px-4 font-semibold">{s.name}</td>
                  <td className="py-2.5 px-4">
                    {s.class_name} · {s.section_name}
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={s.has_password ? 'text-success font-semibold' : 'text-warning font-semibold'}>
                      {s.has_password ? 'Ready' : 'No password yet'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        value={passwords[s.id] || ''}
                        onChange={(e) => setPasswords((p) => ({ ...p, [s.id]: e.target.value }))}
                        placeholder="Min 6 chars"
                        className="w-32 px-2.5 py-1 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleSetPassword(s.id)}
                        className="px-2.5 py-1 rounded bg-light-primary text-white font-semibold cursor-pointer hover:bg-light-primary-container"
                      >
                        Save
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
