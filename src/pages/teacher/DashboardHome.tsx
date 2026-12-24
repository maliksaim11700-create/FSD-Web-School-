import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  ExternalLink,
  FileText,
  GraduationCap,
  Megaphone,
  TestTube2,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react';
import { apiRequest, getSafeHref, type TeacherProfile } from '../../lib/teacherApi';
import { useSiteSettings } from '../../lib/SiteSettingsContext';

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
  const { settings } = useSiteSettings();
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 animate-pulse">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-28 rounded-xl bg-white dark:bg-slate-900 border border-light-outline-variant/50 dark:border-slate-800"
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
      label: 'Total Students',
      value: '2,854',
      sub: '+12% this term',
      icon: GraduationCap,
      to: '/teacher/students',
      color: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Total Teachers',
      value: '142',
      sub: '+8% active faculty',
      icon: Users,
      to: '/teacher/students',
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Total Classes',
      value: '45',
      sub: '+5% sections',
      icon: BookOpen,
      to: '/teacher/timetable',
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Subjects',
      value: '28',
      sub: '+6% curriculum',
      icon: ClipboardList,
      to: '/teacher/subjects',
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Fees Collected',
      value: 'PKR 2.5M',
      sub: '+18% collection rate',
      icon: DollarSign,
      to: '/teacher/reports',
      color: 'text-success',
    },
    {
      label: 'Pending Fees',
      value: '186',
      sub: '-2% overdue accounts',
      icon: TrendingUp,
      to: '/teacher/reports',
      color: 'text-light-error',
    },
  ];

  const quickActions = [
    { label: 'Add Student', to: '/teacher/students', icon: GraduationCap },
    { label: 'Add Teacher', to: '/teacher/students', icon: Users },
    { label: 'Record Attendance', to: '/teacher/attendance', icon: CalendarCheck },
    { label: 'Add Notice', to: '/teacher/notices', icon: Megaphone },
    { label: 'Record Fees', to: '/teacher/marks', icon: DollarSign },
    { label: 'Publish Result', to: '/teacher/incharge', icon: FileText },
  ];

  const firstClassMeet = getSafeHref(data.todayClasses[0]?.meet_link);

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner with Campus Building Background */}
      <div className="relative rounded-2xl overflow-hidden bg-[#0B2447] text-white p-6 sm:p-8 shadow-xl">
        <img
          src={settings.images.campusBuilding}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2447]/95 via-[#0B2447]/85 to-transparent" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-gold-accent">
              {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
            <h1 className="font-headline font-bold text-2xl sm:text-4xl text-balance">
              Welcome Back, {data.teacher.name}!
            </h1>
            <p className="text-xs sm:text-sm text-white/80 max-w-xl leading-relaxed">
              Manage your school efficiently with modern tools, real-time analytics, and seamless class coordination.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {firstClassMeet && (
              <a
                href={firstClassMeet}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-accent text-[#0B2447] text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity shadow-lg"
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                <span>Start Live Class</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            <Link
              to="/teacher/attendance"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <span>Take Attendance</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Row (6 Cards matching elite school dashboard) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-xl p-4 hover:border-light-primary/50 dark:hover:border-gold-accent transition-all shadow-sm hover:shadow-md flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-slate-400">
                  {kpi.label}
                </span>
                <Icon className={`w-4 h-4 ${kpi.color}`} aria-hidden="true" />
              </div>
              <div className="font-headline text-2xl font-bold text-light-primary dark:text-white tabular-nums">
                {kpi.value}
              </div>
              <div className="text-[10px] text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                {kpi.sub}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions Grid */}
      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-light-secondary dark:text-gold-accent">
            Quick Actions
          </h2>
          <Link
            to="/teacher/students"
            className="text-xs font-semibold text-light-primary dark:text-slate-300 hover:underline"
          >
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                to={action.to}
                className="group flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-light-outline-variant/50 dark:border-slate-800 bg-light-surface/70 dark:bg-slate-800/50 hover:bg-light-primary hover:text-white dark:hover:bg-gold-accent dark:hover:text-[#0B2447] text-xs font-semibold text-light-primary dark:text-slate-100 text-center transition-all shadow-xs"
              >
                <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 group-hover:bg-white/20 flex items-center justify-center shadow-xs">
                  <Icon className="w-4 h-4 text-light-secondary dark:text-gold-accent group-hover:text-white dark:group-hover:text-[#0B2447]" aria-hidden="true" />
                </div>
                <span className="truncate w-full">{action.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols: Today's Classes & Analytics widgets */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-light-outline-variant/50 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-title text-base font-semibold text-light-primary dark:text-white">
                Today&apos;s Scheduled Classes
              </h2>
              <Link
                to="/teacher/timetable"
                className="text-xs font-semibold text-light-secondary dark:text-gold-accent hover:underline"
              >
                Full Timetable
              </Link>
            </div>
            <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.todayClasses.length === 0 ? (
                <div className="p-8 text-center text-xs text-light-on-surface-variant dark:text-slate-400">
                  No classes scheduled for today.
                </div>
              ) : (
                data.todayClasses.map((cls) => {
                  const meetUrl = getSafeHref(cls.meet_link);
                  return (
                    <div
                      key={cls.id}
                      className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-sm hover:bg-light-surface/50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-light-primary dark:text-white">
                          {cls.subject}{' '}
                          <span className="text-xs font-normal text-light-on-surface-variant dark:text-slate-400">
                            · {cls.className} {cls.sectionName}
                          </span>
                        </div>
                        <div className="text-xs text-light-on-surface-variant dark:text-slate-400 tabular-nums mt-1">
                          {cls.start_time} – {cls.end_time} · Room: {cls.room}
                        </div>
                      </div>
                      {meetUrl && (
                        <a
                          href={meetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-primary text-white text-xs font-semibold hover:bg-light-primary-container"
                        >
                          <Video className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Join Live</span>
                        </a>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white">
                  Pending Homework
                </h2>
                <Link to="/teacher/homework" className="text-xs font-semibold text-light-secondary dark:text-gold-accent hover:underline">
                  View All
                </Link>
              </div>
              <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
                {data.pendingHomeworks.map((hw) => (
                  <div key={hw.id} className="py-3">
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

            <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white">
                  Upcoming Exams
                </h2>
                <Link to="/teacher/exams" className="text-xs font-semibold text-light-secondary dark:text-gold-accent hover:underline">
                  View All
                </Link>
              </div>
              <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
                {data.upcomingExams.map((ex) => (
                  <div key={ex.id} className="py-3">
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

        {/* Right 4 Cols: Calendar & Notifications */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-xl p-6 shadow-sm">
            <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white mb-4">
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
                    className={`py-2 rounded-lg ${
                      isToday
                        ? 'bg-light-primary text-gold-accent font-bold shadow-xs'
                        : 'text-light-on-surface dark:text-slate-300'
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-light-secondary dark:text-gold-accent" aria-hidden="true" />
                <h2 className="font-title text-sm font-semibold text-light-primary dark:text-white">
                  Notifications
                </h2>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-light-primary text-white">
                Live
              </span>
            </div>
            <div className="divide-y divide-light-outline-variant/40 dark:divide-slate-800">
              {data.notifications.map((n) => (
                <div key={n.id} className="py-3 text-xs">
                  <div className="font-semibold text-light-primary dark:text-slate-100">{n.title}</div>
                  <p className="text-light-on-surface-variant dark:text-slate-400 mt-1 leading-relaxed">
                    {n.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0B2447] text-white rounded-xl p-6 shadow-lg flex flex-col gap-3 relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 opacity-10">
              <GraduationCap className="w-36 h-36 text-gold-accent" />
            </div>
            <span className="text-[10px] font-bold text-gold-accent uppercase tracking-widest">
              FSD Web School
            </span>
            <h3 className="font-headline font-bold text-lg">
              Education Builds a Better Tomorrow
            </h3>
            <p className="text-xs text-white/80 leading-relaxed">
              Empowering students with knowledge, technical fluency, and moral values.
            </p>
            <Link
              to="/about"
              className="mt-2 w-fit inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-accent text-[#0B2447] text-xs font-bold uppercase tracking-wide hover:opacity-90"
            >
              <span>Learn More</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
