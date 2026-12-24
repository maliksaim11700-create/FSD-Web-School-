import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { SCHOOL_IMAGES } from '../data/schoolData';

export interface SiteImages {
  heroStudents: string;
  campusBuilding: string;
  programEarlyYears: string;
  programPrimary: string;
  programMiddle: string;
  programHigh: string;
  programCocurricular: string;
  admissionsStudents: string;
}

export type AnimationPreset = 'fade-up' | 'slide-left' | 'zoom-in' | 'soft-bounce' | 'none';
export type AnimationSpeed = 'fast' | 'normal' | 'slow';

export interface SiteSettings {
  schoolName: string;
  campusLabel: string;
  crestLetter: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  officeHours: string;
  headerApplyButton: string;
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroTagline: string;
  heroSubtitle: string;
  heroPrimaryButton: string;
  heroSecondaryButton: string;
  exploreEyebrow: string;
  exploreTitle: string;
  aboutEyebrow: string;
  aboutTitleLine1: string;
  aboutTitleLine2: string;
  aboutDescription: string;
  academicsEyebrow: string;
  academicsTitle: string;
  academicsSubtitle: string;
  admissionsEyebrow: string;
  admissionsTitle: string;
  admissionsSubtitle: string;
  admissionsPrimaryButton: string;
  admissionsSecondaryButton: string;
  footerTagline: string;
  copyrightText: string;
  welcomeEnabled: boolean;
  welcomePrefix: string;
  welcomeSubtext: string;
  welcomeDurationMs: number;
  animationPreset: AnimationPreset;
  animationSpeed: AnimationSpeed;
  images: SiteImages;
  updated_at?: string;
}

export const DEFAULT_CLIENT_SITE_SETTINGS: SiteSettings = {
  schoolName: 'FSD Web School',
  campusLabel: 'Faisalabad Campus',
  crestLetter: 'F',
  logoUrl: '/assets/aistudio/e98876b5-7837-4a79-8147-78527a8d3301_9e85b43f.png',
  address: '123 Education Lane, Faisalabad',
  phone: '+92 (41) 555-1234',
  email: 'info@fsdwebschool.edu',
  officeHours: 'Monday – Friday, 7:45 AM – 4:30 PM',
  headerApplyButton: 'Apply Now',
  heroEyebrow: 'Admissions Open · 2027–28 Academic Year',
  heroTitleLine1: 'Inspiring Minds.',
  heroTitleLine2: 'Shaping Futures.',
  heroTagline: 'Empowering Young Innovators for a Digital Tomorrow',
  heroSubtitle:
    "A nurturing environment where students learn, grow, and thrive to become tomorrow's leaders.",
  heroPrimaryButton: 'Discover Our School',
  heroSecondaryButton: 'Watch Video',
  exploreEyebrow: 'Explore Our Campus',
  exploreTitle: 'Discover Our School',
  aboutEyebrow: 'About Our School',
  aboutTitleLine1: 'Excellence in Education',
  aboutTitleLine2: 'Character for Life',
  aboutDescription:
    'We believe in developing curious minds, strong values, and confident individuals ready to make a difference in the world.',
  academicsEyebrow: 'Academics',
  academicsTitle: 'Discover Our Programs',
  academicsSubtitle:
    'A comprehensive curriculum designed to inspire and challenge every learner.',
  admissionsEyebrow: 'Admissions',
  admissionsTitle: 'Begin Your Journey Toward a Bright Future',
  admissionsSubtitle:
    'Join a community where your child will be inspired, supported, and empowered to achieve their academic and personal dreams. Applications for the 2027–28 academic year are open.',
  admissionsPrimaryButton: 'Apply Now',
  admissionsSecondaryButton: 'Schedule a Tour',
  footerTagline:
    'Inspiring minds, shaping futures, and building a better tomorrow through holistic education and modern web engineering at FSD Web School.',
  copyrightText: '© 2026 FSD Web School. All Rights Reserved.',
  welcomeEnabled: true,
  welcomePrefix: 'Welcome to',
  welcomeSubtext: 'Inspiring Minds · Shaping Futures',
  welcomeDurationMs: 2200,
  animationPreset: 'fade-up',
  animationSpeed: 'normal',
  images: {
    heroStudents: SCHOOL_IMAGES.heroStudents,
    campusBuilding: SCHOOL_IMAGES.campusBuilding,
    programEarlyYears: SCHOOL_IMAGES.programEarlyYears,
    programPrimary: SCHOOL_IMAGES.programPrimary,
    programMiddle: SCHOOL_IMAGES.programMiddle,
    programHigh: SCHOOL_IMAGES.programHigh,
    programCocurricular: SCHOOL_IMAGES.programCocurricular,
    admissionsStudents: SCHOOL_IMAGES.admissionsStudents,
  },
};

