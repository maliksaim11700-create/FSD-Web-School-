import { ArrowRight, Calendar, CheckCircle2 } from 'lucide-react';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { SmartImage } from './SmartImage';

export interface SavedApplication {
  referenceId: string;
  studentName: string;
  grade: string;
  submittedAt: string;
}

interface AdmissionsSectionProps {
  onApplyNow: () => void;
  onScheduleTour: () => void;
  savedApplication: SavedApplication | null;
}

export function AdmissionsSection({
  onApplyNow,
  onScheduleTour,
  savedApplication,
}: AdmissionsSectionProps) {
  const { settings } = useSiteSettings();
  return (
    <section id="admissions" className="py-16 bg-light-surface">
      <div
        id="admissions-cta"
        className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 items-center gap-gutter-xl"
      >
        <div className="anim-reveal lg:col-span-5">
          <div className="anim-hover-lift rounded-lg overflow-hidden border border-light-outline-variant/50 shadow-sm">
            <SmartImage
              src={settings.images.admissionsStudents}
              alt={`${settings.schoolName} students outdoors`}
              fallbackLabel={`${settings.schoolName} Admissions`}
              className="w-full h-72 object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        </div>
        <div className="anim-reveal anim-stagger-2 lg:col-span-7 flex flex-col items-start gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
            {settings.admissionsEyebrow || 'Admissions'}
          </span>
          <h2 className="font-headline font-bold text-[26px] leading-[34px] md:text-[34px] md:leading-[42px] text-light-primary text-balance">
            {settings.admissionsTitle || 'Begin Your Journey Toward a Bright Future'}
          </h2>
          <p className="font-body text-sm leading-[22px] text-light-on-surface-variant max-w-prose text-pretty">
            {settings.admissionsSubtitle ||
              'Join a community where your child will be inspired, supported, and empowered to achieve their academic and personal dreams. Applications for the 2027–28 academic year are open.'}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onApplyNow}
              className="anim-hover-lift inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-secondary-container text-light-on-secondary-container text-sm font-semibold uppercase tracking-wide whitespace-nowrap transition-opacity duration-150 hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              <span>{settings.admissionsPrimaryButton || 'Apply Now'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onScheduleTour}
              className="anim-hover-lift inline-flex items-center justify-center gap-2 px-6 py-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-sm font-semibold uppercase tracking-wide whitespace-nowrap transition-colors duration-150 hover:bg-light-surface-container-low cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{settings.admissionsSecondaryButton || 'Schedule a Tour'}</span>
            </button>
          </div>

          {savedApplication && (
            <div className="mt-2 inline-flex items-center gap-2 text-xs text-success bg-light-surface-container-lowest border border-light-outline-variant/60 rounded px-3.5 py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Latest inquiry saved for <strong>{savedApplication.studentName}</strong> (
                {savedApplication.grade}) · Ref{' '}
                <span className="font-mono tabular-nums">{savedApplication.referenceId}</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
