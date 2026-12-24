import { Award, Building2, GraduationCap, Presentation, Users } from 'lucide-react';

const METRICS = [
  { icon: Building2, value: '25+', label: 'Years of Excellence' },
  { icon: Users, value: '1,500+', label: 'Students Enrolled' },
  { icon: Presentation, value: '120+', label: 'Qualified Teachers' },
  { icon: Award, value: '100+', label: 'Awards Won' },
  { icon: GraduationCap, value: '98%', label: 'University Acceptance' },
];

export function MetricsBand() {
  return (
    <section aria-label="School achievements" className="bg-light-primary text-light-on-primary py-10">
      <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
        {METRICS.map((metric, idx) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className={`anim-reveal anim-stagger-${Math.min(idx + 1, 5)} group flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5`}
            >
              <Icon
                className="w-9 h-9 text-gold-accent shrink-0 transition-transform duration-200 group-hover:scale-110"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <div className="flex flex-col leading-tight">
                <span className="font-headline text-[26px] font-bold text-gold-accent tabular-nums">
                  {metric.value}
                </span>
                <span className="font-body text-xs text-light-on-primary/85 mt-0.5">
                  {metric.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