export const IMAGE_SLOT_META: Array<{
  key: keyof SiteImages;
  label: string;
  whereUsed: string;
}> = [
  {
    key: 'heroStudents',
    label: 'Hero Banner Photo',
    whereUsed: 'Home page main banner & library tour chapter',
  },
  {
    key: 'campusBuilding',
    label: 'Campus Building Photo',
    whereUsed: 'About page & Login/Apply backgrounds',
  },
  {
    key: 'programEarlyYears',
    label: 'Early Years Photo',
    whereUsed: 'Academics → Early Years program & tour',
  },
  {
    key: 'programPrimary',
    label: 'Primary School Photo',
    whereUsed: 'Academics → Primary School program',
  },
  {
    key: 'programMiddle',
    label: 'Middle School Photo',
    whereUsed: 'Academics → Middle School program',
  },
  {
    key: 'programHigh',
    label: 'High School & Labs Photo',
    whereUsed: 'Academics → High School & Campus Life STEM tab',
  },
  {
    key: 'programCocurricular',
    label: 'Co-Curricular & Athletics Photo',
    whereUsed: 'Academics → Co-Curricular & Campus Life Athletics tab',
  },
  {
    key: 'admissionsStudents',
    label: 'Admissions & Student Life Photo',
    whereUsed: 'Admissions page, Student Life tab & tour',
  },
];

interface SiteSettingsContextValue {
  settings: SiteSettings;
  defaults: SiteSettings;
  loading: boolean;
  setSettings: (next: SiteSettings) => void;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_CLIENT_SITE_SETTINGS,
  defaults: DEFAULT_CLIENT_SITE_SETTINGS,
  loading: false,
  setSettings: () => {},
  refreshSettings: async () => {},
});

function isSafeImageSrc(url: string | undefined | null): boolean {
  if (!url) return false;
  if (url.startsWith('/uploads/') || url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState<SiteSettings>(DEFAULT_CLIENT_SITE_SETTINGS);
  const [defaults, setDefaults] = useState<SiteSettings>(DEFAULT_CLIENT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);

  const applySettings = useCallback((incoming: SiteSettings) => {
    const merged: SiteSettings = {
      ...DEFAULT_CLIENT_SITE_SETTINGS,
      ...incoming,
      logoUrl: isSafeImageSrc(incoming.logoUrl) ? incoming.logoUrl : '',
      images: {
        ...DEFAULT_CLIENT_SITE_SETTINGS.images,
        ...Object.fromEntries(
          Object.entries(incoming.images || {}).filter(([, v]) => isSafeImageSrc(v))
        ),
      },
    };
    setSettingsState(merged);
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch(`/api/site-settings?_=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
        },
      });
      if (!res.ok) return;
      const data = (await res.json()) as { settings?: SiteSettings; defaults?: SiteSettings };
      if (data.defaults) setDefaults(data.defaults);
      if (data.settings) applySettings(data.settings);
    } catch {
      // Keep current/default settings if backend is momentarily unreachable
    } finally {
      setLoading(false);
    }
  }, [applySettings]);

  const setSettingsAndBroadcast = useCallback(
    (next: SiteSettings) => {
      applySettings(next);
      try {
        const channel = new BroadcastChannel('fsd_site_settings');
        channel.postMessage(next);
        channel.close();
      } catch {
        // Fallback if BroadcastChannel is unavailable
      }
      try {
        window.localStorage.setItem('fsd_site_settings_ping', String(Date.now()));
      } catch {
        // ignore
      }
    },
    [applySettings]
  );

  useEffect(() => {
    void refreshSettings();

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel('fsd_site_settings');
      channel.onmessage = (event) => {
        if (event.data && typeof event.data === 'object') {
          applySettings(event.data as SiteSettings);
        } else {
          void refreshSettings();
        }
      };
    } catch {
      channel = null;
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'fsd_site_settings_ping') {
        void refreshSettings();
      }
    };
    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void refreshSettings();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    // Gentle live poll so another browser window picks up changes quickly
    const pollId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshSettings();
      }
    }, 5000);

    return () => {
      channel?.close();
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      window.clearInterval(pollId);
    };
  }, [applySettings, refreshSettings]);

  useEffect(() => {
    document.title = `${settings.schoolName} — ${settings.campusLabel}`;
    document.documentElement.dataset.anim = settings.animationPreset || 'fade-up';
    document.documentElement.dataset.animSpeed = settings.animationSpeed || 'normal';
  }, [settings.schoolName, settings.campusLabel, settings.animationPreset, settings.animationSpeed]);

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        defaults,
        loading,
        setSettings: setSettingsAndBroadcast,
        refreshSettings,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): SiteSettingsContextValue {
  return useContext(SiteSettingsContext);
}
