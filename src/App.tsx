import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import type { SavedApplication } from './components/AdmissionsSection';
import { Footer } from './components/Footer';
import { Header, type PortalType } from './components/Header';
import {
  AboutModal,
  ApplicationModal,
  ArticleModal,
  LogoShowcaseModal,
  PortalLoginModal,
  ProgramModal,
  TourModal,
  VideoTourModal,
} from './components/Modals';
import type { NewsEventItem, ProgramInfo } from './data/schoolData';
import { SiteSettingsProvider } from './lib/SiteSettingsContext';
import { WelcomeSplash } from './components/WelcomeSplash';
import {
  getAdminToken,
  getAuthToken,
  getStudentToken,
  setAdminToken,
  setAuthToken,
  setStudentToken,
  type StudentAccount,
  type TeacherProfile,
} from './lib/teacherApi';
import { AdminDashboardPage, AdminLoginPage } from './pages/AdminPortalPage';
import {
  AboutPage,
  AcademicsPage,
  AdmissionsPage,
  CampusLifePage,
  ContactPage,
  HomePage,
  NewsEventsPage,
} from './pages/PublicPages';
import { TeacherApplyPage } from './pages/TeacherApplyPage';
import { TeacherLoginPage } from './pages/TeacherLoginPage';
import { AssignmentsPage, HomeworkPage, SubjectsPage } from './pages/teacher/AcademicsModules';
import { ExamsPage, MarksPage, TimetablePage } from './pages/teacher/AssessmentModules';
import {
  LeavePage,
  MessagesPage,
  NoticesPage,
  ProfilePage,
  ReportsPage,
  ResourcesPage,
  SettingsPage,
} from './pages/teacher/CommsAndAdminModules';
import { DashboardHome } from './pages/teacher/DashboardHome';
import { ClassInchargePage } from './pages/teacher/ClassInchargePage';
import { AttendancePage, StudentsPage } from './pages/teacher/StudentsAndAttendance';
import { TeacherLayout } from './pages/teacher/TeacherLayout';
import { StudentDashboardPage, StudentLoginPage } from './pages/StudentPortalPages';
import { ResultsLookupPage, StudentUpdatesPage } from './pages/StudentUpdatesAndResultsPages';

const STORAGE_APP_KEY = 'fsd_latest_application';
const STORAGE_RSVP_KEY = 'fsd_rsvped_events';
const STORAGE_THEME_KEY = 'fsd_dark_mode';

function loadSavedApplication(): SavedApplication | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_APP_KEY);
    return raw ? (JSON.parse(raw) as SavedApplication) : null;
  } catch {
    return null;
  }
}

