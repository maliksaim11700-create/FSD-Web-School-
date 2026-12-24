import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Globe,
  GraduationCap,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { SmartImage } from './SmartImage';

interface HeroSectionProps {
  onDiscoverClick: () => void;
  onWatchVideo: () => void;
}

const PILLARS = [
  {
    icon: GraduationCap,
    title: 'Holistic Education',
    description: 'Nurturing academic, emotional & social growth.',
  },
  {
    icon: Brain,
    title: 'Expert Educators',
    description: 'Passionate teachers dedicated to excellence.',
  },
  {
    icon: BookOpen,
    title: 'Innovative Learning',
    description: 'Modern facilities & creative teaching methods.',
  },
  {
    icon: Globe,
    title: 'Global Perspective',
    description: 'Preparing students for a global future.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe & Supportive',
    description: 'A secure environment where every child thrives.',
  },
];

export function HeroSection({ onDiscoverClick, onWatchVideo }: HeroSectionProps) {
  const { settings } = useSiteSettings();
  return (
    <section id="home" className="relative bg-light-surface-container-lowest overflow-hidden">
      <div className="max-w-7xl mx-auto px-page-margin py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
        {/* Hero Copy */}
        <div className="lg:col-span-6 flex flex-col items-start gap-4 z-10">
          {settings.heroEyebrow && (
            <div className="anim-reveal inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-light-secondary">
              <span className="w-7 h-0.5 bg-gold-accent shrink-0" aria-hidden="true" />
              <span>{settings.heroEyebrow}</span>
            </div>
          )}
          <h1 className="anim-reveal anim-stagger-1 font-headline font-bold text-[28px] leading-[1.2] sm:text-[40px] sm:leading-[1.15] lg:text-[52px] lg:leading-[60px] tracking-[-0.5px] text-light-primary text-balance">
            {settings.heroTitleLine1}
            <br />
            <span className="text-light-secondary">{settings.heroTitleLine2}</span>
          </h1>
          {settings.heroTagline && (
            <h2 className="anim-reveal anim-stagger-2 font-title text-base sm:text-lg lg:text-xl font-semibold text-light-primary/90 leading-snug text-balance">
              {settings.heroTagline}
            </h2>
          )}
          <p className="anim-reveal anim-stagger-3 font-body text-sm sm:text-base leading-[24px] sm:leading-[26px] text-light-on-surface-variant max-w-prose text-pretty">
            {settings.heroSubtitle}
          </p>
          <div className="anim-reveal anim-stagger-4 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onDiscoverClick}
              className="anim-hover-lift inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded bg-light-primary text-light-on-primary text-xs sm:text-sm font-semibold uppercase tracking-wide whitespace-nowrap transition-colors duration-150 hover:bg-light-primary-container cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span>{settings.heroPrimaryButton || 'Discover Our School'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onWatchVideo}
              className="anim-hover-lift inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-xs sm:text-sm font-semibold uppercase tracking-wide whitespace-nowrap transition-colors duration-150 hover:bg-light-surface-container-low cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{settings.heroSecondaryButton || 'Watch Video'}</span>
            </button>
          </div>
        </div>

        {/* Hero Image — borderless directly on the page background */}
        <div className="anim-reveal anim-stagger-2 lg:col-span-6 relative flex flex-col items-center justify-center bg-transparent mt-4 lg:mt-0">
          <SmartImage
            src={settings.images.heroStudents}
            alt={`${settings.schoolName} students`}
            fallbackLabel={settings.schoolName}
            className="w-full h-auto max-h-[300px] sm:max-h-[380px] lg:max-h-[460px] object-contain object-bottom bg-transparent select-none"
          />
          {/* Legacy Badge */}
          <div className="anim-float mt-6 lg:mt-0 lg:absolute lg:-bottom-4 lg:right-4 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md px-4 sm:px-5 py-3 shadow-sm flex items-center gap-3.5 w-full sm:w-auto">
            <span
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0"
              aria-hidden="true"
            >
              <Award className="w-5 h-5" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-medium text-light-on-surface-variant">A Legacy of</span>
              <span className="font-headline text-lg sm:text-xl font-bold text-light-primary">Excellence</span>
              <span className="text-xs font-semibold text-light-secondary tabular-nums mt-0.5">
                Since 1998
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Pillar Navy Feature Bar */}
      <div className="max-w-7xl mx-auto px-page-margin pb-10 sm:pb-12 pt-2">
        <div className="anim-reveal anim-stagger-3 bg-light-primary text-light-on-primary rounded-xl p-5 sm:p-6 lg:px-8 lg:py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 sm:gap-6 shadow-lg">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            const stagger = `anim-stagger-${Math.min(idx + 1, 5)}`;
            return (
              <div
                key={pillar.title}
                className={`anim-reveal ${stagger} group flex items-start gap-3.5 transition-transform duration-200 hover:-translate-y-0.5`}
              >
                <span
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-gold-accent/50 text-gold-accent shrink-0 transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-sm font-semibold text-light-on-primary leading-snug">
                    {pillar.title}
                  </h2>
                  <p className="font-body text-xs leading-[18px] text-light-on-primary/80">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
