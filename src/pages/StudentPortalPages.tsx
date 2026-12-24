import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Calendar,
  CalendarOff,
  ExternalLink,
  LogOut,
  Megaphone,
  Printer,
  Send,
  UserCheck,
} from 'lucide-react';
import { SchoolCrest } from '../components/SchoolCrest';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import {
  getSafeHref,
  setStudentToken,
  studentRequest,
  type HeadAnnouncement,
  type PublishedResult,
  type SchoolClassItem,
  type SchoolSectionItem,
  type StudentAccount,
  type StudentLeaveRecord,
} from '../lib/teacherApi';

export function StudentLoginPage({
  onAuthenticated,
}: {
  onAuthenticated: (student: StudentAccount) => void;
}) {
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [classes, setClasses] = useState<SchoolClassItem[]>([]);
  const [sections, setSections] = useState<SchoolSectionItem[]>([]);

  const [name, setName] = useState('');
  const [rollOrEmail, setRollOrEmail] = useState('');
  const [email, setEmail] = useState('');
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    studentRequest<{ classes: SchoolClassItem[]; sections: SchoolSectionItem[] }>('/classes-sections')
      .then((res) => {
        setClasses(res.classes);
        setSections(res.sections);
        if (res.classes[0]) setClassId(res.classes[0].id);
      })
      .catch(() => {});
  }, []);

  const availableSections = sections.filter((s) => s.class_id === classId);
  useEffect(() => {
    if (!availableSections.some((s) => s.id === sectionId)) {
      setSectionId(availableSections[0]?.id || '');
    }
  }, [classId, availableSections, sectionId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await studentRequest<{ token: string; student: StudentAccount }>(
          '/student/login',
          {
            method: 'POST',
            body: JSON.stringify({
              identifier: rollOrEmail.trim(),
              class_id: classId || undefined,
              section_id: sectionId || undefined,
              password,
            }),
          }
        );
        setStudentToken(res.token);
        onAuthenticated(res.student);
      } else {
        const res = await studentRequest<{ token: string; student: StudentAccount }>(
          '/student/register',
          {
            method: 'POST',
            body: JSON.stringify({
              name: name.trim(),
              roll_number: rollOrEmail.trim(),
              class_id: classId,
              section_id: sectionId,
              email: email.trim() || undefined,
              password,
            }),
          }
        );
        setStudentToken(res.token);
        onAuthenticated(res.student);
      }
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 bg-light-primary overflow-hidden">
      <img
        src={settings.images.campusBuilding}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-15 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B2447]/95 via-[#0B2447]/90 to-[#111827]/95" />

      <div className="relative z-10 w-full max-w-md flex flex-col gap-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-gold-accent w-fit"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to {settings.schoolName}</span>
        </Link>

        <div className="rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-2xl p-7 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-col items-center text-center gap-2">
            <SchoolCrest width={50} height={52} />
            <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white mt-1">
              Student Portal
            </h1>
            <p className="text-xs text-light-on-surface-variant dark:text-slate-300">
              {mode === 'login'
                ? 'Sign in to apply for leave, check holidays, datesheets & results'
                : 'Register your student account to access your personal dashboard'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-light-surface-container dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-md text-xs font-semibold cursor-pointer ${
                mode === 'login' ? 'bg-light-primary text-white' : 'text-light-on-surface-variant dark:text-slate-300'
              }`}
            >
              Student Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-md text-xs font-semibold cursor-pointer ${
                mode === 'register' ? 'bg-light-primary text-white' : 'text-light-on-surface-variant dark:text-slate-300'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
            {mode === 'register' && (
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Full Name *
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                {mode === 'login' ? 'Roll Number or Email *' : 'Roll Number *'}
              </span>
              <input
                type="text"
                required
                value={rollOrEmail}
                onChange={(e) => setRollOrEmail(e.target.value)}
                placeholder="e.g. FSD-09A-12"
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Class {mode === 'register' ? '*' : '(optional)'}
                </span>
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  {mode === 'login' && <option value="">Any Class</option>}
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Section {mode === 'register' ? '*' : '(optional)'}
                </span>
                <select
                  value={sectionId}
                  onChange={(e) => setSectionId(e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  {mode === 'login' && <option value="">Any Section</option>}
                  {availableSections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {mode === 'register' && (
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Email (optional)
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                Password *
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Min 6 characters' : 'Enter your password'}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </label>

            {error && (
              <p role="alert" className="text-xs font-semibold text-light-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-light-secondary-container text-light-on-secondary-container text-sm font-semibold cursor-pointer hover:opacity-90 disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In to Student Dashboard'
                  : 'Create Account & Continue'}
            </button>
          </form>

          <Link
            to="/results"
            className="text-center text-xs font-semibold text-light-primary dark:text-gold-accent hover:underline"
          >
            Just want to check your result by Roll Number? Open Result Checker →
          </Link>
        </div>
      </div>
    </div>
  );
}

interface StudentDashboardData {
  student: StudentAccount;
  incharge: { name: string; teacher_code: string; department: string; email: string } | null;
  announcements: HeadAnnouncement[];
  leaves: StudentLeaveRecord[];
  results: PublishedResult[];
}

export function StudentDashboardPage({ onLogout }: { onLogout: () => void }) {
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [tab, setTab] = useState<'leave' | 'updates' | 'results'>('leave');
  const [sendTo, setSendTo] = useState<'incharge' | 'head' | 'both'>('incharge');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    studentRequest<StudentDashboardData>('/student-portal/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load student dashboard.'));
  }, []);

  useEffect(load, [load]);

  const handleLeaveSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    if (!startDate || !endDate || !reason.trim()) {
      setError('Please select From Date, To Date, and write your leave reason.');
      return;
    }
    setSending(true);
    try {
      const res = await studentRequest<{ message: string }>('/student-portal/leave', {
        method: 'POST',
        body: JSON.stringify({
          send_to: sendTo,
          start_date: startDate,
          end_date: endDate,
          reason: reason.trim(),
        }),
      });
      setStartDate('');
      setEndDate('');
      setReason('');
      setFeedback(res.message);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send leave application.');
    } finally {
      setSending(false);
    }
  };

  const handleLogoutClick = async () => {
    try {
      await studentRequest('/student/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setStudentToken(null);
    onLogout();
    navigate('/student/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-slate-950 text-light-on-surface dark:text-slate-100">
      <header className="sticky top-0 z-30 bg-[#0B2447] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-page-margin h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <SchoolCrest width={34} height={36} />
            <div className="leading-none">
              <div className="font-title text-sm font-semibold tracking-wide uppercase">
                {settings.schoolName}
              </div>
              <div className="text-[10px] text-gold-accent uppercase tracking-widest mt-1">
                Student Dashboard
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogoutClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-page-margin py-8 flex flex-col gap-6">
        {data && (
          <section className="bg-light-primary text-white rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-gold-accent font-semibold">
                Welcome Back
              </span>
              <h1 className="font-headline font-bold text-2xl sm:text-3xl mt-1">
                {data.student.name}
              </h1>
              <p className="text-xs text-white/80 mt-1">
                Roll No: <strong className="font-mono text-gold-accent">{data.student.roll_number}</strong> ·{' '}
                {data.student.class_name} ({data.student.section_name})
              </p>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-xs flex items-center gap-3">
              <UserCheck className="w-5 h-5 text-gold-accent shrink-0" aria-hidden="true" />
              <div>
                <div className="text-white/70">Class Incharge</div>
                <div className="font-semibold">
                  {data.incharge ? `${data.incharge.name} (${data.incharge.teacher_code})` : 'Not Assigned Yet'}
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-light-surface-container dark:bg-slate-800 rounded-md self-start">
          <button
            type="button"
            onClick={() => setTab('leave')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              tab === 'leave' ? 'bg-light-primary text-white' : 'text-light-on-surface-variant dark:text-slate-300'
            }`}
          >
            <CalendarOff className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Apply Leave</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('updates')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              tab === 'updates' ? 'bg-light-primary text-white' : 'text-light-on-surface-variant dark:text-slate-300'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Holidays &amp; Datesheets ({data?.announcements.length ?? 0})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('results')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              tab === 'results' ? 'bg-light-primary text-white' : 'text-light-on-surface-variant dark:text-slate-300'
            }`}
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>My Results ({data?.results.length ?? 0})</span>
          </button>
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

        {tab === 'leave' && data && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleLeaveSubmit}
              className="lg:col-span-5 bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4 h-fit"
            >
              <h2 className="font-headline font-bold text-xl text-light-primary dark:text-white">
                Send Leave Application
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
                Request leave directly from your Class Incharge, the School Head, or both.
              </p>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Send Leave To
                </span>
                <select
                  value={sendTo}
                  onChange={(e) => setSendTo(e.target.value as 'incharge' | 'head' | 'both')}
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  <option value="incharge">Class Incharge Teacher</option>
                  <option value="head">School Head / Principal</option>
                  <option value="both">Both (Incharge &amp; School Head)</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    From Date
                  </span>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    To Date
                  </span>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Reason for Leave
                </span>
                <textarea
                  rows={4}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Write your leave reason clearly..."
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
                />
              </label>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sending ? 'Sending...' : 'Submit Leave Request'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
              <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
                My Leave History ({data.leaves.length})
              </div>
              <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
                {data.leaves.length === 0 ? (
                  <div className="p-8 text-center text-xs text-light-on-surface-variant dark:text-slate-400">
                    You have not submitted any leave applications yet.
                  </div>
                ) : (
                  data.leaves.map((l) => (
                    <div key={l.id} className="p-4 flex flex-col gap-1.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-light-primary dark:text-white tabular-nums">
                          {l.start_date} → {l.end_date} · Sent to {l.send_to.toUpperCase()}
                        </span>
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
                      <p className="text-light-on-surface-variant dark:text-slate-300">{l.reason}</p>
                      {l.reviewed_by && (
                        <div className="text-light-outline">
                          Reply from <strong>{l.reviewed_by}</strong>
                          {l.reviewer_note ? `: "${l.reviewer_note}"` : ''}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'updates' && data && (
          <div className="grid grid-cols-1 gap-4">
            {data.announcements.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-8 text-center text-xs text-light-on-surface-variant">
                No notices published for students yet.
              </div>
            ) : (
              data.announcements.map((a) => {
                const href = getSafeHref(a.attachment_url);
                return (
                  <article
                    key={a.id}
                    className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-2"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-light-secondary font-semibold">
                      <span>{a.category}</span>
                      {a.event_date && (
                        <span className="inline-flex items-center gap-1 text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          {a.event_date}
                        </span>
                      )}
                    </div>
                    <h2 className="font-headline font-bold text-xl text-light-primary dark:text-white">
                      {a.title}
                    </h2>
                    <p className="text-sm text-light-on-surface-variant dark:text-slate-300 leading-relaxed">
                      {a.content}
                    </p>
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-primary dark:text-gold-accent hover:underline w-fit mt-1"
                      >
                        <span>Download {a.attachment_name || 'File'}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}

        {tab === 'results' && data && (
          <div className="flex flex-col gap-5">
            {data.results.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-8 text-center text-xs text-light-on-surface-variant">
                No results published for your Roll Number ({data.student.roll_number}) yet.
              </div>
            ) : (
              data.results.map((r) => (
                <div
                  key={r.id}
                  className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-6 flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant/50 dark:border-slate-800 pb-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
                        {r.exam_term}
                      </div>
                      <h2 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
                        {r.exam_title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Print</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 text-xs uppercase text-light-on-surface-variant">
                          <th className="py-2 pr-4">Subject</th>
                          <th className="py-2 px-4">Obtained</th>
                          <th className="py-2 pl-4">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
                        {r.subjects.map((sub, i) => (
                          <tr key={i}>
                            <td className="py-2 pr-4 font-medium">{sub.name}</td>
                            <td className="py-2 px-4 tabular-nums font-semibold">{sub.obtained}</td>
                            <td className="py-2 pl-4 tabular-nums text-light-on-surface-variant">{sub.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-light-outline-variant/50 dark:border-slate-800 text-sm">
                    <div className="tabular-nums">
                      Total: <strong>{r.total_obtained} / {r.total_marks}</strong> ({r.percentage}%)
                    </div>
                    <div>
                      Grade: <strong className="text-light-primary dark:text-gold-accent">{r.grade}</strong> ·{' '}
                      <strong className={r.status === 'Pass' ? 'text-success' : 'text-light-error'}>
                        {r.status}
                      </strong>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
