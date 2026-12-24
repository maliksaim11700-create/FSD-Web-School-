import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Phone, Search, User, X } from 'lucide-react';
import { apiRequest } from '../../lib/teacherApi';

interface StudentSummary {
  id: string;
  roll_number: string;
  name: string;
  email: string;
  gender: string;
  class_id: string;
  class_name: string;
  section_name: string;
  attendance_rate: number;
  average_marks: number;
  grade: string;
  parent: { name: string; phone: string; email: string; occupation: string } | null;
  relationship: string;
}

interface StudentDetailResponse {
  student: {
    id: string;
    roll_number: string;
    name: string;
    email: string;
    gender: string;
    date_of_birth: string;
    address: string;
    class_name: string;
    section_name: string;
    admission_date: string;
  };
  parent: { name: string; phone: string; email: string; occupation: string } | null;
  relationship: string;
  attendanceHistory: Array<{ id: string; date: string; status: string; note?: string }>;
  marksHistory: Array<{ id: string; subject: string; term: string; marks: number; total_marks: number }>;
  submissions: Array<{ id: string; assignmentTitle: string; submitted_at: string; marks_obtained: number | null; status: string }>;
}

interface ClassItem {
  id: string;
  name: string;
}

export function StudentsPage() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [search, setSearch] = useState('');
  const [classId, setClassId] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<StudentDetailResponse | null>(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (classId) qs.set('class_id', classId);
      if (search.trim()) qs.set('search', search.trim());
      const res = await apiRequest<{ students: StudentSummary[]; classes: ClassItem[] }>(
        `/students?${qs.toString()}`
      );
      setStudents(res.students);
      setClasses(res.classes);
    } finally {
      setLoading(false);
    }
  }, [classId, search]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const openProfile = async (id: string) => {
    const res = await apiRequest<StudentDetailResponse>(`/student/${id}`);
    setDetail(res);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
            Student Management
          </h1>
          <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
            View profiles, roll numbers, parent contacts, academic performance, and attendance history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or roll no."
              className="pl-9 pr-3 py-2 rounded-md border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>
          <select
            aria-label="Filter by class"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-light-primary"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 text-xs uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">Roll No.</th>
                <th className="py-3 px-4 font-semibold">Student Name</th>
                <th className="py-3 px-4 font-semibold">Class</th>
                <th className="py-3 px-4 font-semibold">Parent Contact</th>
                <th className="py-3 px-4 font-semibold text-right">Attendance</th>
                <th className="py-3 px-4 font-semibold text-right">Performance</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-light-on-surface-variant">
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-light-on-surface-variant">
                    No matching students found.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id} className="hover:bg-light-surface/60 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-light-primary dark:text-gold-accent whitespace-nowrap">
                      {s.roll_number}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-light-primary dark:text-white">{s.name}</div>
                      <div className="text-xs text-light-on-surface-variant dark:text-slate-400">{s.email}</div>
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      {s.class_name} · {s.section_name}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-medium text-light-on-surface dark:text-slate-200">
                        {s.parent?.name || '—'}
                      </div>
                      <div className="text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                        {s.parent?.phone || ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {s.attendance_rate}%
                    </td>
                    <td className="py-3 px-4 text-right text-xs tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-light-primary dark:text-white">
                        {s.average_marks}%
                      </span>{' '}
                      <span className="text-light-secondary dark:text-gold-accent">({s.grade})</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openProfile(s.id)}
                        className="text-xs font-semibold text-light-primary dark:text-gold-accent hover:underline cursor-pointer whitespace-nowrap"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Profile Drawer */}
      {detail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Student Profile"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetail(null);
          }}
          className="fixed inset-0 z-50 bg-black/60 flex justify-end"
        >
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg h-full overflow-y-auto shadow-2xl border-l border-light-outline-variant/60 dark:border-slate-800 p-6 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-light-outline-variant/50 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-light-primary text-gold-accent flex items-center justify-center">
                  <User className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-headline font-bold text-xl text-light-primary dark:text-white">
                    {detail.student.name}
                  </h2>
                  <p className="text-xs text-light-on-surface-variant dark:text-slate-400 font-mono tabular-nums">
                    {detail.student.roll_number} · {detail.student.class_name}{' '}
                    {detail.student.section_name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close profile"
                onClick={() => setDetail(null)}
                className="p-1.5 rounded hover:bg-light-surface dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-light-on-surface-variant dark:text-slate-400 block">Email</span>
                <span className="font-medium break-all">{detail.student.email}</span>
              </div>
              <div>
                <span className="text-light-on-surface-variant dark:text-slate-400 block">DOB</span>
                <span className="font-medium tabular-nums">{detail.student.date_of_birth}</span>
              </div>
              <div className="col-span-2">
                <span className="text-light-on-surface-variant dark:text-slate-400 block">Address</span>
                <span className="font-medium">{detail.student.address}</span>
              </div>
            </div>

            {detail.parent && (
              <div className="bg-light-surface dark:bg-slate-800/60 border border-light-outline-variant/50 dark:border-slate-700 rounded-md p-4 text-xs">
                <div className="font-semibold text-light-secondary dark:text-gold-accent uppercase tracking-wider mb-1.5">
                  Parent Contact ({detail.relationship})
                </div>
                <div className="font-semibold text-sm text-light-primary dark:text-white">
                  {detail.parent.name}
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-light-on-surface-variant dark:text-slate-300 tabular-nums">
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{detail.parent.phone}</span>
                  <span>·</span>
                  <span>{detail.parent.email}</span>
                </div>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-light-secondary dark:text-gold-accent mb-2">
                Recent Marks
              </h3>
              <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800 border-y border-light-outline-variant/40 dark:border-slate-800 text-xs">
                {detail.marksHistory.map((m) => (
                  <div key={m.id} className="py-2 flex items-center justify-between">
                    <span>
                      {m.subject} · {m.term}
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {m.marks}/{m.total_marks}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-light-secondary dark:text-gold-accent mb-2">
                Attendance History
              </h3>
              <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800 border-y border-light-outline-variant/40 dark:border-slate-800 text-xs">
                {detail.attendanceHistory.slice(0, 10).map((a) => (
                  <div key={a.id} className="py-2 flex items-center justify-between">
                    <span className="font-mono tabular-nums">{a.date}</span>
                    <span
                      className={`font-semibold ${
                        a.status === 'Present'
                          ? 'text-success'
                          : a.status === 'Absent'
                            ? 'text-light-error'
                            : 'text-warning'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type AttStatus = 'Present' | 'Absent' | 'Leave' | 'Late';

export function AttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [classId, setClassId] = useState('c-9');
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<Array<{ id: string; roll_number: string; name: string }>>([]);
  const [statuses, setStatuses] = useState<Record<string, AttStatus>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const loadAttendance = useCallback(async () => {
    const res = await apiRequest<{
      classes: ClassItem[];
      students: Array<{ id: string; roll_number: string; name: string }>;
      records: Array<{ student_id: string; status: AttStatus; note?: string }>;
    }>(`/attendance?date=${encodeURIComponent(date)}&class_id=${encodeURIComponent(classId)}`);
    setClasses(res.classes);
    setStudents(res.students);
    const nextStatuses: Record<string, AttStatus> = {};
    const nextNotes: Record<string, string> = {};
    res.students.forEach((s) => {
      const rec = res.records.find((r) => r.student_id === s.id);
      nextStatuses[s.id] = rec ? rec.status : 'Present';
      nextNotes[s.id] = rec?.note || '';
    });
    setStatuses(nextStatuses);
    setNotes(nextNotes);
    setSavedMsg('');
  }, [date, classId]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const markAll = (status: AttStatus) => {
    const next: Record<string, AttStatus> = {};
    students.forEach((s) => {
      next[s.id] = status;
    });
    setStatuses(next);
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await apiRequest<{ message: string }>('/attendance', {
        method: 'POST',
        body: JSON.stringify({
          date,
          class_id: classId,
          records: students.map((s) => ({
            student_id: s.id,
            status: statuses[s.id] || 'Present',
            note: notes[s.id] || '',
          })),
        }),
      });
      setSavedMsg(res.message);
    } finally {
      setSaving(false);
    }
  };

  const statusButtons: AttStatus[] = ['Present', 'Absent', 'Leave', 'Late'];
  const activeStyle: Record<AttStatus, string> = {
    Present: 'bg-success text-white border-success',
    Absent: 'bg-light-error text-white border-light-error',
    Leave: 'bg-warning text-white border-warning',
    Late: 'bg-light-primary text-gold-accent border-light-primary',
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
            Attendance Register
          </h1>
          <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
            Mark individual or bulk attendance (Present, Absent, Leave, Late).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            aria-label="Attendance date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs tabular-nums"
          />
          <select
            aria-label="Select class"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bulk Controls */}
      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-400 mr-1">
            Bulk Attendance:
          </span>
          {statusButtons.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => markAll(st)}
              className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-semibold hover:bg-light-surface dark:hover:bg-slate-800 cursor-pointer"
            >
              Mark All {st}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Attendance'}
        </button>
      </div>

      {savedMsg && (
        <div
          role="status"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-success w-fit"
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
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
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                    {s.roll_number}
                  </td>
                  <td className="py-3 px-4 font-semibold text-light-primary dark:text-white whitespace-nowrap">
                    {s.name}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      {statusButtons.map((st) => {
                        const isActive = (statuses[s.id] || 'Present') === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setStatuses((prev) => ({ ...prev, [s.id]: st }))
                            }
                            className={`px-2.5 py-1 rounded border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              isActive
                                ? activeStyle[st]
                                : 'border-light-outline-variant/70 dark:border-slate-700 text-light-on-surface-variant dark:text-slate-400 hover:text-light-primary'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="text"
                      value={notes[s.id] || ''}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [s.id]: e.target.value }))}
                      placeholder="Optional note"
                      className="w-full min-w-[160px] px-2.5 py-1.5 rounded border border-light-outline-variant/60 dark:border-slate-700 bg-transparent text-xs"
                    />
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
