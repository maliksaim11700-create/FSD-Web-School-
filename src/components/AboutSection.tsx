import { ArrowRight, Globe, GraduationCap, Heart, Trophy, Users, UsersRound } from 'lucide-react';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { SmartImage } from './SmartImage';

interface AboutSectionProps {
  onLearnMore?: () => void;
}

const MINI_STATS = [
  { icon: Users, value: '25+', label: 'Years of Excellence' },
  { icon: UsersRound, value: '1,500+', label: 'Happy Students' },
  { icon: Trophy, value: '100+', label: 'Awards Won' },
];

const HIGHLIGHT_CARDS = [
  {
    icon: GraduationCap,
    value: '15:1',
    label: 'Student-Teacher Ratio',
    iconBg: 'bg-light-surface-container text-light-primary',
  },
  {
    icon: Heart,
    value: '30+',
    label: 'Clubs & Activities',
    iconBg: 'bg-light-secondary-container/25 text-light-secondary',
  },
  {
    icon: Globe,
    value: '20+',
    label: 'Countries Represented',
    iconBg: 'bg-light-surface-container text-light-primary',
  },
];

export function AboutSection({ onLearnMore }: AboutSectionProps) {
  const { settings } = useSiteSettings();
  return (
    <section id="about" className="py-16 bg-light-surface">
      <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 items-center gap-gutter-xl">
        {/* Left Text & Mini Stats */}
        <div className="anim-reveal lg:col-span-5 flex flex-col items-start gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
            {settings.aboutEyebrow || 'About Our School'}
          </span>
          <h2 className="font-headline font-bold text-[26px] leading-[34px] md:text-[34px] md:leading-[42px] text-light-primary text-balance">
            {settings.aboutTitleLine1 || 'Excellence in Education'}
            <br />
            <span className="text-light-secondary">
              {settings.aboutTitleLine2 || 'Character for Life'}
            </span>
          </h2>
          <p className="font-body text-sm leading-[22px] text-light-on-surface-variant text-pretty">
            {settings.aboutDescription ||
              `At ${settings.schoolName}, we believe in developing curious minds, strong values, and confident individuals ready to make a difference in the world.`}
          </p>
          {onLearnMore && (
            <button
              type="button"
              onClick={onLearnMore}
              className="mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-sm font-semibold uppercase tracking-wide whitespace-nowrap transition-colors duration-150 hover:bg-light-primary-container cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span>Learn More About Us</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}

          <div className="grid grid-cols-3 gap-4 pt-5 mt-2 w-full border-t border-light-outline-variant/50">
            {MINI_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex items-start gap-2">
                  <Icon
                    className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col leading-tight">
                    <span className="font-title text-base font-semibold text-light-primary tabular-nums">
                      {stat.value}
                    </span>
                    <span className="font-body text-xs text-light-on-surface-variant mt-0.5">
                      {stat.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Campus Photo */}
        <div className="anim-reveal anim-stagger-2 lg:col-span-4">
          <div className="anim-hover-lift rounded-lg overflow-hidden border border-light-outline-variant/50 shadow-sm">
            <SmartImage
              src={settings.images.campusBuilding}
              alt={`${settings.schoolName} campus building`}
              fallbackLabel={settings.campusLabel}
              className="w-full h-72 lg:h-80 object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        </div>

        {/* Right Highlight Stat Cards */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {HIGHLIGHT_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`anim-reveal anim-stagger-${Math.min(idx + 2, 5)} anim-hover-lift bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-4 shadow-sm flex items-center gap-4`}
              >
                <span
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-full shrink-0 ${card.iconBg}`}
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="font-headline text-xl font-bold text-light-primary tabular-nums">
                    {card.value}
                  </span>
                  <span className="font-body text-xs text-light-on-surface-variant mt-0.5">
                    {card.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
