import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, MapPin, Menu, Phone, ShieldCheck, User, X } from 'lucide-react';
import { NAV_LINKS } from '../data/schoolData';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { SchoolCrest } from './SchoolCrest';

export type PortalType = 'parent' | 'student' | 'teacher';

interface HeaderProps {
  onOpenApply: () => void;
  onOpenPortal: (portal: PortalType) => void;
  onOpenLogoShowcase?: () => void;
}

export function Header({ onOpenApply, onOpenPortal, onOpenLogoShowcase }: HeaderProps) {
  const { settings } = useSiteSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const clickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current !== null) {
        window.clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  const handleLogoClick = () => {
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
    }
    clickTimerRef.current = window.setTimeout(() => {
      clickTimerRef.current = null;
      setMobileMenuOpen(false);
      navigate('/');
    }, 230);
  };

  const handleLogoDoubleClick = () => {
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    setMobileMenuOpen(false);
    onOpenLogoShowcase?.();
  };

  const handleTeacherPortal = () => {
    setMobileMenuOpen(false);
    navigate('/teacher/login');
  };

  return (
    <>
      {/* Top Utility Bar */}
      <div className="bg-light-primary text-light-on-primary border-b border-light-on-primary/10">
        <div className="max-w-7xl mx-auto px-page-margin py-2 flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-lg text-xs">
            <span className="inline-flex items-center gap-1.5 text-light-on-primary/90 whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5 text-gold-accent shrink-0" aria-hidden="true" />
              <span>{settings.address}</span>
            </span>
            <a
              href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-light-on-primary/90 hover:text-gold-accent transition-colors duration-150 tabular-nums whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-gold-accent shrink-0" aria-hidden="true" />
              <span>{settings.phone}</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="hidden md:inline-flex items-center gap-1.5 text-light-on-primary/90 hover:text-gold-accent transition-colors duration-150 whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-gold-accent shrink-0" aria-hidden="true" />
              <span>{settings.email}</span>
            </a>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleTeacherPortal}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-accent hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent rounded"
            >
              <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Teacher Login</span>
            </button>
            <Link
              to="/admin/login"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-light-on-primary/90 hover:text-gold-accent transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent rounded"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-gold-accent shrink-0" aria-hidden="true" />
              <span>Admin Panel</span>
            </Link>
            <button
              type="button"
              onClick={() => onOpenPortal('parent')}
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-light-on-primary/90 hover:text-gold-accent transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent rounded"
            >
              <User className="w-3.5 h-3.5 text-gold-accent shrink-0" aria-hidden="true" />
              <span>Parent Portal</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenPortal('student')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-primary/90 hover:text-gold-accent transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent rounded"
            >
              <GraduationCap className="w-3.5 h-3.5 text-gold-accent shrink-0" aria-hidden="true" />
              <span>Student Login</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-page-margin py-3.5 flex items-center justify-between gap-gutter-lg">
          {/* Brand Logo: Single click -> Home, Double click -> Logo + About + Video modal */}
          <button
            type="button"
            onClick={handleLogoClick}
            onDoubleClick={handleLogoDoubleClick}
            title="Click for Home · Double-click for School Info & Video"
            className="flex items-center gap-2.5 shrink-0 text-left cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <SchoolCrest width={40} height={42} />
            <div className="flex flex-col leading-none">
              <span className="font-title text-base font-semibold text-light-primary tracking-wide whitespace-nowrap uppercase">
                {settings.schoolName}
              </span>
              <span className="font-label text-[11px] font-medium text-light-on-surface-variant tracking-widest uppercase mt-1 whitespace-nowrap">
                {settings.campusLabel}
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(link.path);
              return (
                <Link
                  key={link.id}
                  to={link.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 border-b-2 text-xs font-semibold uppercase tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-xs ${
                    isActive
                      ? 'border-gold-accent text-light-primary'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Header CTA + Mobile Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenApply}
              className="anim-hover-lift inline-flex items-center justify-center px-5 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container text-sm font-semibold uppercase tracking-wide whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              {settings.headerApplyButton || 'Apply Now'}
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-light-outline-variant/50 bg-light-surface-container-lowest px-page-margin py-4"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(link.path);
                return (
                  <Link
                    key={link.id}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-3 py-2.5 rounded text-sm font-semibold uppercase tracking-wide transition-colors ${
                      isActive
                        ? 'bg-light-surface-container-low text-light-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/teacher/login"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 px-3 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold uppercase tracking-wide text-center"
              >
                Teacher Portal Login
              </Link>
              <Link
                to="/teacher/apply"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 px-3 py-2.5 rounded border border-light-primary text-light-primary text-sm font-semibold uppercase tracking-wide text-center"
              >
                Apply as Teacher
              </Link>
              <Link
                to="/student/login"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 px-3 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container text-sm font-semibold uppercase tracking-wide text-center"
              >
                Student Login / Leave Portal
              </Link>
              <Link
                to="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 px-3 py-2.5 rounded border border-light-outline-variant text-light-on-surface-variant text-sm font-semibold uppercase tracking-wide text-center"
              >
                School Head / Admin Panel
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
