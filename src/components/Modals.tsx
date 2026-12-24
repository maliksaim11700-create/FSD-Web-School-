import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  LEADERSHIP_TEAM,
  PROGRAMS,
  SCHOOL_CALENDAR,
  type NewsEventItem,
  type ProgramInfo,
} from '../data/schoolData';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import type { SavedApplication } from './AdmissionsSection';
import type { PortalType } from './Header';
import { SchoolCrest } from './SchoolCrest';
import { SmartImage } from './SmartImage';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: ReactNode;
}

function ModalShell({
  title,
  subtitle,
  onClose,
  maxWidthClass = 'max-w-xl',
  children,
}: ModalShellProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = originalOverflow;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-light-primary/80 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        className={`bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg ${maxWidthClass} w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden my-auto`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-light-outline-variant/50 shrink-0">
          <div>
            <h2 className="font-headline font-bold text-xl text-light-primary leading-snug">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-light-on-surface-variant mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-light-surface-container text-light-on-surface shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

const SCHOOL_PROMO_VIDEO = '/assets/aistudio/Promotional_video_for_FSD_School_aeffdb9b_bea56665.mp4';

/* 1. Campus Tour Video Modal */
export function VideoTourModal({
  onClose,
  onScheduleTour,
}: {
  onClose: () => void;
  onScheduleTour: () => void;
}) {
  const { settings } = useSiteSettings();

  return (
    <ModalShell
      title={`${settings.schoolName} — Campus Video`}
      subtitle={`Official promotional video for our ${settings.campusLabel}`}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-md overflow-hidden bg-black aspect-video shadow-inner">
          <video
            src={SCHOOL_PROMO_VIDEO}
            poster={settings.images.campusBuilding}
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="w-full h-full object-contain bg-black"
          >
            Your browser does not support video playback.
          </video>
        </div>

        <div className="pt-2 border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-light-on-surface-variant">
            Prefer to visit in person? Book a private campus tour with Admissions.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onScheduleTour();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Schedule a Tour</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 1b. Logo Double-Click Showcase Modal (Large Logo + Short About + Promo Video) */
export function LogoShowcaseModal({
  onClose,
  onGoToAbout,
}: {
  onClose: () => void;
  onGoToAbout: () => void;
}) {
  const { settings } = useSiteSettings();

  return (
    <ModalShell
      title={settings.schoolName}
      subtitle={`${settings.campusLabel} · Established 1998`}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-5">
        {/* Large Logo + Short About */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 bg-light-surface border border-light-outline-variant/60 rounded-lg p-5">
          <div className="w-24 h-24 rounded-xl bg-[#0B2447] flex items-center justify-center shrink-0 p-2 shadow-sm">
            <SchoolCrest width={76} height={78} />
          </div>
          <div className="flex flex-col gap-2 text-center sm:text-left">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-light-secondary">
              About {settings.schoolName}
            </span>
            <p className="text-sm leading-relaxed text-light-on-surface-variant">
              {settings.heroSubtitle} We deliver quality academics, modern computer science and web
              engineering labs, and character-focused mentoring at our {settings.campusLabel}.
            </p>
            <div className="text-xs text-light-on-surface-variant/90 tabular-nums">
              {settings.address} · {settings.phone}
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToAbout();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-light-primary hover:text-light-secondary cursor-pointer"
              >
                <span>Read Full About Page</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Promotional Video */}
        <div className="flex flex-col gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
            Campus Video
          </div>
          <div className="rounded-md overflow-hidden bg-black aspect-video shadow-inner">
            <video
              src={SCHOOL_PROMO_VIDEO}
              poster={settings.images.campusBuilding}
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="w-full h-full object-contain bg-black"
            >
              Your browser does not support video playback.
            </video>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

/* 2. Admissions Application Modal */
export function ApplicationModal({
  onClose,
  onSubmitted,
  initialProgram,
}: {
  onClose: () => void;
  onSubmitted: (app: SavedApplication) => void;
  initialProgram?: string;
}) {
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [grade, setGrade] = useState(initialProgram || 'Primary School (Grades 1–5)');
  const [entryYear, setEntryYear] = useState('2027–28 Academic Year');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submittedApp, setSubmittedApp] = useState<SavedApplication | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !parentName.trim() || !email.trim()) {
      setError('Please enter the student name, parent/guardian name, and email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    const app: SavedApplication = {
      referenceId: `BF-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
      studentName: studentName.trim(),
      grade,
      submittedAt: new Date().toLocaleDateString(),
    };
    setError('');
    setSubmittedApp(app);
    onSubmitted(app);
  };

  return (
    <ModalShell
      title="Admissions Application Inquiry"
      subtitle="Start your child's application for FSD Web School"
      onClose={onClose}
    >
      {submittedApp ? (
        <div className="flex flex-col items-start gap-4">
          <div className="inline-flex items-center gap-2 text-success font-semibold">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <span>Application Inquiry Submitted</span>
          </div>
          <p className="text-sm text-light-on-surface-variant leading-relaxed">
            Thank you for applying for <strong>{submittedApp.studentName}</strong> ({submittedApp.grade}
            ). Our admissions officer will send the document checklist and assessment schedule to{' '}
            <strong>{email}</strong>.
          </p>
          <div className="w-full bg-light-surface rounded border border-light-outline-variant/60 px-4 py-3 text-xs flex items-center justify-between">
            <span className="text-light-on-surface-variant">Application Reference</span>
            <span className="font-mono font-semibold text-light-primary tabular-nums">
              {submittedApp.referenceId}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="app-student" className="text-xs font-semibold text-light-primary">
                Student Full Name
              </label>
              <input
                id="app-student"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Maya Patel"
                className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="app-parent" className="text-xs font-semibold text-light-primary">
                Parent / Guardian Name
              </label>
              <input
                id="app-parent"
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="e.g. Priya Patel"
                className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="app-email" className="text-xs font-semibold text-light-primary">
                Email Address
              </label>
              <input
                id="app-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parent@example.com"
                className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="app-phone" className="text-xs font-semibold text-light-primary">
                Phone Number (Optional)
              </label>
              <input
                id="app-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="app-grade" className="text-xs font-semibold text-light-primary">
                Program / Grade Level
              </label>
              <select
                id="app-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="rounded border border-light-outline-variant px-3 py-2 text-sm bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option>Early Years (Ages 3–5)</option>
                <option>Primary School (Grades 1–5)</option>
                <option>Middle School (Grades 6–8)</option>
                <option>High School (Grades 9–12)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="app-year" className="text-xs font-semibold text-light-primary">
                Intended Entry Term
              </label>
              <select
                id="app-year"
                value={entryYear}
                onChange={(e) => setEntryYear(e.target.value)}
                className="rounded border border-light-outline-variant px-3 py-2 text-sm bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option>2027–28 Academic Year</option>
                <option>Spring 2027 Transfer</option>
                <option>2028–29 Academic Year</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="app-notes" className="text-xs font-semibold text-light-primary">
              Student Interests or Notes (Optional)
            </label>
            <textarea
              id="app-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Languages spoken, extracurricular interests, or questions for Admissions..."
              className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary resize-y"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-light-error">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded border border-light-outline-variant text-xs font-semibold uppercase tracking-wide text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold uppercase tracking-wide hover:opacity-90 cursor-pointer"
            >
              <span>Submit Inquiry</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}

/* 3. Schedule a Campus Tour Modal */
export function TourModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('2027-01-23');
  const [timeSlot, setTimeSlot] = useState('10:00 AM');
  const [division, setDivision] = useState('Primary School');
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(false);

  const slots = ['9:00 AM', '10:00 AM', '11:30 AM', '2:00 PM'];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email address to reserve a visit.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setBooked(true);
  };

  return (
    <ModalShell
      title="Schedule a Campus Tour"
      subtitle="Visit our Faisalabad campus and meet our faculty"
      onClose={onClose}
    >
      {booked ? (
        <div className="flex flex-col items-start gap-4">
          <div className="inline-flex items-center gap-2 text-success font-semibold">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <span>Your campus tour is reserved</span>
          </div>
          <p className="text-sm text-light-on-surface-variant leading-relaxed">
            We look forward to welcoming <strong>{name}</strong> on{' '}
            <span className="tabular-nums font-medium">{date}</span> at{' '}
            <span className="tabular-nums font-medium">{timeSlot}</span> for a guided tour focused
            on <strong>{division}</strong>. Visitor parking details have been sent to{' '}
            <strong>{email}</strong>.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="tour-name" className="text-xs font-semibold text-light-primary">
                Full Name
              </label>
              <input
                id="tour-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="tour-email" className="text-xs font-semibold text-light-primary">
                Email Address
              </label>
              <input
                id="tour-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="tour-date" className="text-xs font-semibold text-light-primary">
                Preferred Date
              </label>
              <input
                id="tour-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded border border-light-outline-variant px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="tour-division" className="text-xs font-semibold text-light-primary">
                Division of Interest
              </label>
              <select
                id="tour-division"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="rounded border border-light-outline-variant px-3 py-2 text-sm bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option>Early Years</option>
                <option>Primary School</option>
                <option>Middle School</option>
                <option>High School</option>
                <option>All Campus Divisions</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-light-primary">Preferred Time Slot</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`py-2 px-3 rounded border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    timeSlot === slot
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'border-light-outline-variant text-light-on-surface-variant hover:border-light-primary/50'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-light-error">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded border border-light-outline-variant text-xs font-semibold uppercase tracking-wide text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer"
            >
              Confirm Visit
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}

/* 4. Portal Login Modal */
export function PortalLoginModal({
  portal,
  onSwitchPortal,
  onClose,
}: {
  portal: PortalType;
  onSwitchPortal: (p: PortalType) => void;
  onClose: () => void;
}) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const portalMeta: Record<PortalType, { title: string; label: string; icon: typeof User }> = {
    parent: { title: 'Parent Portal', label: 'Family Email or Parent ID', icon: User },
    student: { title: 'Student Login', label: 'Student Email or ID', icon: GraduationCap },
    teacher: { title: 'Teacher Portal', label: 'Faculty Email', icon: Users },
  };

  const current = portalMeta[portal];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError('Please enter both your login ID and password.');
      setNotice('');
      return;
    }
    setError('');
    setNotice(
      `Account sign-in for ${current.title} is managed through the school's single sign-on service. Contact IT support at info@fsdwebschool.edu if you need an activation link.`
    );
  };

  return (
    <ModalShell
      title={current.title}
      subtitle="FSD Web School secure community access"
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-1 p-1 bg-light-surface-container rounded-md">
          {(['parent', 'student', 'teacher'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                onSwitchPortal(p);
                setError('');
                setNotice('');
              }}
              className={`py-1.5 rounded text-xs font-semibold capitalize transition-colors cursor-pointer ${
                portal === p
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <label htmlFor="portal-id" className="text-xs font-semibold text-light-primary">
              {current.label}
            </label>
            <input
              id="portal-id"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={`${portal}@fsdwebschool.edu`}
              className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="portal-pw" className="text-xs font-semibold text-light-primary">
              Password
            </label>
            <input
              id="portal-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="rounded border border-light-outline-variant px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-light-error">
              {error}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="text-xs leading-relaxed text-light-primary bg-light-surface border border-light-outline-variant/60 rounded p-3 flex items-start gap-2"
            >
              <Shield className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
              <span>{notice}</span>
            </p>
          )}

          <button
            type="submit"
            className="mt-1 w-full py-2.5 rounded bg-light-primary text-light-on-primary text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer"
          >
            Sign In to {current.title}
          </button>
        </form>
      </div>
    </ModalShell>
  );
}

/* 5. Program Detail / All Programs Modal */
export function ProgramModal({
  program,
  onSelectProgram,
  onApplyForProgram,
  onClose,
}: {
  program: ProgramInfo | 'all';
  onSelectProgram: (p: ProgramInfo) => void;
  onApplyForProgram: (label: string) => void;
  onClose: () => void;
}) {
  if (program === 'all') {
    return (
      <ModalShell
        title="All Academic Programs"
        subtitle="Compare our learning pathways from Early Years through High School"
        onClose={onClose}
        maxWidthClass="max-w-3xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-light-outline-variant/60 text-xs uppercase tracking-wide text-light-on-surface-variant">
                <th className="py-2.5 pr-4 font-semibold">Program</th>
                <th className="py-2.5 pr-4 font-semibold">Ages / Grades</th>
                <th className="py-2.5 pr-4 font-semibold">Schedule</th>
                <th className="py-2.5 pr-4 font-semibold">Class Ratio</th>
                <th className="py-2.5 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {PROGRAMS.map((p) => (
                <tr key={p.id} className="hover:bg-light-surface/70">
                  <td className="py-3 pr-4 font-semibold text-light-primary whitespace-nowrap">
                    {p.title}
                  </td>
                  <td className="py-3 pr-4 text-light-secondary font-medium tabular-nums whitespace-nowrap">
                    {p.ageOrGrade}
                  </td>
                  <td className="py-3 pr-4 text-xs text-light-on-surface-variant tabular-nums">
                    {p.hours}
                  </td>
                  <td className="py-3 pr-4 text-xs text-light-on-surface-variant whitespace-nowrap">
                    {p.ratio}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectProgram(p)}
                      className="text-xs font-semibold text-light-primary hover:text-light-secondary underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Explore
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell
      title={program.title}
      subtitle={`${program.ageOrGrade} · ${program.curriculum}`}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-5">
        <div className="rounded-md overflow-hidden h-52 bg-light-surface-container">
          <SmartImage
            src={program.image}
            alt={program.alt}
            fallbackLabel={program.title}
            className="w-full h-full object-cover"
          />
        </div>

        <p className="text-sm leading-relaxed text-light-on-surface-variant">{program.overview}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-y border-light-outline-variant/40 py-3.5">
          <div className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-light-primary block">Daily Hours</span>
              <span className="text-light-on-surface-variant tabular-nums">{program.hours}</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Users className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-light-primary block">Division Lead</span>
              <span className="text-light-on-surface-variant">{program.lead}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-light-secondary mb-2">
            Program Highlights
          </h3>
          <ul className="flex flex-col gap-2">
            {program.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-light-on-surface">
                <CheckCircle2
                  className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-light-secondary mb-1.5">
            Core Focus Areas
          </h3>
          <p className="text-xs text-light-on-surface-variant leading-relaxed">
            {program.subjects.join('  ·  ')}
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded border border-light-outline-variant text-xs font-semibold uppercase tracking-wide text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onApplyForProgram(`${program.title} (${program.ageOrGrade})`);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold uppercase tracking-wide hover:opacity-90 cursor-pointer"
          >
            <span>Apply for {program.title}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 6. About & School Calendar Modal */
export function AboutModal({
  initialTab = 'mission',
  onClose,
}: {
  initialTab?: 'mission' | 'calendar';
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'mission' | 'calendar'>(initialTab);

  return (
    <ModalShell
      title={tab === 'mission' ? 'About FSD Web School' : 'Academic Calendar'}
      subtitle="Founded 1998 · Faisalabad"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-5">
        <div className="inline-flex items-center gap-1 p-1 bg-light-surface-container rounded-md self-start">
          <button
            type="button"
            onClick={() => setTab('mission')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold cursor-pointer ${
              tab === 'mission'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            Mission &amp; Leadership
          </button>
          <button
            type="button"
            onClick={() => setTab('calendar')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold cursor-pointer ${
              tab === 'calendar'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            2027 Key Dates
          </button>
        </div>

        {tab === 'mission' ? (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-light-surface rounded-md p-4 border border-light-outline-variant/50">
                <h3 className="font-headline font-bold text-base text-light-primary mb-1.5">
                  Our Mission
                </h3>
                <p className="text-xs leading-relaxed text-light-on-surface-variant">
                  To deliver an intellectually rigorous, compassionate international education that
                  equips every learner with curiosity, moral clarity, and global citizenship.
                </p>
              </div>
              <div className="bg-light-surface rounded-md p-4 border border-light-outline-variant/50">
                <h3 className="font-headline font-bold text-base text-light-primary mb-1.5">
                  Our Vision
                </h3>
                <p className="text-xs leading-relaxed text-light-on-surface-variant">
                  A welcoming campus community where young people from over 20 nations discover
                  their strengths and lead with empathy and integrity.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-light-secondary mb-3">
                Leadership Team
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {LEADERSHIP_TEAM.map((leader) => (
                  <div
                    key={leader.name}
                    className="border border-light-outline-variant/50 rounded-md p-3.5"
                  >
                    <div className="font-title text-sm font-semibold text-light-primary">
                      {leader.name}
                    </div>
                    <div className="text-xs font-medium text-light-secondary mt-0.5">
                      {leader.role}
                    </div>
                    <p className="text-xs text-light-on-surface-variant mt-1.5 leading-relaxed">
                      {leader.bio}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-light-outline-variant/40 border-y border-light-outline-variant/40">
            {SCHOOL_CALENDAR.map((entry) => (
              <div
                key={entry.term}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <span className="font-medium text-light-primary">{entry.term}</span>
                <span className="text-xs font-semibold text-light-secondary tabular-nums">
                  {entry.date}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

/* 7. News / Event Reader Modal */
export function ArticleModal({
  item,
  isRsvped,
  onToggleRsvp,
  onClose,
}: {
  item: NewsEventItem;
  isRsvped: boolean;
  onToggleRsvp: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <ModalShell
      title={item.title}
      subtitle={`${item.type} · ${item.date} · ${item.location}`}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-relaxed text-light-on-surface-variant">{item.body}</p>
        <div className="pt-3 border-t border-light-outline-variant/40 flex flex-wrap items-center justify-end gap-3">
          {item.type === 'Event' && (
            <button
              type="button"
              onClick={() => onToggleRsvp(item.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold uppercase tracking-wide cursor-pointer ${
                isRsvped
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-secondary-container text-light-on-secondary-container hover:opacity-90'
              }`}
            >
              {isRsvped ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Seat Reserved</span>
                </>
              ) : (
                <span>RSVP for Event</span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-light-outline-variant text-xs font-semibold uppercase tracking-wide text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
