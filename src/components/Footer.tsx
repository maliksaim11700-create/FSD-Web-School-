import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Send, ShieldCheck } from 'lucide-react';
import type { PortalType } from './Header';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { SchoolCrest } from './SchoolCrest';

interface FooterProps {
  onOpenPortal: (portal: PortalType) => void;
  onOpenCalendar: () => void;
  onOpenLogoShowcase?: () => void;
}

export function Footer({ onOpenPortal, onOpenCalendar, onOpenLogoShowcase }: FooterProps) {
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const clickTimerRef = useRef<number | null>(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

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
      navigate('/');
    }, 230);
  };

  const handleLogoDoubleClick = () => {
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    onOpenLogoShowcase?.();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-light-primary text-light-on-primary pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-light-on-primary/15">
        {/* Brand Column */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <button
            type="button"
            onClick={handleLogoClick}
            onDoubleClick={handleLogoDoubleClick}
            title="Click for Home · Double-click for School Info & Video"
            className="flex items-center gap-2.5 w-fit text-left cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent rounded"
          >
            <SchoolCrest width={36} height={38} />
            <div className="flex flex-col leading-none">
              <span className="font-title text-base font-semibold text-light-on-primary tracking-wide uppercase">
                {settings.schoolName}
              </span>
              <span className="font-label text-[11px] text-light-on-primary/75 tracking-wider uppercase mt-1">
                {settings.campusLabel}
              </span>
            </div>
          </button>
          <p className="font-body text-xs leading-[20px] text-light-on-primary/80 max-w-xs">
            {settings.footerTagline}
          </p>
        </div>

        {/* Quick Links */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <h3 className="font-label text-xs font-semibold uppercase tracking-wider text-gold-accent">
            Quick Links
          </h3>
          <ul className="flex flex-col gap-2 text-xs">
            {[
              { path: '/about', label: 'About Us' },
              { path: '/academics', label: 'Academics' },
              { path: '/admissions', label: 'Admissions' },
              { path: '/campus-life', label: 'Campus Life' },
              { path: '/news-events', label: 'News & Events' },
              { path: '/contact', label: 'Contact' },
            ].map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className="text-light-on-primary/85 hover:text-gold-accent transition-colors duration-150"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Resources */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <h3 className="font-label text-xs font-semibold uppercase tracking-wider text-gold-accent">
            Resources
          </h3>
          <ul className="flex flex-col gap-2 text-xs">
            <li>
              <Link
                to="/teacher/login"
                className="text-light-on-primary/85 hover:text-gold-accent transition-colors duration-150"
              >
                Teacher Portal
              </Link>
            </li>
            <li>
              <Link
                to="/teacher/apply"
                className="text-light-on-primary/85 hover:text-gold-accent transition-colors duration-150"
              >
                Apply as Teacher
              </Link>
            </li>
            <li>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 text-light-on-primary/85 hover:text-gold-accent transition-colors duration-150 font-medium"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-gold-accent shrink-0" aria-hidden="true" />
                <span>Admin Panel</span>
              </Link>
            </li>

            <li>
              <button
                type="button"
                onClick={() => onOpenPortal('parent')}
                className="text-light-on-primary/85 hover:text-gold-accent transition-colors duration-150 cursor-pointer"
              >
                Parent Portal
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenPortal('student')}
                className="text-light-on-primary/85 hover:text-gold-accent transition-colors duration-150 cursor-pointer"
              >
                Student Login
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="text-light-on-primary/85 hover:text-gold-accent transition-colors duration-150 cursor-pointer"
              >
                School Calendar
              </button>
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <h3 className="font-label text-xs font-semibold uppercase tracking-wider text-gold-accent">
            Newsletter
          </h3>
          <p className="font-body text-xs leading-[18px] text-light-on-primary/80">
            Stay updated with FSD Web School news, admissions dates, and campus events.
          </p>
          <form onSubmit={handleSubmit} noValidate className="flex items-stretch gap-2 mt-1">
            <label htmlFor="footer-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (subscribed) setSubscribed(false);
              }}
              placeholder="Enter your email"
              className="flex-1 min-w-0 rounded bg-light-surface-container-lowest text-light-on-surface px-3.5 py-2 text-xs border-0 focus:outline-none focus:ring-2 focus:ring-gold-accent"
            />
            <button
              type="submit"
              aria-label="Subscribe to newsletter"
              className="inline-flex items-center justify-center px-4 py-2 rounded bg-light-secondary-container text-light-on-secondary-container hover:opacity-90 transition-opacity duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
          {error && (
            <p role="alert" className="text-xs text-light-error-container">
              {error}
            </p>
          )}
          {subscribed && (
            <p role="status" className="text-xs text-gold-accent">
              Thank you for subscribing to FSD Web School updates.
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-page-margin pt-6 text-center">
        <p className="font-body text-xs text-light-on-primary/70">
          {settings.copyrightText}
        </p>
      </div>
    </footer>
  );
}