function loadRsvps(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_RSVP_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  const navigate = useNavigate();

  // Public modals state
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [logoShowcaseOpen, setLogoShowcaseOpen] = useState(false);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applyInitialProgram, setApplyInitialProgram] = useState<string | undefined>(undefined);
  const [tourModalOpen, setTourModalOpen] = useState(false);
  const [portalModal, setPortalModal] = useState<PortalType | null>(null);
  const [programModal, setProgramModal] = useState<ProgramInfo | 'all' | null>(null);
  const [aboutModalTab, setAboutModalTab] = useState<'mission' | 'calendar' | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<NewsEventItem | null>(null);

  const [savedApplication, setSavedApplication] = useState<SavedApplication | null>(() =>
    loadSavedApplication()
  );
  const [rsvpedEventIds, setRsvpedEventIds] = useState<string[]>(() => loadRsvps());

  // Teacher, Admin & Student portal sessions
  const [teacher, setTeacher] = useState<TeacherProfile | null>(null);
  const [admin, setAdmin] = useState<{ name: string; email: string } | null>(() => {
    try {
      const saved = window.localStorage.getItem('fsd_admin_auth');
      if (saved) {
        setAdminToken(saved);
        return { name: 'Mr. Ahmed Khan', email: 'admin@fsdwebschool.edu' };
      }
    } catch {}
    return null;
  });
  const [student, setStudent] = useState<StudentAccount | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [language, setLanguage] = useState<'en' | 'ur'>('en');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  const handleOpenApply = (programLabel?: string) => {
    setApplyInitialProgram(programLabel);
    setApplyModalOpen(true);
  };

  const handleApplicationSubmitted = (app: SavedApplication) => {
    setSavedApplication(app);
    try {
      window.localStorage.setItem(STORAGE_APP_KEY, JSON.stringify(app));
    } catch {
      // ignore
    }
  };

  const handleToggleRsvp = (eventId: string) => {
    setRsvpedEventIds((prev) => {
      const next = prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId];
      try {
        window.localStorage.setItem(STORAGE_RSVP_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleLogout = () => {
    setAuthToken(null);
    setTeacher(null);
    navigate('/teacher/login', { replace: true });
  };

  const wrapPublic = (content: React.ReactNode) => (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header
        onOpenApply={() => handleOpenApply()}
        onOpenLogoShowcase={() => setLogoShowcaseOpen(true)}
        onOpenPortal={(portal) => {
          if (portal === 'teacher') {
            navigate('/teacher/login');
          } else if (portal === 'student') {
            navigate('/student/login');
          } else {
            setPortalModal(portal);
          }
        }}
      />
      <main className="flex-1">{content}</main>
      <Footer
        onOpenLogoShowcase={() => setLogoShowcaseOpen(true)}
        onOpenPortal={(portal) => {
          if (portal === 'teacher') {
            navigate('/teacher/login');
          } else if (portal === 'student') {
            navigate('/student/login');
          } else {
            setPortalModal(portal);
          }
        }}
        onOpenCalendar={() => setAboutModalTab('calendar')}
      />
    </div>
  );

  const wrapTeacher = (content: React.ReactNode) => {
    if (!teacher || !getAuthToken()) {
      return <Navigate to="/teacher/login" replace />;
    }
    return (
      <TeacherLayout
        teacher={teacher}
        darkMode={darkMode}
        language={language}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'ur' : 'en'))}
        onLogout={handleLogout}
      >
        {content}
      </TeacherLayout>
    );
  };

  return (
    <>
      <WelcomeSplash />
      <ScrollToTop />
      <Routes>
        {/* Multi-page Public Website */}
        <Route
          path="/"
          element={wrapPublic(<HomePage onWatchVideo={() => setVideoModalOpen(true)} />)}
        />
        <Route path="/about" element={wrapPublic(<AboutPage />)} />
        <Route
          path="/academics"
          element={wrapPublic(
            <AcademicsPage
              onSelectProgram={(p) => setProgramModal(p)}
              onApplyForProgram={(label) => handleOpenApply(label)}
            />
          )}
        />
        <Route
          path="/admissions"
          element={wrapPublic(
            <AdmissionsPage
              onApplyNow={() => handleOpenApply()}
              onScheduleTour={() => setTourModalOpen(true)}
              savedApplication={savedApplication}
            />
          )}
        />
        <Route path="/campus-life" element={wrapPublic(<CampusLifePage />)} />
        <Route
          path="/news-events"
          element={wrapPublic(
            <NewsEventsPage
              onSelectArticle={(a) => setSelectedArticle(a)}
              rsvpedEventIds={rsvpedEventIds}
              onToggleRsvp={handleToggleRsvp}
            />
          )}
        />
        <Route path="/student-notices" element={wrapPublic(<StudentUpdatesPage />)} />
        <Route path="/results" element={wrapPublic(<ResultsLookupPage />)} />
        <Route path="/contact" element={wrapPublic(<ContactPage />)} />

        {/* Student Auth & Dashboard */}
        <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
        <Route
          path="/student/login"
          element={
            student && getStudentToken() ? (
              <Navigate to="/student/dashboard" replace />
            ) : (
              <StudentLoginPage onAuthenticated={setStudent} />
            )
          }
        />
        <Route
          path="/student/dashboard"
          element={
            student && getStudentToken() ? (
              <StudentDashboardPage
                onLogout={() => {
                  setStudentToken(null);
                  setStudent(null);
                }}
              />
            ) : (
              <Navigate to="/student/login" replace />
            )
          }
        />

        {/* Teacher Auth & Application */}
        <Route
          path="/teacher/login"
          element={
            teacher && getAuthToken() ? (
              <Navigate to="/teacher/dashboard" replace />
            ) : (
              <TeacherLoginPage
                onAuthenticated={(t) => {
                  setTeacher(t);
                  setLanguage(t.language || 'en');
                }}
              />
            )
          }
        />
        <Route path="/teacher/apply" element={<TeacherApplyPage />} />

        {/* Admin Approval Backend Portal */}
        <Route
          path="/admin"
          element={
            admin && getAdminToken() ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
        <Route path="/admine" element={<Navigate to="/admin" replace />} />
        <Route path="/admine/login" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admine/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="/admin/login"
          element={
            admin && getAdminToken() ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <AdminLoginPage onAuthenticated={setAdmin} />
            )
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            admin && getAdminToken() ? (
              <AdminDashboardPage
                onLogout={() => {
                  try {
                    window.localStorage.removeItem('fsd_admin_auth');
                  } catch {}
                  setAdminToken(null);
                  setAdmin(null);
                }}
              />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />

        {/* Protected Teacher Dashboard Routes */}
        <Route path="/teacher" element={<Navigate to="/teacher/dashboard" replace />} />
        <Route path="/teacher/dashboard" element={wrapTeacher(<DashboardHome />)} />
        <Route path="/teacher/incharge" element={wrapTeacher(<ClassInchargePage />)} />
        <Route path="/teacher/students" element={wrapTeacher(<StudentsPage />)} />
        <Route path="/teacher/attendance" element={wrapTeacher(<AttendancePage />)} />
        <Route path="/teacher/homework" element={wrapTeacher(<HomeworkPage />)} />
        <Route path="/teacher/assignments" element={wrapTeacher(<AssignmentsPage />)} />
        <Route path="/teacher/subjects" element={wrapTeacher(<SubjectsPage />)} />
        <Route path="/teacher/marks" element={wrapTeacher(<MarksPage />)} />
        <Route path="/teacher/timetable" element={wrapTeacher(<TimetablePage />)} />
        <Route path="/teacher/exams" element={wrapTeacher(<ExamsPage />)} />
        <Route path="/teacher/notices" element={wrapTeacher(<NoticesPage />)} />
        <Route path="/teacher/messages" element={wrapTeacher(<MessagesPage />)} />
        <Route path="/teacher/resources" element={wrapTeacher(<ResourcesPage />)} />
        <Route path="/teacher/leave" element={wrapTeacher(<LeavePage />)} />
        <Route path="/teacher/reports" element={wrapTeacher(<ReportsPage />)} />
        <Route
          path="/teacher/profile"
          element={wrapTeacher(
            teacher ? (
              <ProfilePage teacher={teacher} onProfileUpdated={setTeacher} />
            ) : null
          )}
        />
        <Route
          path="/teacher/settings"
          element={wrapTeacher(
            teacher ? (
              <SettingsPage
                teacher={teacher}
                darkMode={darkMode}
                language={language}
                onToggleDarkMode={() => setDarkMode((d) => !d)}
                onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'ur' : 'en'))}
                onProfileUpdated={setTeacher}
                onLogout={handleLogout}
              />
            ) : null
          )}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Public Modals */}
      {videoModalOpen && (
        <VideoTourModal
          onClose={() => setVideoModalOpen(false)}
          onScheduleTour={() => setTourModalOpen(true)}
        />
      )}
      {logoShowcaseOpen && (
        <LogoShowcaseModal
          onClose={() => setLogoShowcaseOpen(false)}
          onGoToAbout={() => navigate('/about')}
        />
      )}
      {applyModalOpen && (
        <ApplicationModal
          initialProgram={applyInitialProgram}
          onSubmitted={handleApplicationSubmitted}
          onClose={() => setApplyModalOpen(false)}
        />
      )}
      {tourModalOpen && <TourModal onClose={() => setTourModalOpen(false)} />}
      {portalModal && (
        <PortalLoginModal
          portal={portalModal}
          onSwitchPortal={(p) => {
            if (p === 'teacher') {
              setPortalModal(null);
              navigate('/teacher/login');
            } else if (p === 'student') {
              setPortalModal(null);
              navigate('/student/login');
            } else {
              setPortalModal(p);
            }
          }}
          onClose={() => setPortalModal(null)}
        />
      )}
      {programModal && (
        <ProgramModal
          program={programModal}
          onSelectProgram={(p) => setProgramModal(p)}
          onApplyForProgram={(label) => handleOpenApply(label)}
          onClose={() => setProgramModal(null)}
        />
      )}
      {aboutModalTab && (
        <AboutModal initialTab={aboutModalTab} onClose={() => setAboutModalTab(null)} />
      )}
      {selectedArticle && (
        <ArticleModal
          item={selectedArticle}
          isRsvped={rsvpedEventIds.includes(selectedArticle.id)}
          onToggleRsvp={handleToggleRsvp}
          onClose={() => setSelectedArticle(null)}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SiteSettingsProvider>
        <AppRoutes />
      </SiteSettingsProvider>
    </BrowserRouter>
  );
}
