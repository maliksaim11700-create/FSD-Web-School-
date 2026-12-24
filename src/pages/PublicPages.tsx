import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AboutSection } from '../components/AboutSection';
import { AdmissionsSection, type SavedApplication } from '../components/AdmissionsSection';
import { HeroSection } from '../components/HeroSection';
import { MetricsBand } from '../components/MetricsBand';
import { ProgramsSection } from '../components/ProgramsSection';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { SmartImage } from '../components/SmartImage';
import {
  CAMPUS_LIFE_ITEMS,
  LEADERSHIP_TEAM,
  NEWS_EVENTS,
  PROGRAMS,
  SCHOOL_CALENDAR,
  type NewsEventItem,
  type ProgramInfo,
} from '../data/schoolData';

function PageBanner({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="bg-light-primary text-light-on-primary py-12 lg:py-16">
      <div className="anim-reveal max-w-7xl mx-auto px-page-margin flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs text-light-on-primary/70">
          <Link to="/" className="hover:text-gold-accent transition-colors">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-gold-accent font-medium">{eyebrow}</span>
        </div>
        <h1 className="font-headline font-bold text-3xl md:text-5xl text-balance">{title}</h1>
        <p className="text-sm md:text-base text-light-on-primary/85 max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
}

const HOME_SECTIONS = [
  {
    path: '/student-notices',
    label: 'Student Updates',
    title: 'Holidays & Datesheets',
    desc: 'Read official school head announcements for holidays, exam datesheets, and important alerts.',
  },
  {
    path: '/results',
    label: 'Exam Results',
    title: 'Check Your Result Card',
    desc: 'Enter your Roll Number, Class, and Section to view and print your official exam result.',
  },
  {
    path: '/about',
    label: 'About Us',
    title: 'Our Story & Leadership',
    desc: 'Founded in 1998, learn about our mission, vision, and academic leadership team.',
  },
  {
    path: '/academics',
    label: 'Academics',
    title: 'Programs & Curriculum',
    desc: 'Structured pathways from Early Years to High School plus Web Engineering labs.',
  },
  {
    path: '/admissions',
    label: 'Admissions',
    title: 'Apply for 2027–28',
    desc: 'Review our four-step admissions process, schedule a tour, or submit an application.',
  },
  {
    path: '/campus-life',
    label: 'Campus Life',
    title: 'Clubs, Sports & Arts',
    desc: 'Explore robotics clubs, athletics, student houses, and life beyond the classroom.',
  },
  {
    path: '/news-events',
    label: 'News & Events',
    title: 'Updates & Calendar',
    desc: 'Read campus announcements, competition highlights, and upcoming key dates.',
  },
  {
    path: '/contact',
    label: 'Contact',
    title: 'Visit or Message Us',
    desc: 'Find our Faisalabad campus address, office hours, and admissions inquiry form.',
  },
];

export function HomePage({ onWatchVideo }: { onWatchVideo: () => void }) {
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  return (
    <>
      <HeroSection onDiscoverClick={() => navigate('/about')} onWatchVideo={onWatchVideo} />
      <MetricsBand />

      {/* Clean directory to each dedicated page */}
      <section className="py-16 bg-light-surface">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-8">
          <div className="anim-reveal flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
                {settings.exploreEyebrow || 'Explore Our Campus'}
              </span>
              <h2 className="font-headline font-bold text-[26px] md:text-[34px] text-light-primary mt-1">
                {settings.exploreTitle || `Discover ${settings.schoolName}`}
              </h2>
            </div>
            <Link
              to="/admissions"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-light-primary hover:text-light-secondary"
            >
              <span>Admissions Open</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {HOME_SECTIONS.map((item, idx) => (
              <Link
                key={item.path}
                to={item.path}
                className={`anim-reveal anim-stagger-${Math.min(idx + 1, 6)} anim-hover-lift group bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-6 flex flex-col gap-2 shadow-sm hover:border-light-primary hover:shadow-md`}
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
                  {item.label}
                </span>
                <h3 className="font-headline font-bold text-xl text-light-primary group-hover:text-light-primary-container">
                  {item.title}
                </h3>
                <p className="text-sm text-light-on-surface-variant leading-relaxed flex-1">
                  {item.desc}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-light-primary group-hover:text-light-secondary">
                  <span>Open {item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <PageBanner
        eyebrow="About Us"
        title="Excellence in Education, Character for Life"
        description="Founded in 1998, FSD Web School combines strong academic traditions with forward-looking web engineering, sciences, and global citizenship."
      />
      <AboutSection />
      <section className="py-16 bg-light-surface-container-lowest border-t border-light-outline-variant/40">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-light-surface border border-light-outline-variant/60 rounded-lg p-8">
              <h2 className="font-headline font-bold text-2xl text-light-primary mb-3">Our Mission</h2>
              <p className="text-sm leading-relaxed text-light-on-surface-variant">
                To deliver an intellectually rigorous, compassionate education that equips every
                student with curiosity, technical fluency, moral clarity, and confidence to serve a
                rapidly changing world.
              </p>
            </div>
            <div className="bg-light-surface border border-light-outline-variant/60 rounded-lg p-8">
              <h2 className="font-headline font-bold text-2xl text-light-primary mb-3">Our Vision</h2>
              <p className="text-sm leading-relaxed text-light-on-surface-variant">
                A welcoming campus community where young innovators discover their strengths,
                collaborate across cultures, and graduate ready for leading universities and
                impactful careers.
              </p>
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
              School Leadership
            </span>
            <h2 className="font-headline font-bold text-3xl text-light-primary mt-1 mb-6">
              Academic Leadership Team
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {LEADERSHIP_TEAM.map((leader) => (
                <div
                  key={leader.name}
                  className="border border-light-outline-variant/60 rounded-md p-5 bg-light-surface"
                >
                  <h3 className="font-title text-base font-semibold text-light-primary">
                    {leader.name}
                  </h3>
                  <p className="text-xs font-semibold text-light-secondary mt-0.5">{leader.role}</p>
                  <p className="text-xs text-light-on-surface-variant mt-2.5 leading-relaxed">
                    {leader.bio}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <MetricsBand />
    </>
  );
}

export function AcademicsPage({
  onSelectProgram,
  onApplyForProgram,
}: {
  onSelectProgram: (program: ProgramInfo) => void;
  onApplyForProgram: (label: string) => void;
}) {
  return (
    <>
      <PageBanner
        eyebrow="Academics"
        title="Comprehensive Academic Programs"
        description="Structured learning pathways from Early Years through High School, complemented by modern Computer Science, Web Development, and Co-Curricular enrichment."
      />
      <ProgramsSection
        onSelectProgram={onSelectProgram}
        onViewAllPrograms={() => onSelectProgram(PROGRAMS[3])}
      />
      <section className="py-16 bg-light-surface border-t border-light-outline-variant/40">
        <div className="max-w-7xl mx-auto px-page-margin">
          <h2 className="font-headline font-bold text-2xl md:text-3xl text-light-primary mb-6">
            Division Comparison
          </h2>
          <div className="overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-light-outline-variant/60 text-xs uppercase tracking-wider text-light-on-surface-variant">
                  <th className="py-3.5 px-5 font-semibold">Program</th>
                  <th className="py-3.5 px-5 font-semibold">Ages / Grades</th>
                  <th className="py-3.5 px-5 font-semibold">Daily Schedule</th>
                  <th className="py-3.5 px-5 font-semibold">Class Ratio</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {PROGRAMS.map((p) => (
                  <tr key={p.id} className="hover:bg-light-surface/70">
                    <td className="py-3.5 px-5 font-semibold text-light-primary whitespace-nowrap">
                      {p.title}
                    </td>
                    <td className="py-3.5 px-5 text-light-secondary font-medium tabular-nums whitespace-nowrap">
                      {p.ageOrGrade}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-light-on-surface-variant tabular-nums">
                      {p.hours}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-light-on-surface-variant whitespace-nowrap">
                      {p.ratio}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onApplyForProgram(`${p.title} (${p.ageOrGrade})`)}
                        className="text-xs font-semibold text-light-primary hover:text-light-secondary underline underline-offset-4 cursor-pointer"
                      >
                        Apply
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}

export function AdmissionsPage({
  onApplyNow,
  onScheduleTour,
  savedApplication,
}: {
  onApplyNow: () => void;
  onScheduleTour: () => void;
  savedApplication: SavedApplication | null;
}) {
  const steps = [
    { num: '01', title: 'Submit Online Inquiry', desc: 'Share student details, intended grade level, and family contact information.' },
    { num: '02', title: 'Campus Tour & Briefing', desc: 'Visit our classrooms and science/web labs with our Admissions Office.' },
    { num: '03', title: 'Student Readiness Review', desc: 'A supportive grade-level conversation and foundational placement check.' },
    { num: '04', title: 'Offer & Enrollment', desc: 'Confirm your seat, submit transcripts, and receive Teacher/Parent portal credentials.' },
  ];

  return (
    <>
      <PageBanner
        eyebrow="Admissions"
        title="Join FSD Web School"
        description="Applications are now open for the 2027–28 academic year across Early Years, Primary, Middle, and High School divisions."
      />
      <AdmissionsSection
        onApplyNow={onApplyNow}
        onScheduleTour={onScheduleTour}
        savedApplication={savedApplication}
      />
      <section className="py-16 bg-light-surface-container-lowest border-t border-light-outline-variant/40">
        <div className="max-w-7xl mx-auto px-page-margin">
          <h2 className="font-headline font-bold text-2xl md:text-3xl text-light-primary mb-8">
            Four-Step Admissions Process
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((s) => (
              <div
                key={s.num}
                className="bg-light-surface border border-light-outline-variant/60 rounded-md p-6 flex flex-col gap-2"
              >
                <span className="font-headline text-2xl font-bold text-light-secondary tabular-nums">
                  {s.num}
                </span>
                <h3 className="font-title text-base font-semibold text-light-primary">{s.title}</h3>
                <p className="text-xs leading-relaxed text-light-on-surface-variant">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function CampusLifePage() {
  const { settings } = useSiteSettings();
  const [activeId, setActiveId] = useState(CAMPUS_LIFE_ITEMS[0].id);
  const rawActive = CAMPUS_LIFE_ITEMS.find((i) => i.id === activeId) || CAMPUS_LIFE_ITEMS[0];
  const campusImageMap: Record<string, string> = {
    athletics: settings.images.programCocurricular,
    'academics-labs': settings.images.programHigh,
    community: settings.images.admissionsStudents,
  };
  const active = { ...rawActive, image: campusImageMap[rawActive.id] || rawActive.image };

  return (
    <>
      <PageBanner
        eyebrow="Campus Life"
        title="Life Beyond the Classroom"
        description="Explore athletics, robotics and web engineering clubs, student houses, performing arts, and our diverse campus community."
      />
      <section className="py-16 bg-light-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-8">
          <div
            role="tablist"
            aria-label="Campus life areas"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-light-surface-container rounded-md self-start"
          >
            {CAMPUS_LIFE_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === activeId}
                onClick={() => setActiveId(item.id)}
                className={`px-4 py-2 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  item.id === activeId
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8">
            <div className="lg:col-span-6 rounded-lg overflow-hidden border border-light-outline-variant/50 shadow-sm min-h-[300px]">
              <SmartImage
                src={active.image}
                alt={active.alt}
                fallbackLabel={active.title}
                className="w-full h-80 lg:h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center gap-4">
              <h2 className="font-headline font-bold text-3xl text-light-primary">{active.title}</h2>
              <p className="text-sm leading-relaxed text-light-on-surface-variant">{active.summary}</p>
              <ul className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant/40">
                {active.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-light-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4 border-t border-light-outline-variant/40 flex items-baseline gap-3">
                <span className="font-headline text-3xl font-bold text-light-primary tabular-nums">
                  {active.statValue}
                </span>
                <span className="text-xs font-medium text-light-on-surface-variant">{active.statLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function NewsEventsPage({
  onSelectArticle,
  rsvpedEventIds,
  onToggleRsvp,
}: {
  onSelectArticle: (item: NewsEventItem) => void;
  rsvpedEventIds: string[];
  onToggleRsvp: (eventId: string) => void;
}) {
  const [filter, setFilter] = useState<'All' | 'Event' | 'News'>('All');
  const items = filter === 'All' ? NEWS_EVENTS : NEWS_EVENTS.filter((n) => n.type === filter);

  return (
    <>
      <PageBanner
        eyebrow="News & Events"
        title="Stories, Achievements & Calendar"
        description="Stay up to date with academic highlights, student competitions, concerts, and upcoming admissions dates at FSD Web School."
      />
      <section className="py-16 bg-light-surface">
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="inline-flex items-center gap-1 p-1 bg-light-surface-container rounded-md self-start">
              {(['All', 'Event', 'News'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3.5 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    filter === tab
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {tab === 'All' ? 'All Updates' : `${tab}s`}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-5">
              {items.map((item) => {
                const isRsvped = rsvpedEventIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 flex flex-col gap-3 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant">
                      <span className="font-semibold text-light-secondary">{item.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.location}</span>
                    </div>
                    <h2 className="font-headline font-bold text-xl text-light-primary">{item.title}</h2>
                    <p className="text-sm text-light-on-surface-variant leading-relaxed">{item.excerpt}</p>
                    <div className="pt-3 flex flex-wrap items-center gap-4 border-t border-light-outline-variant/40">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(item)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-light-primary hover:text-light-secondary cursor-pointer"
                      >
                        <span>{item.type === 'Event' ? 'Event Details' : 'Read Story'}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      {item.type === 'Event' && (
                        <button
                          type="button"
                          onClick={() => onToggleRsvp(item.id)}
                          className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                            isRsvped
                              ? 'bg-light-primary text-light-on-primary'
                              : 'bg-light-secondary-container text-light-on-secondary-container hover:opacity-90'
                          }`}
                        >
                          {isRsvped ? 'Seat Reserved' : 'RSVP Now'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-light-secondary" aria-hidden="true" />
              <h2 className="font-headline font-bold text-xl text-light-primary">2027 Key Dates</h2>
            </div>
            <div className="divide-y divide-light-outline-variant/40">
              {SCHOOL_CALENDAR.map((entry) => (
                <div key={entry.term} className="py-3 flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-light-primary">{entry.term}</span>
                  <span className="text-xs font-semibold text-light-secondary tabular-nums">
                    {entry.date}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export function ContactPage() {
  const { settings } = useSiteSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      <PageBanner
        eyebrow="Contact"
        title="Get in Touch With Us"
        description={`Have questions about admissions, programs, campus tours, or faculty portals? Reach out to our ${settings.campusLabel} office.`}
      />
      <section className="py-16 bg-light-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <h2 className="font-headline font-bold text-2xl text-light-primary">Campus Directory</h2>
            <div className="flex flex-col gap-4 pt-2 border-t border-light-outline-variant/50 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-primary">Campus Address</div>
                  <div className="text-light-on-surface-variant">{settings.address}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-primary">Phone</div>
                  <a
                    href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                    className="text-light-on-surface-variant tabular-nums"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-primary">Email</div>
                  <a href={`mailto:${settings.email}`} className="text-light-on-surface-variant">
                    {settings.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-primary">Office Hours</div>
                  <div className="text-light-on-surface-variant tabular-nums">
                    {settings.officeHours}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-light-surface border border-light-outline-variant/60 rounded-lg p-6 lg:p-8">
            <h2 className="font-headline font-bold text-xl text-light-primary mb-1">
              Send an Inquiry
            </h2>
            <p className="text-xs text-light-on-surface-variant mb-5">
              Our admissions team typically responds within one business day.
            </p>
            {sent ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 flex flex-col items-start gap-3">
                <div className="inline-flex items-center gap-2 text-success font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Thank you — your message has been received.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-xs font-semibold uppercase tracking-wide text-light-primary underline underline-offset-4 cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="page-contact-name" className="text-xs font-semibold text-light-primary">
                      Full Name
                    </label>
                    <input
                      id="page-contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="page-contact-email" className="text-xs font-semibold text-light-primary">
                      Email Address
                    </label>
                    <input
                      id="page-contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="page-contact-topic" className="text-xs font-semibold text-light-primary">
                    Topic
                  </label>
                  <select
                    id="page-contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option>General Inquiry</option>
                    <option>Admissions &amp; Scholarships</option>
                    <option>Campus Tour Request</option>
                    <option>Academics &amp; Curriculum</option>
                    <option>Teacher Portal Support</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="page-contact-msg" className="text-xs font-semibold text-light-primary">
                    Message
                  </label>
                  <textarea
                    id="page-contact-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help?"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
                {error && (
                  <p role="alert" className="text-xs font-medium text-light-error">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-fit inline-flex items-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-sm font-semibold uppercase tracking-wide hover:bg-light-primary-container cursor-pointer"
                >
                  <span>Send Message</span>
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
