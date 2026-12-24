import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Quote,
  Star,
  X,
} from 'lucide-react';
import { MENU_ITEMS } from '../data/menu';
import {
  DEFAULT_GUESTBOOK_FORM,
  INITIAL_GUESTBOOK_ENTRIES,
  MAX_GUESTBOOK_MESSAGE_LENGTH,
  computeAverageRating,
  createGuestbookEntry,
  getVisibleWindowIndices,
  stepCarouselIndex,
  validateGuestbookForm,
  type GuestbookEntry,
  type GuestbookFormErrors,
  type GuestbookFormValues,
} from '../utils/guestbook';

gsap.registerPlugin(ScrollTrigger);

const GUESTBOOK_STORAGE_KEY = 'merry_christmas_cafe_guestbook_v1';

interface GuestbookSectionProps {
  reducedMotion: boolean;
}

function getResponsiveVisibleCount(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

function loadSavedVisitorEntries(): GuestbookEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUESTBOOK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestbookEntry =>
        Boolean(item && typeof item.id === 'string' && typeof item.guestName === 'string' && typeof item.message === 'string')
    );
  } catch {
    return [];
  }
}

export function GuestbookSection({ reducedMotion }: GuestbookSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  const [entries, setEntries] = useState<GuestbookEntry[]>(() => [
    ...loadSavedVisitorEntries(),
    ...INITIAL_GUESTBOOK_ENTRIES,
  ]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(getResponsiveVisibleCount);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState<GuestbookFormValues>(DEFAULT_GUESTBOOK_FORM);
  const [formErrors, setFormErrors] = useState<GuestbookFormErrors>({});
  const [statusMessage, setStatusMessage] = useState('');

  // Track responsive card slot count cleanly
  useEffect(() => {
    const onResize = () => {
      setVisibleCount(getResponsiveVisibleCount());
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Gentle scroll reveal on arrival
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.guestbook-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Gentle automatic carousel advance (respects reducedMotion, hover, and form focus)
  useEffect(() => {
    if (reducedMotion || isAutoPaused || isHovering || formOpen || entries.length <= 1) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => stepCarouselIndex(prev, 1, entries.length));
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [reducedMotion, isAutoPaused, isHovering, formOpen, entries.length]);

  const handleStep = (delta: number) => {
    setActiveIndex((prev) => stepCarouselIndex(prev, delta, entries.length));
  };

  const handleCarouselKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleStep(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handleStep(-1);
    }
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateGuestbookForm(formValues);
    setFormErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const newEntry = createGuestbookEntry(formValues);
    setEntries((prev) => {
      const updated = [newEntry, ...prev];
      const visitorOnly = updated.filter((e) => e.isVisitorAdded);
      try {
        window.localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(visitorOnly));
      } catch {
        // Ignore storage quota issues
      }
      return updated;
    });

    setActiveIndex(0);
    setFormValues(DEFAULT_GUESTBOOK_FORM);
    setFormErrors({});
    setFormOpen(false);
    setStatusMessage(`Thank you, ${newEntry.guestName} — your note is now featured in our holiday guestbook.`);
  };

  const visibleIndices = getVisibleWindowIndices(activeIndex, entries.length, visibleCount);
  const ratingSummary = computeAverageRating(entries);

  return (
    <section
      id="guestbook"
      ref={sectionRef}
      className="relative py-16 sm:py-28 lg:py-32 overflow-x-clip border-t border-[#D9B54A]/15"
    >
      {/* z-0: Subtle candlelit pine gradient backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_25%_20%,rgba(143,29,36,0.14)_0%,#071611_55%,#06120E_100%)]"
      />

      {/* z-20: Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Header Row + Quantitative Rating Proof + Sign Guestbook Trigger */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8 sm:mb-12">
          <div className="max-w-2xl">
            <p className="guestbook-reveal flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#EBD07C] mb-2.5 sm:mb-4">
              <span className="h-px w-6 sm:w-8 bg-[#D9B54A]/65" aria-hidden="true" />
              <span>Holiday Guestbook · Visitor Stories</span>
            </p>
            <h2 className="guestbook-reveal font-serif text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.14] font-medium text-[#FBF7F0] mb-2.5 sm:mb-3.5">
              Warm Words From Our Fireside Tables
            </h2>
            <p className="guestbook-reveal text-sm sm:text-base text-[#DFD5C3] leading-relaxed">
              Handwritten notes left beside empty cocoa mugs, shared after snowy walks through Evergreen Lane.
            </p>
          </div>

          <div className="guestbook-reveal flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="text-left sm:text-right">
              <div className="flex items-center sm:justify-end gap-1.5 mb-0.5">
                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((starIdx) => (
                    <Star
                      key={starIdx}
                      className="w-3.5 h-3.5 text-[#EBD07C] fill-[#EBD07C]"
                    />
                  ))}
                </div>
                <span className="font-serif text-base sm:text-lg font-semibold text-[#FBF7F0] tabular-nums ml-1">
                  {ratingSummary.average} / 5.0
                </span>
              </div>
              <p className="text-xs text-[#C7B99F] tabular-nums">
                {ratingSummary.totalCount} Seasonal Guestbook Notes
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFormOpen((prev) => !prev);
                setFormErrors({});
              }}
              aria-expanded={formOpen}
              className="inline-flex items-center gap-2 h-11 px-4 sm:px-5 rounded-sm bg-[#8F1D24] hover:bg-[#A8242C] active:scale-[0.98] text-[#FBF7F0] border border-[#EBD07C]/40 text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
            >
              {formOpen ? (
                <>
                  <X className="w-4 h-4 text-[#EBD07C]" aria-hidden="true" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <BookOpen className="w-4 h-4 text-[#EBD07C]" aria-hidden="true" />
                  <span>Sign Guestbook</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Optional Inline Guestbook Sign-In Form */}
        {formOpen && (
          <form
            onSubmit={handleFormSubmit}
            noValidate
            data-testid="guestbook-form"
            className="mb-8 sm:mb-10 rounded-md bg-[#0B2018] border border-[#D9B54A]/35 p-5 sm:p-7 shadow-[0_20px_48px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#D9B54A]/18">
              <div>
                <h3 className="font-serif text-lg sm:text-xl text-[#FBF7F0]">
                  Add Your Winter Memory
                </h3>
                <p className="text-xs sm:text-sm text-[#C7B99F]">
                  Share what you sipped and how the parlor felt during your visit.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label
                  htmlFor="gb-name"
                  className="block text-xs font-medium text-[#EBD07C] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="gb-name"
                  type="text"
                  maxLength={40}
                  value={formValues.guestName}
                  onChange={(e) => {
                    setFormValues((prev) => ({ ...prev, guestName: e.target.value }));
                    setFormErrors((prev) => ({ ...prev, guestName: undefined }));
                  }}
                  placeholder="e.g. Devika Nair"
                  className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#071611] border border-[#D9B54A]/28 text-[#FBF7F0] placeholder:text-[#8E8473] focus:border-[#EBD07C] focus:outline-none"
                />
                {formErrors.guestName && (
                  <p role="alert" className="text-xs text-[#F2A3A8] mt-1">
                    {formErrors.guestName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gb-occasion"
                  className="block text-xs font-medium text-[#EBD07C] mb-1.5"
                >
                  Visit Occasion
                </label>
                <input
                  id="gb-occasion"
                  type="text"
                  maxLength={50}
                  value={formValues.occasion}
                  onChange={(e) => {
                    setFormValues((prev) => ({ ...prev, occasion: e.target.value }));
                    setFormErrors((prev) => ({ ...prev, occasion: undefined }));
                  }}
                  placeholder="e.g. Snowy Date Night"
                  className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#071611] border border-[#D9B54A]/28 text-[#FBF7F0] placeholder:text-[#8E8473] focus:border-[#EBD07C] focus:outline-none"
                />
                {formErrors.occasion && (
                  <p role="alert" className="text-xs text-[#F2A3A8] mt-1">
                    {formErrors.occasion}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gb-item"
                  className="block text-xs font-medium text-[#EBD07C] mb-1.5"
                >
                  Favorite Treat
                </label>
                <select
                  id="gb-item"
                  value={formValues.favoriteItem}
                  onChange={(e) =>
                    setFormValues((prev) => ({ ...prev, favoriteItem: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#071611] border border-[#D9B54A]/28 text-[#FBF7F0] focus:border-[#EBD07C] focus:outline-none"
                >
                  {MENU_ITEMS.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                  <option value="Full Winter Tasting">Full Winter Tasting</option>
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#EBD07C] mb-1.5">
                  Rating
                </span>
                <div role="group" aria-label="Choose rating" className="flex items-center gap-1.5 pt-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= formValues.rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} out of 5 stars`}
                        aria-pressed={formValues.rating === star}
                        onClick={() => setFormValues((prev) => ({ ...prev, rating: star }))}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-sm bg-[#071611] border border-[#D9B54A]/25 hover:border-[#EBD07C]/65 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A]"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            filled ? 'text-[#EBD07C] fill-[#EBD07C]' : 'text-[#6D6354]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="gb-message" className="text-xs font-medium text-[#EBD07C]">
                  Your Holiday Memory
                </label>
                <span className="text-xs text-[#B8AD9B] tabular-nums">
                  {formValues.message.length} / {MAX_GUESTBOOK_MESSAGE_LENGTH}
                </span>
              </div>
              <textarea
                id="gb-message"
                rows={3}
                maxLength={MAX_GUESTBOOK_MESSAGE_LENGTH}
                value={formValues.message}
                onChange={(e) => {
                  setFormValues((prev) => ({ ...prev, message: e.target.value }));
                  setFormErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="Tell future guests what made your visit feel like Christmas..."
                className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#071611] border border-[#D9B54A]/28 text-[#FBF7F0] placeholder:text-[#8E8473] focus:border-[#EBD07C] focus:outline-none resize-none"
              />
              {formErrors.message && (
                <p role="alert" className="text-xs text-[#F2A3A8] mt-1">
                  {formErrors.message}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="h-11 px-6 rounded-sm bg-[#8F1D24] hover:bg-[#A8242C] text-[#FBF7F0] border border-[#EBD07C]/45 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
              >
                Post to Guestbook
              </button>
            </div>
          </form>
        )}

        {statusMessage && (
          <p
            role="status"
            aria-live="polite"
            data-testid="guestbook-status"
            className="mb-6 text-xs sm:text-sm text-[#A3E0C0]"
          >
            {statusMessage}
          </p>
        )}

        {/* Carousel Region */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Holiday guestbook testimonials"
          tabIndex={0}
          onKeyDown={handleCarouselKeyDown}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          className="guestbook-reveal focus:outline-none"
        >
          <div
            data-testid="guestbook-track"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {visibleIndices.map((entryIdx, slotPos) => {
              const entry = entries[entryIdx];
              const isLead = slotPos === 0;
              return (
                <article
                  key={`${entry.id}-${activeIndex}-${slotPos}`}
                  data-testid="guestbook-card"
                  className={`relative flex flex-col justify-between rounded-md p-6 sm:p-7 border transition-colors duration-200 shadow-[0_14px_34px_rgba(0,0,0,0.38)] ${
                    isLead
                      ? 'bg-[#102B21] border-[#EBD07C]/55'
                      : 'bg-[#0B2018] border-[#D9B54A]/22'
                  }`}
                >
                  {/* Top hairline festive accent */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 inset-x-0 h-px ${
                      isLead
                        ? 'bg-gradient-to-r from-transparent via-[#EBD07C] to-transparent'
                        : 'bg-gradient-to-r from-transparent via-[#8F1D24]/70 to-transparent'
                    }`}
                  />

                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${entry.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-3.5 h-3.5 ${
                              starIdx < entry.rating
                                ? 'text-[#EBD07C] fill-[#EBD07C]'
                                : 'text-[#4C473D]'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <Quote className="w-5 h-5 text-[#D9B54A]/45 shrink-0" aria-hidden="true" />
                    </div>

                    <blockquote className="text-sm sm:text-[15px] leading-relaxed text-[#F3EBDC] mb-6">
                      “{entry.message}”
                    </blockquote>
                  </div>

                  <div className="pt-4 border-t border-[#D9B54A]/18">
                    <p className="font-serif text-base sm:text-lg font-medium text-[#FBF7F0]">
                      {entry.guestName}
                    </p>
                    <p className="text-xs text-[#EBD07C] mt-0.5">{entry.occasion}</p>
                    <p className="text-xs text-[#B8AD9B] mt-1.5 tabular-nums">
                      Ordered {entry.favoriteItem}
                      <span aria-hidden="true"> · </span>
                      {entry.dateLabel}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Carousel Controls Bar */}
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="group" aria-label="Guestbook pages">
              {entries.map((entry, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Show guestbook review by ${entry.guestName} (${index + 1} of ${entries.length})`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A] ${
                      isActive
                        ? 'w-8 bg-[#EBD07C]'
                        : 'w-2.5 bg-[#D9B54A]/30 hover:bg-[#D9B54A]/60'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsAutoPaused((prev) => !prev)}
                  aria-label={isAutoPaused ? 'Resume guestbook rotation' : 'Pause guestbook rotation'}
                  aria-pressed={isAutoPaused}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-sm bg-[#0B2018] hover:bg-[#102B21] border border-[#D9B54A]/28 text-[#DFD5C3] hover:text-[#EBD07C] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A]"
                >
                  {isAutoPaused ? (
                    <Play className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Pause className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous guestbook review"
                className="inline-flex items-center justify-center w-11 h-11 rounded-sm bg-[#0B2018] hover:bg-[#102B21] border border-[#D9B54A]/35 text-[#FBF7F0] hover:border-[#EBD07C]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A]"
              >
                <ChevronLeft className="w-5 h-5 text-[#EBD07C]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next guestbook review"
                className="inline-flex items-center justify-center w-11 h-11 rounded-sm bg-[#0B2018] hover:bg-[#102B21] border border-[#D9B54A]/35 text-[#FBF7F0] hover:border-[#EBD07C]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A]"
              >
                <ChevronRight className="w-5 h-5 text-[#EBD07C]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
