import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  ClipboardList,
  ExternalLink,
  FileText,
  Megaphone,
  TestTube2,
  Video,
} from 'lucide-react';
import { apiRequest, getSafeHref, type TeacherProfile } from '../../lib/teacherApi';

interface DashboardData {
  teacher: TeacherProfile;
  summary: {
    totalStudents: number;
    todayClassesCount: number;
    todayAttendance: {
      date: string;
      present: number;
      absent: number;
      late: number;
      leave: number;
      totalMarked: number;
      rate: number;
    };
    pendingHomeworkCount: number;
    upcomingExamsCount: number;
    unreadNotifications: number;
  };
  todayClasses: Array<{
    id: string;
    className: string;
    sectionName: string;
    subject: string;
    day: string;
    start_time: string;
    end_time: string;
    room: string;
    meet_link: string;
    zoom_link: string;
  }>;
  pendingHomeworks: Array<{
    id: string;
    title: string;
    subject: string;
    due_date: string;
    marks: number;
  }>;
  upcomingExams: Array<{
    id: string;
    title: string;
    exam_type: string;
    exam_date: string;
    total_marks: number;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    body: string;
    read: boolean;
  }>;
}

export function DashboardHome() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<DashboardData>('/teacher/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dashboard.'));
  }, []);

  if (error) {
    return (
      <div className="p-6 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-light-error">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-lg bg-white dark:bg-slate-900 border border-light-outline-variant/50 dark:border-slate-800"
          />
        ))}
      </div>
    );
  }

  const now = new Date();
  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const firstWeekday = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const todayDate = now.getDate();

  const kpis = [
    {
      label: "Today's Classes",
      value: data.summary.todayClassesCount,
      sub: `${data.summary.totalStudents} enrolled students`,
      icon: Calendar,
      to: '/teacher/timetable',
    },
    {
      label: "Today's Attendance",
      value: `${data.summary.todayAttendance.rate}%`,
      sub: `${data.summary.todayAttendance.present} present · ${data.summary.todayAttendance.absent} absent`,
      icon: CalendarCheck,
      to: '/teacher/attendance',
    },
    {
      label: 'Pending Homework',
      value: data.summary.pendingHomeworkCount,
      sub: 'Active homework tasks',
      icon: BookOpen,
      to: '/teacher/homework',
    },
    {
      label: 'Upcoming Exams',
      value: data.summary.upcomingExamsCount,
      sub: 'Scheduled tests & quizzes',
      icon: TestTube2,
      to: '/teacher/exams',
    },
  ];

  const quickActions = [
    { label: 'Take Attendance', to: '/teacher/attendance', icon: CalendarCheck },
    { label: 'Upload Homework', to: '/teacher/homework', icon: BookOpen },
    { label: 'Create Assignment', to: '/teacher/assignments', icon: ClipboardList },
    { label: 'Enter Marks', to: '/teacher/marks', icon: FileText },
    { label: 'Send Notice', to: '/teacher/notices', icon: Megaphone },
    { label: 'Live Classes', to: '/teacher/subjects', icon: Video },
  ];

  const firstClassMeet = getSafeHref(data.todayClasses[0]?.meet_link);

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <div className="bg-light-primary text-white rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-gold-accent uppercase tracking-wider">
            {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="font-headline font-bold text-2xl sm:text-3xl mt-1">
            Welcome back, {data.teacher.name}
          </h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            {data.teacher.designation} · {data.teacher.department}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {firstClassMeet && (
            <a
              href={firstClassMeet}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gold-accent text-[#0B2447] text-xs font-semibold uppercase tracking-wide hover:opacity-90 whitespace-nowrap"
            >
              <Video className="w-4 h-4" aria-hidden="true" />
              <span>Start Live Class</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
          <Link
            to="/teacher/attendance"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-white/30 text-white text-xs font-semibold uppercase tracking-wide hover:bg-white/10 whitespace-nowrap"
          >
            <span>Take Attendance</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 hover:border-light-primary/40 dark:hover:border-gold-accent/50 transition-colors flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-400">
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4 text-light-secondary dark:text-gold-accent" aria-hidden="true" />
              </div>
              <div className="font-headline text-3xl font-bold text-light-primary dark:text-white tabular-nums">
                {kpi.value}
              </div>
              <div className="text-xs text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                {kpi.sub}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-light-secondary dark:text-gold-accent mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                to={action.to}
                className="flex flex-col items-center justify-center gap-2 p-3.5 rounded-lg border border-light-outline-variant/50 dark:border-slate-800 bg-light-surface/60 dark:bg-slate-800/50 hover:border-light-primary dark:hover:border-gold-accent text-xs font-semibold text-light-primary dark:text-slate-100 text-center transition-colors"
              >
                <Icon className="w-4 h-4 text-light-secondary dark:text-gold-accent" aria-hidden="true" />
                <span>{action.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Today's Classes + Pending Homework & Exams */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant/50 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-title text-base font-semibold text-light-primary dark:text-white">
                Today&apos;s Classes
              </h2>
              <Link
                to="/teacher/timetable"
                className="text-xs font-semibold text-light-secondary dark:text-gold-accent hover:underline"
              >
                Full Timetable
              </Link>
            </div>
            <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.todayClasses.map((cls) => {
                const meetUrl = getSafeHref(cls.meet_link);
                return (
                  <div
                    key={cls.id}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-light-primary dark:text-white">
                        {cls.subject}{' '}
                        <span className="text-xs font-normal text-light-on-surface-variant dark:text-slate-400">
                          · {cls.className} {cls.sectionName}
                        </span>
                      </div>
                      <div className="text-xs text-light-on-surface-variant dark:text-slate-400 tabular-nums mt-0.5">
                        {cls.start_time} – {cls.end_time} · {cls.room}
                      </div>
                    </div>
                    {meetUrl && (
                      <a
                        href={meetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface dark:bg-slate-800 border border-light-outline-variant/60 dark:border-slate-700 text-xs font-semibold text-light-primary dark:text-gold-accent hover:border-light-primary"
                      >
                        <Video className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Join Live</span>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white">
                  Pending Homework
                </h2>
                <Link to="/teacher/homework" className="text-xs font-semibold text-light-secondary dark:text-gold-accent">
                  Manage
                </Link>
              </div>
              <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
                {data.pendingHomeworks.map((hw) => (
                  <div key={hw.id} className="py-2.5">
                    <div className="text-sm font-medium text-light-primary dark:text-slate-100">
                      {hw.title}
                    </div>
                    <div className="text-xs text-light-on-surface-variant dark:text-slate-400 tabular-nums mt-0.5">
                      {hw.subject} · Due {hw.due_date} · {hw.marks} marks
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white">
                  Upcoming Exams
                </h2>
                <Link to="/teacher/exams" className="text-xs font-semibold text-light-secondary dark:text-gold-accent">
                  Manage
                </Link>
              </div>
              <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
                {data.upcomingExams.map((ex) => (
                  <div key={ex.id} className="py-2.5">
                    <div className="text-sm font-medium text-light-primary dark:text-slate-100">
                      {ex.title}
                    </div>
                    <div className="text-xs text-light-on-surface-variant dark:text-slate-400 tabular-nums mt-0.5">
                      {ex.exam_type} · {ex.exam_date} · {ex.total_marks} marks
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mini Calendar & Notifications */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5">
            <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white mb-3">
              {monthLabel}
            </h2>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-light-on-surface-variant dark:text-slate-400 mb-2">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`blank-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const isToday = day === todayDate;
                return (
                  <div
                    key={day}
                    className={`py-1.5 rounded ${
                      isToday
                        ? 'bg-light-primary text-gold-accent font-bold'
                        : 'text-light-on-surface dark:text-slate-300'
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-light-secondary dark:text-gold-accent" aria-hidden="true" />
              <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white">
                Recent Notifications
              </h2>
            </div>
            <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.notifications.map((n) => (
                <div key={n.id} className="py-2.5 text-xs">
                  <div className="font-semibold text-light-primary dark:text-slate-100">{n.title}</div>
                  <p className="text-light-on-surface-variant dark:text-slate-400 mt-0.5 leading-relaxed">
                    {n.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
