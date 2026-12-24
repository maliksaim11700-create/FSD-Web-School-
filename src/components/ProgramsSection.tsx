import { ArrowRight } from 'lucide-react';
import { PROGRAMS, type ProgramInfo } from '../data/schoolData';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { SmartImage } from './SmartImage';

interface ProgramsSectionProps {
  onSelectProgram: (program: ProgramInfo) => void;
  onViewAllPrograms: () => void;
}

export function ProgramsSection({ onSelectProgram, onViewAllPrograms }: ProgramsSectionProps) {
  const { settings } = useSiteSettings();
  const programImageMap: Record<string, string> = {
    'early-years': settings.images.programEarlyYears,
    'primary-school': settings.images.programPrimary,
    'middle-school': settings.images.programMiddle,
    'high-school': settings.images.programHigh,
    'co-curricular': settings.images.programCocurricular,
  };

  return (
    <section
      id="academics"
      className="py-16 bg-light-surface-container-lowest border-t border-light-outline-variant/40"
    >
      <div className="max-w-7xl mx-auto px-page-margin flex flex-col items-center gap-8">
        <div className="anim-reveal text-center max-w-2xl flex flex-col items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
            {settings.academicsEyebrow || 'Academics'}
          </span>
          <h2 className="font-headline font-bold text-[26px] leading-[34px] md:text-[34px] md:leading-[42px] text-light-primary text-balance">
            {settings.academicsTitle || 'Discover Our Programs'}
          </h2>
          <p className="font-body text-sm leading-[22px] text-light-on-surface-variant text-pretty">
            {settings.academicsSubtitle ||
              'A comprehensive curriculum designed to inspire and challenge every learner.'}
          </p>
        </div>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
          {PROGRAMS.map((rawProgram, idx) => {
            const program = { ...rawProgram, image: programImageMap[rawProgram.id] || rawProgram.image };
            return (
            <button
              key={program.id}
              type="button"
              onClick={() => onSelectProgram(program)}
              className={`anim-reveal anim-stagger-${Math.min(idx + 1, 5)} anim-hover-lift group text-left h-full bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md overflow-hidden shadow-sm flex flex-col hover:shadow-md hover:border-light-primary/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary`}
            >
              <div className="w-full h-36 overflow-hidden bg-light-surface-container">
                <SmartImage
                  src={program.image}
                  alt={program.alt}
                  fallbackLabel={program.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4 flex flex-col gap-1.5 flex-1">
                <h3 className="font-title text-base font-semibold text-light-primary group-hover:text-light-secondary transition-colors">
                  {program.title}
                </h3>
                <p className="font-body text-xs leading-[18px] text-light-on-surface-variant">
                  {program.tagline}
                </p>
                <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-xs font-semibold text-light-secondary">
                  <span className="tabular-nums">{program.ageOrGrade}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 opacity-0 -translate-x-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onViewAllPrograms}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-sm font-semibold uppercase tracking-wide whitespace-nowrap transition-colors duration-150 hover:bg-light-primary-container cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span>View All Programs</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
