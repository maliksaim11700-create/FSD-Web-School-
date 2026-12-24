import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarOff,
  ClipboardList,
  FileText,
  FolderOpen,
  Home,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Sun,
  TestTube2,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { SchoolCrest } from '../../components/SchoolCrest';
import { useSiteSettings } from '../../lib/SiteSettingsContext';
import { apiRequest, setAuthToken, type TeacherProfile } from '../../lib/teacherApi';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}

const LABELS = {
  en: {
    dashboard: 'Dashboard',
    incharge: 'Class Incharge',
    students: 'Students',
    attendance: 'Attendance',
    homework: 'Homework',
    assignments: 'Assignments',
    subjects: 'Subjects',
    marks: 'Marks',
    timetable: 'Timetable',
    exams: 'Exams',
    notices: 'Notices',
    messages: 'Messages',
    resources: 'Resources',
    leave: 'Leave',
    reports: 'Reports',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Logout',
  },
  ur: {
    dashboard: 'ڈیش بورڈ',
    incharge: 'کلاس انچارج',
    students: 'طلباء',
    attendance: 'حاضری',
    homework: 'ہوم ورک',
    assignments: 'اسائنمنٹس',
    subjects: 'مضامین',
    marks: 'نمبر',
    timetable: 'ٹائم ٹیبل',
    exams: 'امتحانات',
    notices: 'نوٹسز',
    messages: 'پیغامات',
    resources: 'وسائل',
    leave: 'چھٹی',
    reports: 'رپورٹس',
    profile: 'پروفائل',
    settings: 'سیٹنگز',
    logout: 'لاگ آؤٹ',
  },
};

export function TeacherLayout({
  teacher,
  darkMode,
  language,
  onToggleDarkMode,
  onToggleLanguage,
  onLogout,
  children,
}: {
  teacher: TeacherProfile;
  darkMode: boolean;
  language: 'en' | 'ur';
  onToggleDarkMode: () => void;
  onToggleLanguage: () => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const { settings } = useSiteSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const t = LABELS[language];

  const menuItems = [
    { path: '/teacher/dashboard', label: t.dashboard, icon: Home },
    { path: '/teacher/incharge', label: t.incharge, icon: UserCheck },
    { path: '/teacher/students', label: t.students, icon: Users },
    { path: '/teacher/attendance', label: t.attendance, icon: CalendarCheck },
    { path: '/teacher/homework', label: t.homework, icon: BookOpen },
    { path: '/teacher/assignments', label: t.assignments, icon: ClipboardList },
    { path: '/teacher/subjects', label: t.subjects, icon: BookMarked },
    { path: '/teacher/marks', label: t.marks, icon: FileText },
    { path: '/teacher/timetable', label: t.timetable, icon: Calendar },
    { path: '/teacher/exams', label: t.exams, icon: TestTube2 },
    { path: '/teacher/notices', label: t.notices, icon: Megaphone },
    { path: '/teacher/messages', label: t.messages, icon: MessageSquare },
    { path: '/teacher/resources', label: t.resources, icon: FolderOpen },
    { path: '/teacher/leave', label: t.leave, icon: CalendarOff },
    { path: '/teacher/reports', label: t.reports, icon: BarChart3 },
    { path: '/teacher/profile', label: t.profile, icon: User },
    { path: '/teacher/settings', label: t.settings, icon: Settings },
  ];

  const currentItem =
    menuItems.find((item) => location.pathname === item.path) || menuItems[0];

  useEffect(() => {
    apiRequest<{ notifications: NotificationItem[] }>('/notifications')
      .then((res) => setNotifications(res.notifications))
      .catch(() => {});
  }, [location.pathname]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    try {
      await apiRequest('/notifications/mark-read', { method: 'PUT' });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  };

  const handleLogoutClick = async () => {
    try {
      await apiRequest('/teacher/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthToken(null);
    onLogout();
    navigate('/teacher/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B2447] dark:bg-slate-900 text-white border-r border-white/10 dark:border-slate-800">
      <div className="px-5 py-4 flex items-center justify-between border-b border-white/10">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <SchoolCrest width={34} height={36} />
          <div className="flex flex-col leading-none min-w-0">
            <span className="font-title text-sm font-semibold tracking-wide truncate uppercase">
              {settings.schoolName}
            </span>
            <span className="text-[10px] text-gold-accent uppercase tracking-widest mt-1">
              Teacher Portal
            </span>
          </div>
        </Link>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 rounded hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-0.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-gold-accent text-[#0B2447] font-semibold'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogoutClick}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium text-white/80 hover:bg-red-500/20 hover:text-red-200 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-slate-950 text-light-on-surface dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSidebarOpen(false);
          }}
        >
          <aside className="w-64 h-full shadow-xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-light-outline-variant/50 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-slate-700 text-light-primary dark:text-slate-200 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-light-on-surface-variant dark:text-slate-400">
                Teacher Portal
              </span>
              <span className="hidden sm:inline text-light-outline-variant dark:text-slate-600">
                /
              </span>
              <span className="font-semibold text-light-primary dark:text-white truncate">
                {currentItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="px-2.5 py-1.5 rounded border border-light-outline-variant/70 dark:border-slate-700 text-xs font-semibold text-light-primary dark:text-slate-200 hover:bg-light-surface dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              {language === 'en' ? 'اردو' : 'EN'}
            </button>

            <button
              type="button"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={onToggleDarkMode}
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant/70 dark:border-slate-700 text-light-primary dark:text-slate-200 hover:bg-light-surface dark:hover:bg-slate-800 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant/70 dark:border-slate-700 text-light-primary dark:text-slate-200 hover:bg-light-surface dark:hover:bg-slate-800 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-light-error text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-900 border border-light-outline-variant/70 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-light-outline-variant/50 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-semibold text-light-primary dark:text-white">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-semibold text-light-secondary dark:text-gold-accent hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-light-outline-variant/40 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-xs text-light-on-surface-variant dark:text-slate-400">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-xs ${
                            n.read ? 'opacity-75' : 'bg-light-surface/70 dark:bg-slate-800/60'
                          }`}
                        >
                          <div className="font-semibold text-light-primary dark:text-white">
                            {n.title}
                          </div>
                          <p className="text-light-on-surface-variant dark:text-slate-300 mt-0.5 leading-relaxed">
                            {n.body}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/teacher/profile"
              className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-light-outline-variant/50 dark:border-slate-700"
            >
              {teacher.avatar_url ? (
                <img
                  src={teacher.avatar_url}
                  alt={teacher.name}
                  className="w-8 h-8 rounded-full object-cover border border-gold-accent"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-light-primary text-gold-accent font-headline font-bold text-sm flex items-center justify-center">
                  {teacher.name.charAt(0)}
                </span>
              )}
              <div className="leading-tight">
                <div className="text-xs font-semibold text-light-primary dark:text-white truncate max-w-[120px]">
                  {teacher.name}
                </div>
                <div className="text-[11px] text-light-on-surface-variant dark:text-slate-400 font-mono tabular-nums">
                  {teacher.teacher_code}
                </div>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
