import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { CAMPUS_LIFE_ITEMS, NEWS_EVENTS, type NewsEventItem } from '../data/schoolData';
import { SmartImage } from './SmartImage';

interface CampusLifeAndNewsProps {
  onSelectArticle: (item: NewsEventItem) => void;
  rsvpedEventIds: string[];
  onToggleRsvp: (eventId: string) => void;
}

export function CampusLifeAndNews({
  onSelectArticle,
  rsvpedEventIds,
  onToggleRsvp,
}: CampusLifeAndNewsProps) {
  const [activeCampusId, setActiveCampusId] = useState(CAMPUS_LIFE_ITEMS[0].id);
  const [newsFilter, setNewsFilter] = useState<'All' | 'Event' | 'News'>('All');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('General Inquiry');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const activeCampus =
    CAMPUS_LIFE_ITEMS.find((item) => item.id === activeCampusId) || CAMPUS_LIFE_ITEMS[0];

  const filteredNews =
    newsFilter === 'All' ? NEWS_EVENTS : NEWS_EVENTS.filter((item) => item.type === newsFilter);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = contactEmail.trim();
    if (!contactName.trim() || !trimmedEmail || !contactMessage.trim()) {
      setContactError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setContactError('Please enter a valid email address.');
      return;
    }
    setContactError('');
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <>
      {/* Campus Life Section */}
      <section
        id="campus-life"
        className="py-16 bg-light-surface-container-lowest border-t border-light-outline-variant/40"
      >
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2 max-w-xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
                Campus Life
              </span>
              <h2 className="font-headline font-bold text-[26px] leading-[34px] md:text-[34px] md:leading-[42px] text-light-primary text-balance">
                Life Beyond the Classroom
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Campus life areas"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-light-surface-container rounded-md self-start md:self-auto"
            >
              {CAMPUS_LIFE_ITEMS.map((item) => {
                const isSelected = item.id === activeCampusId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCampusId(item.id)}
                    className={`px-3.5 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-primary'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-gutter-xl">
            <div className="lg:col-span-6 rounded-lg overflow-hidden border border-light-outline-variant/50 shadow-sm min-h-[280px]">
              <SmartImage
                src={activeCampus.image}
                alt={activeCampus.alt}
                fallbackLabel={activeCampus.title}
                className="w-full h-72 lg:h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center gap-4">
              <h3 className="font-headline font-bold text-2xl text-light-primary">
                {activeCampus.title}
              </h3>
              <p className="font-body text-sm leading-[24px] text-light-on-surface-variant">
                {activeCampus.summary}
              </p>

              <ul className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant/40">
                {activeCampus.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 text-sm text-light-on-surface"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 mt-2 border-t border-light-outline-variant/40 flex items-baseline gap-3">
                <span className="font-headline text-3xl font-bold text-light-primary tabular-nums">
                  {activeCampus.statValue}
                </span>
                <span className="text-xs font-medium text-light-on-surface-variant">
                  {activeCampus.statLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* News & Events Section */}
      <section
        id="news-events"
        className="py-16 bg-light-surface border-t border-light-outline-variant/40"
      >
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
                News &amp; Events
              </span>
              <h2 className="font-headline font-bold text-[26px] leading-[34px] md:text-[34px] md:leading-[42px] text-light-primary text-balance">
                Stories &amp; Upcoming Gatherings
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-light-surface-container rounded-md self-start sm:self-auto">
              {(['All', 'Event', 'News'] as const).map((filter) => {
                const isActive = newsFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setNewsFilter(filter)}
                    className={`px-3.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isActive
                        ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-primary'
                    }`}
                  >
                    {filter === 'All' ? 'All Updates' : `${filter}s`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {filteredNews.map((item) => {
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

                  <h3 className="font-headline font-bold text-xl text-light-primary leading-snug">
                    {item.title}
                  </h3>
                  <p className="font-body text-sm leading-[22px] text-light-on-surface-variant">
                    {item.excerpt}
                  </p>

                  <div className="mt-auto pt-3 flex flex-wrap items-center gap-4 border-t border-light-outline-variant/40">
                    <button
                      type="button"
                      onClick={() => onSelectArticle(item)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-light-primary hover:text-light-secondary transition-colors cursor-pointer"
                    >
                      <span>{item.type === 'Event' ? 'Event Details' : 'Read Story'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    {item.type === 'Event' && (
                      <button
                        type="button"
                        onClick={() => onToggleRsvp(item.id)}
                        className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                          isRsvped
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-secondary-container text-light-on-secondary-container hover:opacity-90'
                        }`}
                      >
                        {isRsvped ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Seat Reserved</span>
                          </>
                        ) : (
                          <span>RSVP Now</span>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className="py-16 bg-light-surface-container-lowest border-t border-light-outline-variant/40"
      >
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-light-secondary">
                Contact
              </span>
              <h2 className="font-headline font-bold text-[26px] leading-[34px] md:text-[34px] md:leading-[42px] text-light-primary text-balance">
                We&apos;d Love to Hear From You
              </h2>
              <p className="font-body text-sm leading-[22px] text-light-on-surface-variant">
                Reach out to our Admissions or Administration offices with questions about
                enrollment, campus visits, transport, or community partnerships.
              </p>
            </div>

            <div className="flex flex-col gap-4 pt-2 border-t border-light-outline-variant/50 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-primary">Campus Address</div>
                  <div className="text-light-on-surface-variant">
                    123 Education Lane, Faisalabad
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-primary">Phone</div>
                  <a
                    href="tel:+92415551234"
                    className="text-light-on-surface-variant hover:text-light-primary tabular-nums"
                  >
                    +92 (41) 555-1234
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-primary">Email</div>
                  <a
                    href="mailto:info@fsdwebschool.edu"
                    className="text-light-on-surface-variant hover:text-light-primary"
                  >
                    info@fsdwebschool.edu
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-primary">Office Hours</div>
                  <div className="text-light-on-surface-variant tabular-nums">
                    Monday – Friday, 7:45 AM – 4:30 PM
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-light-surface border border-light-outline-variant/60 rounded-lg p-6 lg:p-8">
            <h3 className="font-headline font-bold text-xl text-light-primary mb-1">
              Send an Inquiry
            </h3>
            <p className="text-xs text-light-on-surface-variant mb-5">
              Our admissions team typically responds within one business day.
            </p>

            {contactSent ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 flex flex-col items-start gap-3">
                <div className="inline-flex items-center gap-2 text-success font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Thank you — your message has been received.</span>
                </div>
                <p className="text-sm text-light-on-surface-variant">
                  A member of the FSD Web School team will follow up at the
                  email address you provided.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="text-xs font-semibold uppercase tracking-wide text-light-primary underline underline-offset-4 cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} noValidate className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-name" className="text-xs font-semibold text-light-primary">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your name"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-email" className="text-xs font-semibold text-light-primary">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-topic" className="text-xs font-semibold text-light-primary">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={contactTopic}
                    onChange={(e) => setContactTopic(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option>General Inquiry</option>
                    <option>Admissions &amp; Scholarships</option>
                    <option>Campus Tour Request</option>
                    <option>Academics &amp; Curriculum</option>
                    <option>Careers at FSD Web School</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-message" className="text-xs font-semibold text-light-primary">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="How can we help your family?"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary resize-y"
                  />
                </div>

                {contactError && (
                  <p role="alert" className="text-xs font-medium text-light-error">
                    {contactError}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-sm font-semibold uppercase tracking-wide whitespace-nowrap transition-colors duration-150 hover:bg-light-primary-container cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <span>Send Message</span>
                    <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
