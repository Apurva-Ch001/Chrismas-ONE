import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Calendar, Clock, MapPin, Users, X } from 'lucide-react';
import { DISCOUNT_RATE, OPENING_HOURS, PROMO_CODE, type MenuItem } from '../data/menu';
import {
  formatPrice,
  getDiscountedPrice,
  validateVisitForm,
  type VisitFormErrors,
  type VisitFormValues,
} from '../utils/interactions';
import { ResilientImage } from './ResilientImage';

interface MenuItemModalProps {
  item: MenuItem | null;
  discountApplied: boolean;
  onClose: () => void;
  onBuyNow: (item: MenuItem) => void;
  onReserve: () => void;
}

export function MenuItemModal({
  item,
  discountApplied,
  onClose,
  onBuyNow,
  onReserve,
}: MenuItemModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const discounted = getDiscountedPrice(item.price, DISCOUNT_RATE);

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#040B08]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="relative w-full max-w-2xl rounded-md bg-[#0B2018] border border-[#D9B54A]/30 shadow-[0_30px_80px_rgba(0,0,0,0.7)] max-h-[88dvh] flex flex-col overflow-hidden"
      >
        <div className="flex-1 overflow-y-auto overscroll-contain no-scrollbar">
          <div className="sticky top-0 z-20 h-0 flex justify-end pointer-events-none">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tasting notes"
              className="pointer-events-auto mr-3 mt-3 inline-flex items-center justify-center w-10 h-10 rounded-sm bg-[#06120E]/85 text-[#FBF7F0] hover:text-[#EBD07C] border border-[#D9B54A]/30 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="aspect-[16/9] w-full bg-[#06120E] overflow-hidden">
            <ResilientImage
              src={item.image}
              alt={item.imageAlt}
              fallbackTitle={item.name}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-5 sm:p-8">
            <p className="text-xs text-[#EBD07C] tracking-wide mb-2">
              {item.category} · {item.servingSize}
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-3 sm:mb-4">
              <h3 id="menu-modal-title" className="font-serif text-2xl sm:text-3xl text-[#FBF7F0]">
                {item.name}
              </h3>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-lg font-semibold text-[#FBF7F0]">
                  {formatPrice(discountApplied ? discounted : item.price)}
                </span>
                {discountApplied && (
                  <span className="text-sm text-[#B8AD9B] line-through">
                    {formatPrice(item.price)}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[#DFD5C3] mb-5 sm:mb-6">
              {item.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 pt-4 sm:pt-5 border-t border-[#D9B54A]/15 text-sm">
              <div>
                <h4 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#EBD07C] mb-2">
                  Tasting Notes
                </h4>
                <p className="text-[#DFD5C3] leading-relaxed">{item.tastingNotes}</p>
                <p className="mt-3 text-xs text-[#C7B99F]">
                  Pairs nicely with <span className="text-[#FBF7F0]">{item.pairing}</span>
                </p>
              </div>
              <div>
                <h4 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#EBD07C] mb-2">
                  Crafted With
                </h4>
                <ul className="space-y-1.5 text-[#DFD5C3]">
                  {item.ingredients.map((ingredient) => (
                    <li key={ingredient}>· {ingredient}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-[#D9B54A]/20 bg-[#081A13] px-4 py-3.5 sm:px-8 sm:py-4 flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReserve();
            }}
            className="px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium text-[#DFD5C3] hover:text-[#FBF7F0] rounded-sm border border-[#D9B54A]/30 hover:border-[#D9B54A]/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            Reserve a Table
          </button>
          <button
            type="button"
            onClick={() => {
              onBuyNow(item);
              onClose();
            }}
            className="px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] rounded-sm border border-[#EBD07C]/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            Buy Now · {formatPrice(discountApplied ? discounted : item.price)}
          </button>
        </div>
      </div>
    </div>
  );
}

const CONFIRM_SPARKLES = [
  { x: -96, y: -56, size: 14 },
  { x: -64, y: -88, size: 10 },
  { x: -18, y: -96, size: 12 },
  { x: 32, y: -92, size: 11 },
  { x: 78, y: -74, size: 14 },
  { x: 106, y: -38, size: 10 },
  { x: -108, y: -12, size: 9 },
  { x: 98, y: 12, size: 9 },
];

const AMBIENT_SNOW_DOTS = [
  { left: '12%', top: '16%', size: 'w-1.5 h-1.5', duration: '3.6s', delay: '0.1s' },
  { left: '26%', top: '10%', size: 'w-1 h-1', duration: '4.4s', delay: '0.8s' },
  { left: '78%', top: '14%', size: 'w-1.5 h-1.5', duration: '3.9s', delay: '0.4s' },
  { left: '88%', top: '28%', size: 'w-1 h-1', duration: '4.7s', delay: '1.3s' },
  { left: '16%', top: '76%', size: 'w-1 h-1', duration: '4.2s', delay: '0.6s' },
  { left: '84%', top: '80%', size: 'w-1.5 h-1.5', duration: '3.8s', delay: '1.1s' },
];

interface FestiveConfirmationCardProps {
  confirmed: VisitFormValues;
  discountApplied: boolean;
  reducedMotion: boolean;
  onDone: () => void;
}

function FestiveConfirmationCard({
  confirmed,
  discountApplied,
  reducedMotion,
  onDone,
}: FestiveConfirmationCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !cardRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        cardRef.current,
        { y: 24, scale: 0.94, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: 'power3.out' }
      )
        .fromTo(
          '.confirm-glow',
          { scale: 0.5, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.85, ease: 'power2.out' },
          '-=0.35'
        )
        .fromTo(
          '.confirm-wreath',
          { scale: 0.45, rotate: -26, opacity: 0 },
          { scale: 1, rotate: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.7)' },
          '-=0.65'
        )
        .fromTo(
          '.confirm-star-top',
          { scale: 0, rotate: -45, opacity: 0 },
          { scale: 1, rotate: 0, opacity: 1, duration: 0.55, ease: 'back.out(2)' },
          '-=0.35'
        )
        .fromTo(
          '.confirm-sparkle',
          { x: 0, y: 0, scale: 0, opacity: 0 },
          {
            x: (i: number) => CONFIRM_SPARKLES[i]?.x ?? 0,
            y: (i: number) => CONFIRM_SPARKLES[i]?.y ?? -60,
            scale: 1,
            opacity: 1,
            duration: 0.75,
            stagger: 0.035,
            ease: 'power3.out',
          },
          '-=0.45'
        )
        .to(
          '.confirm-sparkle',
          {
            opacity: 0.45,
            scale: 0.75,
            duration: 1.0,
            ease: 'sine.inOut',
          },
          '-=0.2'
        )
        .fromTo(
          '.confirm-stagger',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out' },
          '-=1.2'
        );
    }, cardRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={cardRef}
      data-testid="reservation-confirmation"
      className="relative py-4 sm:py-6 text-center overflow-hidden"
    >
      {/* Subtle candlelight & evergreen holiday radiance */}
      <div
        aria-hidden="true"
        className="confirm-glow pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 w-80 h-60 bg-[radial-gradient(ellipse_at_center,rgba(235,208,124,0.24)_0%,rgba(143,29,36,0.12)_48%,transparent_75%)]"
      />

      {/* Twinkling snow motes around the festive invitation */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {AMBIENT_SNOW_DOTS.map((dot, idx) => (
          <span
            key={idx}
            style={
              {
                left: dot.left,
                top: dot.top,
                '--twinkle-duration': dot.duration,
                '--twinkle-delay': dot.delay,
              } as React.CSSProperties
            }
            className={`absolute ${dot.size} rounded-full bg-[#FBEEC8] animate-twinkle`}
          />
        ))}
      </div>

      {/* Shimmer sweep across the confirmation invitation */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#F7E199]/15 to-transparent animate-festive-shimmer"
        />
      )}

      {/* Christmas Holly-Wreath & Wax Seal Emblem with Starburst */}
      <div className="relative w-24 h-24 mx-auto mb-5 flex items-center justify-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {CONFIRM_SPARKLES.map((spark, index) => (
            <svg
              key={index}
              viewBox="0 0 16 16"
              width={spark.size}
              height={spark.size}
              className="confirm-sparkle absolute text-[#F7E199]"
            >
              <path
                d="M8 0 L9.6 6.4 L16 8 L9.6 9.6 L8 16 L6.4 9.6 L0 8 L6.4 6.4 Z"
                fill="currentColor"
              />
            </svg>
          ))}
        </div>

        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="confirm-wreath w-24 h-24 overflow-visible"
        >
          {/* Evergreen wreath ring */}
          <circle cx="60" cy="62" r="42" stroke="#1E5B41" strokeWidth="10" strokeDasharray="10 5" />
          <circle cx="60" cy="62" r="42" stroke="#2D7B5A" strokeWidth="4" strokeDasharray="6 9" />
          <circle cx="60" cy="62" r="49" stroke="#D9B54A" strokeOpacity="0.45" strokeWidth="1" />

          {/* Festive holly berries around wreath */}
          <circle cx="24" cy="48" r="3.4" fill="#B92731" />
          <circle cx="27" cy="42" r="2.6" fill="#DF414C" />
          <circle cx="95" cy="48" r="3.4" fill="#B92731" />
          <circle cx="92" cy="42" r="2.6" fill="#DF414C" />
          <circle cx="35" cy="92" r="3.4" fill="#B92731" />
          <circle cx="85" cy="92" r="3.4" fill="#B92731" />

          {/* Crimson & gold wax seal center */}
          <circle cx="60" cy="62" r="27" fill="#8F1D24" stroke="#EBD07C" strokeWidth="1.75" />
          <circle cx="60" cy="62" r="22" stroke="#F7E199" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />

          {/* Checkmark */}
          <path
            d="M49 62.5 L56.5 70 L72 54.5"
            stroke="#FBF7F0"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Top Christmas star crown */}
          <g className="confirm-star-top" style={{ transformOrigin: '60px 15px' }}>
            <path
              d="M60 3 L63.2 12.2 L72.5 15 L63.2 17.8 L60 27 L56.8 17.8 L47.5 15 L56.8 12.2 Z"
              fill="#F7E199"
              stroke="#B68B20"
              strokeWidth="0.9"
            />
          </g>
        </svg>
      </div>

      <p className="confirm-stagger text-xs tracking-[0.16em] uppercase text-[#EBD07C] mb-2">
        Season&apos;s Greetings · Table Reserved
      </p>

      <h3 id="visit-modal-title" className="confirm-stagger font-serif text-3xl text-[#FBF7F0] mb-3">
        We Look Forward to Welcoming You
      </h3>

      <p className="confirm-stagger text-sm sm:text-base text-[#DFD5C3] max-w-md mx-auto mb-6 leading-relaxed">
        Your fireside table is reserved under{' '}
        <strong className="text-[#FBF7F0]">{confirmed.name}</strong>. Warm drinks and freshly baked holiday treats await.
      </p>

      {/* Keepsake Holiday Ticket Summary */}
      <div className="confirm-stagger max-w-md mx-auto rounded-sm bg-[#06120E]/85 border border-[#D9B54A]/30 px-4 py-3.5 mb-6 text-left">
        <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
          <div>
            <span className="flex items-center gap-1 text-[#C7B99F] mb-1">
              <Calendar className="w-3.5 h-3.5 text-[#EBD07C]" aria-hidden="true" />
              Date
            </span>
            <span className="font-medium text-[#FBF7F0]">{confirmed.date}</span>
          </div>
          <div>
            <span className="flex items-center gap-1 text-[#C7B99F] mb-1">
              <Clock className="w-3.5 h-3.5 text-[#EBD07C]" aria-hidden="true" />
              Time
            </span>
            <span className="font-medium text-[#FBF7F0]">{confirmed.time}</span>
          </div>
          <div>
            <span className="flex items-center gap-1 text-[#C7B99F] mb-1">
              <Users className="w-3.5 h-3.5 text-[#EBD07C]" aria-hidden="true" />
              Party
            </span>
            <span className="font-medium text-[#FBF7F0]">
              {confirmed.guests} {Number(confirmed.guests) === 1 ? 'Guest' : 'Guests'}
            </span>
          </div>
        </div>
        {discountApplied && (
          <p className="mt-3 pt-2.5 border-t border-[#D9B54A]/15 text-xs text-[#EBD07C]">
            Holiday offer {PROMO_CODE} (20% off) is attached to your visit.
          </p>
        )}
      </div>

      <p className="confirm-stagger text-xs text-[#C7B99F] mb-7 flex items-center justify-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-[#EBD07C]" aria-hidden="true" />
        24 Evergreen Lane, Old Lantern Quarter, Winterbrook
      </p>

      <div className="confirm-stagger">
        <button
          type="button"
          onClick={onDone}
          className="px-8 py-3 text-sm font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] active:scale-[0.98] rounded-sm border border-[#EBD07C]/45 shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}

interface VisitModalProps {
  isOpen: boolean;
  discountApplied: boolean;
  reducedMotion?: boolean;
  onClose: () => void;
}

const INITIAL_FORM: VisitFormValues = {
  name: '',
  email: '',
  date: '2026-12-22',
  time: '4:30 PM',
  guests: '2',
  note: '',
};

const SEATING_TIMES = [
  '9:00 AM',
  '11:00 AM',
  '1:30 PM',
  '3:00 PM',
  '4:30 PM',
  '6:00 PM',
  '7:30 PM',
];

export function VisitModal({
  isOpen,
  discountApplied,
  reducedMotion = false,
  onClose,
}: VisitModalProps) {
  const [values, setValues] = useState<VisitFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<VisitFormErrors>({});
  const [confirmed, setConfirmed] = useState<VisitFormValues | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateVisitForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setConfirmed(values);
  };

  const handleReset = () => {
    setConfirmed(null);
    setValues(INITIAL_FORM);
    setErrors({});
    onClose();
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#040B08]/82 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="relative w-full max-w-xl rounded-md bg-[#0B2018] border border-[#D9B54A]/35 shadow-[0_30px_80px_rgba(0,0,0,0.75)] p-6 sm:p-8 max-h-[92vh] overflow-y-auto overscroll-contain no-scrollbar"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close visit reservation dialog"
          className="absolute top-4 right-4 z-20 inline-flex items-center justify-center w-10 h-10 rounded-sm text-[#DFD5C3] hover:text-[#FBF7F0] hover:bg-[#102B21] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {confirmed ? (
          <FestiveConfirmationCard
            confirmed={confirmed}
            discountApplied={discountApplied}
            reducedMotion={reducedMotion}
            onDone={handleReset}
          />
        ) : (
          <>
            <p className="text-xs text-[#EBD07C] tracking-wide mb-2">
              24 Evergreen Lane · Old Lantern Quarter
            </p>
            <h3 id="visit-modal-title" className="font-serif text-2xl sm:text-3xl text-[#FBF7F0] mb-2">
              Visit Merry Christmas Café
            </h3>
            <p className="text-sm text-[#DFD5C3] mb-6">
              Reserve a warm table by the tree or hearth. Walk-ins are always welcome during opening hours ({OPENING_HOURS[0].hours}).
            </p>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="visit-name" className="block text-xs font-medium text-[#DFD5C3] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="visit-name"
                    type="text"
                    value={values.name}
                    onChange={(e) => setValues({ ...values, name: e.target.value })}
                    placeholder="Clara Bennett"
                    className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] placeholder:text-[#847B6D] focus:outline-none focus:border-[#EBD07C]"
                  />
                  {errors.name && <p className="mt-1 text-xs text-[#F2999E]">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="visit-email" className="block text-xs font-medium text-[#DFD5C3] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="visit-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => setValues({ ...values, email: e.target.value })}
                    placeholder="clara@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] placeholder:text-[#847B6D] focus:outline-none focus:border-[#EBD07C]"
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#F2999E]">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="visit-date" className="block text-xs font-medium text-[#DFD5C3] mb-1.5">
                    Date
                  </label>
                  <input
                    id="visit-date"
                    type="date"
                    value={values.date}
                    onChange={(e) => setValues({ ...values, date: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] focus:outline-none focus:border-[#EBD07C]"
                  />
                  {errors.date && <p className="mt-1 text-xs text-[#F2999E]">{errors.date}</p>}
                </div>

                <div>
                  <label htmlFor="visit-time" className="block text-xs font-medium text-[#DFD5C3] mb-1.5">
                    Time
                  </label>
                  <select
                    id="visit-time"
                    value={values.time}
                    onChange={(e) => setValues({ ...values, time: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] focus:outline-none focus:border-[#EBD07C]"
                  >
                    {SEATING_TIMES.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                  {errors.time && <p className="mt-1 text-xs text-[#F2999E]">{errors.time}</p>}
                </div>

                <div>
                  <label htmlFor="visit-guests" className="block text-xs font-medium text-[#DFD5C3] mb-1.5">
                    Guests
                  </label>
                  <input
                    id="visit-guests"
                    type="number"
                    min={1}
                    max={12}
                    value={values.guests}
                    onChange={(e) => setValues({ ...values, guests: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] tabular-nums focus:outline-none focus:border-[#EBD07C]"
                  />
                  {errors.guests && <p className="mt-1 text-xs text-[#F2999E]">{errors.guests}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="visit-note" className="block text-xs font-medium text-[#DFD5C3] mb-1.5">
                  Special Request (Optional)
                </label>
                <input
                  id="visit-note"
                  type="text"
                  value={values.note}
                  onChange={(e) => setValues({ ...values, note: e.target.value })}
                  placeholder="Window seat or near the Christmas tree"
                  className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] placeholder:text-[#847B6D] focus:outline-none focus:border-[#EBD07C]"
                />
              </div>

              {discountApplied && (
                <p className="text-xs text-[#EBD07C] pt-1">
                  Holiday gift code {PROMO_CODE} (20% off) will be noted with your booking.
                </p>
              )}

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-sm font-medium text-[#DFD5C3] hover:text-[#FBF7F0] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] rounded-sm border border-[#EBD07C]/35 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Confirm Reservation
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
