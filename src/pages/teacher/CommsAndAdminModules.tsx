import { useEffect, useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  LogOut,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  apiRequest,
  getSafeHref,
  readFileAsDataUrl,
  type TeacherProfile,
} from '../../lib/teacherApi';

/* 1. Notices CRUD */
interface NoticeItem {
  id: string;
  title: string;
  content: string;
  audience: 'All' | 'Students' | 'Parents' | 'Grade 9' | 'Grade 10';
  priority: 'Normal' | 'Important';
  updated_at: string;
}

export function NoticesPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState<NoticeItem['audience']>('All');
  const [priority, setPriority] = useState<NoticeItem['priority']>('Normal');

  const load = () => {
    apiRequest<{ notices: NoticeItem[] }>('/notices')
      .then((res) => setNotices(res.notices))
      .catch(() => {});
  };

  useEffect(load, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await apiRequest(`/notice/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify({ title, content, audience, priority }),
      });
    } else {
      await apiRequest('/notice', {
        method: 'POST',
        body: JSON.stringify({ title, content, audience, priority }),
      });
    }
    setEditingId(null);
    setTitle('');
    setContent('');
    setAudience('All');
    setPriority('Normal');
    load();
  };

  const handleEdit = (n: NoticeItem) => {
    setEditingId(n.id);
    setTitle(n.title);
    setContent(n.content);
    setAudience(n.audience);
    setPriority(n.priority);
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/notice/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Notices &amp; Announcements
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Create, edit, and remove notices shared with students and parents.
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
            placeholder="Notice Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value as NoticeItem['audience'])}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option>All</option>
            <option>Students</option>
            <option>Parents</option>
            <option>Grade 9</option>
            <option>Grade 10</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as NoticeItem['priority'])}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option>Normal</option>
            <option>Important</option>
          </select>
        </div>
        <textarea
          rows={3}
          required
          placeholder="Write notice content..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
        />
        <div className="flex justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle('');
                setContent('');
              }}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-slate-700 text-xs cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            className="px-5 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
          >
            {editingId ? 'Update Notice' : 'Publish Notice'}
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-3.5">
        {notices.map((n) => (
          <div
            key={n.id}
            className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-light-secondary dark:text-gold-accent font-semibold">
                  {n.priority} · Audience: {n.audience} · {n.updated_at}
                </div>
                <h2 className="font-title text-base font-semibold text-light-primary dark:text-white mt-0.5">
                  {n.title}
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Edit notice"
                  onClick={() => handleEdit(n)}
                  className="p-1.5 rounded text-light-outline hover:text-light-primary dark:hover:text-gold-accent cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Delete notice"
                  onClick={() => handleDelete(n.id)}
                  className="p-1.5 rounded text-light-outline hover:text-light-error cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-xs text-light-on-surface-variant dark:text-slate-300 leading-relaxed">
              {n.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 2. Messages */
interface MessageItem {
  id: string;
  sender: string;
  sender_role: string;
  receiver: string;
  thread_id: string;
  message: string;
  created_at: string;
}

interface ContactItem {
  thread_id: string;
  name: string;
  role: 'principal' | 'parent' | 'student';
}

export function MessagesPage() {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [activeThread, setActiveThread] = useState('principal-1');
  const [draft, setDraft] = useState('');

  const load = () => {
    apiRequest<{ messages: MessageItem[]; contacts: ContactItem[] }>('/messages')
      .then((res) => {
        setMessages(res.messages);
        setContacts(res.contacts);
      })
      .catch(() => {});
  };

  useEffect(load, []);

  const currentContact = contacts.find((c) => c.thread_id === activeThread) || contacts[0];
  const threadMessages = messages.filter((m) => m.thread_id === activeThread);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !currentContact) return;
    await apiRequest('/message', {
      method: 'POST',
      body: JSON.stringify({
        thread_id: currentContact.thread_id,
        receiver: currentContact.name,
        receiver_role: currentContact.role,
        message: draft.trim(),
      }),
    });
    setDraft('');
    load();
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Messages
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Communicate directly with the Principal, Parents, and Students.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden min-h-[440px]">
        <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-light-outline-variant/50 dark:border-slate-800 divide-y divide-light-outline-variant/40 dark:divide-slate-800">
          {contacts.map((c) => (
            <button
              key={c.thread_id}
              type="button"
              onClick={() => setActiveThread(c.thread_id)}
              className={`w-full text-left px-4 py-3.5 text-xs transition-colors cursor-pointer ${
                c.thread_id === activeThread
                  ? 'bg-light-primary text-white'
                  : 'hover:bg-light-surface dark:hover:bg-slate-800'
              }`}
            >
              <div className="font-semibold">{c.name}</div>
              <div
                className={`capitalize mt-0.5 ${
                  c.thread_id === activeThread
                    ? 'text-gold-accent'
                    : 'text-light-on-surface-variant dark:text-slate-400'
                }`}
              >
                {c.role}
              </div>
            </button>
          ))}
        </aside>

        <div className="md:col-span-8 flex flex-col">
          <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 text-sm font-semibold text-light-primary dark:text-white">
            {currentContact?.name || 'Conversation'}
          </div>

          <div className="flex-1 p-5 flex flex-col gap-3 overflow-y-auto max-h-[340px]">
            {threadMessages.length === 0 ? (
              <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
                No messages yet. Start a conversation below.
              </p>
            ) : (
              threadMessages.map((m) => {
                const isTeacher = m.sender_role === 'teacher';
                return (
                  <div
                    key={m.id}
                    className={`max-w-[82%] rounded-lg px-4 py-2.5 text-xs leading-relaxed ${
                      isTeacher
                        ? 'self-end bg-light-primary text-white'
                        : 'self-start bg-light-surface dark:bg-slate-800 text-light-on-surface dark:text-slate-100'
                    }`}
                  >
                    <div className="font-semibold mb-0.5 opacity-80">{m.sender}</div>
                    <div>{m.message}</div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="p-3 border-t border-light-outline-variant/50 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-white text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* 3. Resources */
interface ResourceItem {
  id: string;
  class_name: string;
  subject: string;
  title: string;
  resource_type: 'PDF' | 'Notes' | 'Video' | 'PPT';
  description: string;
  file: string | null;
  file_name: string | null;
  external_url: string | null;
  created_at: string;
}

export function ResourcesPage() {
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [classes, setClasses] = useState<Array<{ id: string; name: string }>>([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Web Development');
  const [classId, setClassId] = useState('c-9');
  const [resourceType, setResourceType] = useState<ResourceItem['resource_type']>('PDF');
  const [externalUrl, setExternalUrl] = useState('');
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileData, setFileData] = useState('');

  const load = () => {
    apiRequest<{ resources: ResourceItem[]; classes: Array<{ id: string; name: string }> }>('/resources')
      .then((res) => {
        setResources(res.resources);
        setClasses(res.classes);
      })
      .catch(() => {});
  };

  useEffect(load, []);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/resource', {
      method: 'POST',
      body: JSON.stringify({
        title,
        subject,
        class_id: classId,
        resource_type: resourceType,
        description,
        external_url: externalUrl || undefined,
        fileName: fileName || undefined,
        fileData: fileData || undefined,
      }),
    });
    setTitle('');
    setDescription('');
    setExternalUrl('');
    setFileName('');
    setFileData('');
    load();
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/resource/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Learning Resources
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Upload and share PDF guides, classroom Notes, Videos, and PPT slide decks.
        </p>
      </div>

      <form
        onSubmit={handleUpload}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-3.5"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Resource Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
          <select
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value as ResourceItem['resource_type'])}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option>PDF</option>
            <option>Notes</option>
            <option>Video</option>
            <option>PPT</option>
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option>Web Development</option>
            <option>Computer Science</option>
          </select>
          <input
            type="url"
            placeholder="External video/reference URL (optional)"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent"
          />
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 cursor-pointer hover:bg-light-surface dark:hover:bg-slate-800 truncate">
            <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{fileName || 'Upload PDF / PPT / Note'}</span>
            <input
              type="file"
              className="sr-only"
              accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.mp4,.png,.jpg"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setFileName(f.name);
                setFileData(await readFileAsDataUrl(f));
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Short description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
          >
            Upload Resource
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {resources.map((res) => {
          const href = getSafeHref(res.file) || getSafeHref(res.external_url);
          return (
            <div
              key={res.id}
              className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-light-secondary dark:text-gold-accent">
                    {res.resource_type} · {res.subject} · {res.class_name}
                  </div>
                  <h2 className="font-title text-base font-semibold text-light-primary dark:text-white mt-0.5">
                    {res.title}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Delete resource"
                  onClick={() => handleDelete(res.id)}
                  className="p-1.5 rounded text-light-outline hover:text-light-error cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-light-on-surface-variant dark:text-slate-300 leading-relaxed">
                {res.description}
              </p>
              <div className="mt-auto pt-2 border-t border-light-outline-variant/40 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                  {res.file_name || 'Link resource'} · {res.created_at}
                </span>
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-light-primary dark:text-gold-accent hover:underline"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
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

/* 4. Leave Management */
interface LeaveItem {
  id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approved_by: string | null;
}

export function LeavePage() {
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [leaveType, setLeaveType] = useState<'Sick Leave' | 'Casual Leave' | 'Academic Duty' | 'Emergency'>('Casual Leave');
  const [startDate, setStartDate] = useState(new Date(Date.now() + 86400_000 * 3).toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date(Date.now() + 86400_000 * 3).toISOString().slice(0, 10));
  const [reason, setReason] = useState('');

  const load = () => {
    apiRequest<{ leaves: LeaveItem[] }>('/leaves')
      .then((res) => setLeaves(res.leaves))
      .catch(() => {});
  };

  useEffect(load, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/leave', {
      method: 'POST',
      body: JSON.stringify({ leave_type: leaveType, start_date: startDate, end_date: endDate, reason }),
    });
    setReason('');
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Leave Management
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Submit leave requests and track approval status from the Principal office.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 grid grid-cols-1 md:grid-cols-4 gap-3.5"
      >
        <select
          value={leaveType}
          onChange={(e) => setLeaveType(e.target.value as typeof leaveType)}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
        >
          <option>Casual Leave</option>
          <option>Sick Leave</option>
          <option>Academic Duty</option>
          <option>Emergency</option>
        </select>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs tabular-nums"
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-xs tabular-nums"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
        >
          Apply Leave
        </button>
        <textarea
          rows={2}
          required
          placeholder="Reason for leave & substitute plan..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="md:col-span-4 px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
        />
      </form>

      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Dates</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Approved By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {leaves.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 px-4 font-semibold whitespace-nowrap">{l.leave_type}</td>
                  <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                    {l.start_date} → {l.end_date}
                  </td>
                  <td className="py-3 px-4 max-w-xs">{l.reason}</td>
                  <td
                    className={`py-3 px-4 font-semibold ${
                      l.status === 'Approved'
                        ? 'text-success'
                        : l.status === 'Rejected'
                          ? 'text-light-error'
                          : 'text-warning'
                    }`}
                  >
                    {l.status}
                  </td>
                  <td className="py-3 px-4">{l.approved_by || 'Pending Review'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* 5. Reports */
interface ReportsData {
  attendanceReport: Array<{ date: string; Present: number; Late: number; Leave: number; Absent: number }>;
  resultReport: Array<{ subject: string; Average: number; 'Mid Term': number; 'Monthly Test': number }>;
  homeworkReport: Array<{ title: string; class_name: string; subject: string; due_date: string; marks: number; status: string }>;
  performanceReport: Array<{ name: string; roll_number: string; class_name: string; average: number; attendance: number; grade: string }>;
}

export function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);

  useEffect(() => {
    apiRequest<ReportsData>('/reports')
      .then(setData)
      .catch(() => {});
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const header = 'Roll Number,Student Name,Class,Average %,Attendance %,Grade\n';
    const rows = data.performanceReport
      .map((r) => `${r.roll_number},"${r.name}",${r.class_name},${r.average},${r.attendance},${r.grade}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fsd_web_school_performance_report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!data) {
    return <div className="text-xs text-light-on-surface-variant">Loading analytics reports...</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
            Academic &amp; Attendance Reports
          </h1>
          <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
            Visual insights covering Attendance, Results, Homework, and Student Performance.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5">
          <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white mb-4">
            Attendance Report (Recent Days)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.attendanceReport}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Present" fill="#15803D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Late" fill="#F4B41A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Leave" fill="#0B2447" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Absent" fill="#BA1A1A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5">
          <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white mb-4">
            Result Report by Subject
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.resultReport}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="subject" fontSize={11} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Mid Term" fill="#0B2447" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Monthly Test" fill="#F4B41A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
          Student Performance Report
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                <th className="py-2.5 px-4">Roll No.</th>
                <th className="py-2.5 px-4">Student</th>
                <th className="py-2.5 px-4">Class</th>
                <th className="py-2.5 px-4 text-right">Attendance</th>
                <th className="py-2.5 px-4 text-right">Avg Marks</th>
                <th className="py-2.5 px-4 text-right">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.performanceReport.map((r) => (
                <tr key={r.roll_number}>
                  <td className="py-2.5 px-4 font-mono tabular-nums">{r.roll_number}</td>
                  <td className="py-2.5 px-4 font-semibold">{r.name}</td>
                  <td className="py-2.5 px-4">{r.class_name}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{r.attendance}%</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{r.average}%</td>
                  <td className="py-2.5 px-4 text-right font-semibold text-light-secondary dark:text-gold-accent">
                    {r.grade}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant/50 dark:border-slate-800 font-title text-sm font-semibold text-light-primary dark:text-white">
          Homework Report
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-outline-variant/60 dark:border-slate-800 uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                <th className="py-2.5 px-4">Title</th>
                <th className="py-2.5 px-4">Subject</th>
                <th className="py-2.5 px-4">Class</th>
                <th className="py-2.5 px-4">Due Date</th>
                <th className="py-2.5 px-4 text-right">Marks</th>
                <th className="py-2.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.homeworkReport.map((h) => (
                <tr key={h.title + h.due_date}>
                  <td className="py-2.5 px-4 font-semibold">{h.title}</td>
                  <td className="py-2.5 px-4">{h.subject}</td>
                  <td className="py-2.5 px-4">{h.class_name}</td>
                  <td className="py-2.5 px-4 font-mono tabular-nums">{h.due_date}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{h.marks}</td>
                  <td className="py-2.5 px-4 text-right">{h.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* 6. Profile */
export function ProfilePage({
  teacher,
  onProfileUpdated,
}: {
  teacher: TeacherProfile;
  onProfileUpdated: (t: TeacherProfile) => void;
}) {
  const [name, setName] = useState(teacher.name);
  const [phone, setPhone] = useState(teacher.phone);
  const [department, setDepartment] = useState(teacher.department);
  const [designation, setDesignation] = useState(teacher.designation);
  const [qualification, setQualification] = useState(teacher.qualification);
  const [bio, setBio] = useState(teacher.bio);
  const [msg, setMsg] = useState('');
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const res = await apiRequest<{ profile: TeacherProfile; message: string }>('/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, phone, department, designation, qualification, bio }),
    });
    onProfileUpdated(res.profile);
    setMsg(res.message);
  };

  const handlePictureUpload = async (file: File | undefined) => {
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    const res = await apiRequest<{ profile: TeacherProfile }>('/profile', {
      method: 'PUT',
      body: JSON.stringify({ avatarFileName: file.name, avatarData: dataUrl }),
    });
    onProfileUpdated(res.profile);
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwErr('');
    setPwMsg('');
    try {
      const res = await apiRequest<{ message: string }>('/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      });
      setPwMsg(res.message);
      setPwCurrent('');
      setPwNew('');
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : 'Unable to change password.');
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Teacher Profile
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Update your faculty details, upload a profile photo, or change your password.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-6 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-light-outline-variant/40 dark:border-slate-800">
          {teacher.avatar_url ? (
            <img
              src={teacher.avatar_url}
              alt={teacher.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-gold-accent"
            />
          ) : (
            <span className="w-16 h-16 rounded-full bg-light-primary text-gold-accent font-headline font-bold text-2xl flex items-center justify-center">
              {teacher.name.charAt(0)}
            </span>
          )}
          <div>
            <div className="font-title font-semibold text-base text-light-primary dark:text-white">
              {teacher.name}
            </div>
            <div className="text-xs text-light-on-surface-variant dark:text-slate-400 font-mono">
              {teacher.teacher_code} · {teacher.email}
            </div>
            <label className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-light-secondary dark:text-gold-accent cursor-pointer hover:underline">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upload Picture</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => handlePictureUpload(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <label className="flex flex-col gap-1">
            <span className="font-semibold">Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-semibold">Phone</span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-semibold">Department</span>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-semibold">Designation</span>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="font-semibold">Qualification</span>
            <input
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="font-semibold">Short Bio</span>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
        </div>

        <div className="flex items-center justify-between">
          {msg ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
              <CheckCircle2 className="w-4 h-4" />
              {msg}
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-5 py-2 rounded bg-light-primary text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
          >
            Save Profile
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordChange}
        className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-6 flex flex-col gap-3.5"
      >
        <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white">
          Change Password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <input
            type="password"
            placeholder="Current Password"
            value={pwCurrent}
            onChange={(e) => setPwCurrent(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
          <input
            type="password"
            placeholder="New Password (min 6 chars)"
            value={pwNew}
            onChange={(e) => setPwNew(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
        </div>
        {pwErr && <p className="text-xs text-light-error">{pwErr}</p>}
        {pwMsg && <p className="text-xs text-success">{pwMsg}</p>}
        <button
          type="submit"
          className="w-fit px-5 py-2 rounded bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold uppercase tracking-wide cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}

/* 7. Settings */
export function SettingsPage({
  teacher,
  darkMode,
  language,
  onToggleDarkMode,
  onToggleLanguage,
  onProfileUpdated,
  onLogout,
}: {
  teacher: TeacherProfile;
  darkMode: boolean;
  language: 'en' | 'ur';
  onToggleDarkMode: () => void;
  onToggleLanguage: () => void;
  onProfileUpdated: (t: TeacherProfile) => void;
  onLogout: () => void;
}) {
  const [saving2FA, setSaving2FA] = useState(false);

  const toggle2FA = async () => {
    setSaving2FA(true);
    try {
      const res = await apiRequest<{ profile: TeacherProfile }>('/profile', {
        method: 'PUT',
        body: JSON.stringify({ two_factor_enabled: !teacher.two_factor_enabled }),
      });
      onProfileUpdated(res.profile);
    } finally {
      setSaving2FA(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      <div>
        <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
          Settings
        </h1>
        <p className="text-xs text-light-on-surface-variant dark:text-slate-400">
          Customize appearance, language preference, security, and session settings.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg divide-y divide-light-outline-variant/40 dark:divide-slate-800">
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-light-primary dark:text-white">Dark Mode</div>
            <div className="text-xs text-light-on-surface-variant dark:text-slate-400">
              Toggle light or dark workspace theme.
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="px-4 py-2 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            {darkMode ? 'Dark Enabled' : 'Light Enabled'}
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-light-primary dark:text-white">Language</div>
            <div className="text-xs text-light-on-surface-variant dark:text-slate-400">
              Switch sidebar labels between English and Urdu (اردو).
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-4 py-2 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            {language === 'en' ? 'English (Switch to اردو)' : 'اردو (Switch to English)'}
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-light-primary dark:text-white">
              Two-Factor Authentication (2FA)
            </div>
            <div className="text-xs text-light-on-surface-variant dark:text-slate-400">
              Require a 6-digit verification code during Teacher Login.
            </div>
          </div>
          <button
            type="button"
            disabled={saving2FA}
            onClick={toggle2FA}
            className={`px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              teacher.two_factor_enabled
                ? 'bg-success text-white'
                : 'border border-light-outline-variant dark:border-slate-700'
            }`}
          >
            {teacher.two_factor_enabled ? '2FA Enabled' : 'Enable 2FA'}
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-light-error">Sign Out</div>
            <div className="text-xs text-light-on-surface-variant dark:text-slate-400">
              End your active teacher portal session immediately.
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-error text-white text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
