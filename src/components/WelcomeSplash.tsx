import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { SchoolCrest } from './SchoolCrest';

const SESSION_KEY = 'fsd_welcome_splash_shown';
export const PREVIEW_WELCOME_EVENT = 'fsd:preview-welcome';

interface PreviewPayload {
  welcomePrefix?: string;
  welcomeSubtext?: string;
  welcomeDurationMs?: number;
  schoolName?: string;
}

export function WelcomeSplash() {
  const { settings, loading } = useSiteSettings();
  const location = useLocation();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [previewOverride, setPreviewOverride] = useState<PreviewPayload | null>(null);

  const isAdminRoute = location.pathname.startsWith('/admin');

  // Show once per browser tab load on public/teacher routes (unless Admin triggers preview)
  useEffect(() => {
    if (loading || isAdminRoute || !settings.welcomeEnabled) return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // If sessionStorage is blocked, fall through and show once per mount
    }
    setPreviewOverride(null);
    setLeaving(false);
    setVisible(true);
    setRunKey((k) => k + 1);
  }, [loading, isAdminRoute, settings.welcomeEnabled]);

  // Allow Admin Website Editor to preview the Welcome Splash at any time
  useEffect(() => {
    const handlePreview = (event: Event) => {
      const detail = (event as CustomEvent<PreviewPayload | undefined>).detail;
      setPreviewOverride(detail || null);
      setLeaving(false);
      setVisible(true);
      setRunKey((k) => k + 1);
    };
    window.addEventListener(PREVIEW_WELCOME_EVENT, handlePreview);
    return () => window.removeEventListener(PREVIEW_WELCOME_EVENT, handlePreview);
  }, []);

  const activePrefix = previewOverride?.welcomePrefix ?? settings.welcomePrefix;
  const activeSubtext = previewOverride?.welcomeSubtext ?? settings.welcomeSubtext;
  const activeSchoolName = previewOverride?.schoolName ?? settings.schoolName;
  const durationMs = Math.min(
    5000,
    Math.max(800, Number(previewOverride?.welcomeDurationMs ?? settings.welcomeDurationMs) || 2200)
  );

  // Auto-dismiss after configured welcomeDurationMs
  useEffect(() => {
    if (!visible) return;
    const fadeTimer = window.setTimeout(() => {
      setLeaving(true);
    }, durationMs);
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
      setLeaving(false);
      setPreviewOverride(null);
    }, durationMs + 480);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible, runKey, durationMs]);

  if (!visible) return null;

  const handleDismiss = () => {
    setLeaving(true);
    window.setTimeout(() => {
      setVisible(false);
      setLeaving(false);
      setPreviewOverride(null);
    }, 320);
  };

  return (
    <div
      key={runKey}
      role="dialog"
      aria-label={`${activePrefix} ${activeSchoolName}`}
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B2447] text-white px-6 transition-opacity duration-500 ${
        leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle radial glow behind crest */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[360px] h-[360px] rounded-full bg-gold-accent/20 blur-3xl splash-glow-pulse"
      />

      <div className="relative flex flex-col items-center text-center max-w-xl gap-5">
        <div className="splash-logo-pop rounded-2xl bg-white/10 border border-gold-accent/40 p-5 shadow-2xl backdrop-blur-xs">
          <SchoolCrest width={96} height={100} />
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="splash-text-up text-xs sm:text-sm font-semibold uppercase tracking-[0.28em] text-gold-accent">
            {activePrefix || 'Welcome to'}
          </span>
          <h1 className="splash-text-up font-headline font-bold text-3xl sm:text-5xl text-white tracking-tight text-balance">
            {activeSchoolName}
          </h1>
          {activeSubtext && (
            <p className="splash-text-up-delayed text-sm sm:text-base text-white/80 font-body mt-1">
              {activeSubtext}
            </p>
          )}
        </div>

        <div className="w-56 sm:w-64 h-1 rounded-full bg-white/15 overflow-hidden mt-3">
          <div
            className="h-full bg-gold-accent rounded-full splash-progress-fill"
            style={{ animationDuration: `${durationMs}ms` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        className="absolute bottom-8 px-4 py-1.5 rounded-full border border-white/25 text-xs font-semibold uppercase tracking-widest text-white/80 hover:text-white hover:border-gold-accent transition-colors cursor-pointer"
      >
        Skip
      </button>
    </div>
  );
}
