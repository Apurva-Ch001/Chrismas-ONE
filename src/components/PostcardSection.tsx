import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Check,
  Copy,
  Download,
  Mail,
  RotateCcw,
  Share2,
  Snowflake,
  Sparkles,
  Star,
} from 'lucide-react';
import { PROMO_CODE } from '../data/menu';
import {
  DEFAULT_POSTCARD_STATE,
  MAX_POSTCARD_MESSAGE_LENGTH,
  MAX_POSTCARD_NAME_LENGTH,
  POSTCARD_HEADLINES,
  POSTCARD_STAMPS,
  POSTCARD_THEMES,
  buildPostcardShareUrl,
  formatPostcardText,
  getPostcardStamp,
  getPostcardTheme,
  validatePostcard,
  type PostcardErrors,
  type PostcardStampId,
  type PostcardState,
} from '../utils/postcard';
import { downloadPostcardPng } from '../utils/postcardCanvas';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface PostcardSectionProps {
  initialPostcard: PostcardState | null;
  reducedMotion: boolean;
}

function StampSealArt({ stampId }: { stampId: PostcardStampId }) {
  if (stampId === 'snowflake-post') {
    return <Snowflake className="w-6 h-6 text-[#EBD07C]" aria-hidden="true" />;
  }
  if (stampId === 'gingerbread-star') {
    return <Star className="w-6 h-6 text-[#EBD07C] fill-[#EBD07C]/25" aria-hidden="true" />;
  }
  return <Sparkles className="w-6 h-6 text-[#EBD07C]" aria-hidden="true" />;
}

export function PostcardSection({ initialPostcard, reducedMotion }: PostcardSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [card, setCard] = useState<PostcardState>(() => initialPostcard ?? DEFAULT_POSTCARD_STATE);
  const [errors, setErrors] = useState<PostcardErrors>({});
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [activeAction, setActiveAction] = useState<'copy' | 'share' | 'download' | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.postcard-reveal', {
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

  const theme = getPostcardTheme(card.themeId);
  const stamp = getPostcardStamp(card.stampId);

  const showTransientStatus = (action: 'copy' | 'share' | 'download', message: string) => {
    setActiveAction(action);
    setStatusMessage(message);
    window.setTimeout(() => {
      setActiveAction((prev) => (prev === action ? null : prev));
    }, 2600);
  };

  const ensureValid = (): boolean => {
    const validationErrors = validatePostcard(card);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleCopyText = async () => {
    if (!ensureValid()) return;
    const text = formatPostcardText(card, PROMO_CODE);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      }
      showTransientStatus('copy', 'Greeting message copied to clipboard.');
    } catch {
      showTransientStatus('copy', 'Greeting ready to copy from the preview.');
    }
  };

  const handleShareCard = async () => {
    if (!ensureValid()) return;
    const shareUrl = buildPostcardShareUrl(window.location.origin + window.location.pathname, card);
    const shareText = formatPostcardText(card, PROMO_CODE);

    // Update address bar smoothly so the link reflects the current greeting without reloading
    try {
      window.history.replaceState(null, '', shareUrl);
    } catch {
      // Ignore history restrictions in sandboxed environments
    }

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Merry Christmas Café — ${card.headline}`,
          text: shareText,
          url: shareUrl,
        });
        showTransientStatus('share', 'Holiday postcard shared.');
        return;
      } catch {
        // User canceled native share sheet or unsupported; fall back to copying share link
      }
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
      }
      showTransientStatus('share', 'Shareable postcard link copied!');
    } catch {
      showTransientStatus('share', 'Shareable postcard link updated in browser URL.');
    }
  };

  const handleDownloadPng = async () => {
    if (!ensureValid()) return;
    const ok = await downloadPostcardPng(card);
    if (ok) {
      showTransientStatus('download', 'Postcard saved as PNG image.');
    }
  };

  const handleReset = () => {
    setCard(DEFAULT_POSTCARD_STATE);
    setErrors({});
    setStatusMessage('Reset to default café greeting.');
    setActiveAction(null);
  };

  const updateField = <K extends keyof PostcardState>(key: K, value: PostcardState[K]) => {
    setCard((prev) => ({ ...prev, [key]: value }));
    if (key === 'to' || key === 'from' || key === 'message') {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  return (
    <section
      id="postcard"
      ref={sectionRef}
      className="relative py-16 sm:py-28 lg:py-32 overflow-x-clip border-t border-[#D9B54A]/15"
    >
      {/* z-0: Quiet winter backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-gradient-to-b from-[#071611] via-[#0B1D16] to-[#071611]"
      >
        <div className="absolute right-[10%] top-12 w-[min(85vw,680px)] h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(217,181,74,0.08)_0%,transparent_70%)]" />
      </div>

      {/* z-20: Interactive Postcard Studio */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mb-8 sm:mb-12">
          <p className="postcard-reveal flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#EBD07C] mb-2.5 sm:mb-4">
            <span className="h-px w-6 sm:w-8 bg-[#D9B54A]/65" aria-hidden="true" />
            <span>Holiday Postcard Studio · Send Warmth</span>
          </p>
          <h2 className="postcard-reveal font-serif text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.14] font-medium text-[#FBF7F0] mb-2.5 sm:mb-4">
            Send a Postcard From Evergreen Lane
          </h2>
          <p className="postcard-reveal text-sm sm:text-base text-[#DFD5C3] leading-relaxed">
            Personalize a winter greeting card straight from our parlor, complete with a seasonal postmark and an optional 20% café treat.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-start">
          {/* Customizer Controls (Left 5 columns on desktop, below preview on mobile) */}
          <div className="postcard-reveal order-2 lg:order-1 lg:col-span-5 rounded-md bg-[#0B2018]/92 border border-[#D9B54A]/22 p-5 sm:p-6 shadow-[0_18px_42px_rgba(0,0,0,0.4)] space-y-5">
            {/* 1. Artwork Theme */}
            <div>
              <p className="text-xs font-medium tracking-wide text-[#EBD07C] mb-2.5">
                01. Choose Scene
              </p>
              <div role="group" aria-label="Postcard scene" className="grid grid-cols-2 gap-2">
                {POSTCARD_THEMES.map((item) => {
                  const selected = card.themeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => updateField('themeId', item.id)}
                      className={`text-left px-3 py-2.5 rounded-sm border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A] ${
                        selected
                          ? 'bg-[#8F1D24] border-[#EBD07C]/60 text-[#FBF7F0]'
                          : 'bg-[#071611] border-[#D9B54A]/20 text-[#DFD5C3] hover:border-[#D9B54A]/45 hover:text-[#FBF7F0]'
                      }`}
                    >
                      <span className="block text-xs sm:text-sm font-medium truncate">
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-[#C7B99F] truncate">
                        {item.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Greeting Headline */}
            <div>
              <label
                htmlFor="postcard-headline"
                className="block text-xs font-medium tracking-wide text-[#EBD07C] mb-2"
              >
                02. Greeting Headline
              </label>
              <select
                id="postcard-headline"
                value={card.headline}
                onChange={(e) => updateField('headline', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#071611] border border-[#D9B54A]/28 text-[#FBF7F0] focus:border-[#EBD07C] focus:outline-none"
              >
                {POSTCARD_HEADLINES.map((headline) => (
                  <option key={headline} value={headline}>
                    {headline}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Recipient & Sender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="postcard-to"
                  className="block text-xs font-medium text-[#EBD07C] mb-1.5"
                >
                  To
                </label>
                <input
                  id="postcard-to"
                  type="text"
                  maxLength={MAX_POSTCARD_NAME_LENGTH}
                  value={card.to}
                  onChange={(e) => updateField('to', e.target.value)}
                  placeholder="Recipient name"
                  className="w-full px-3 py-2 text-sm rounded-sm bg-[#071611] border border-[#D9B54A]/28 text-[#FBF7F0] placeholder:text-[#8E8473] focus:border-[#EBD07C] focus:outline-none"
                />
                {errors.to && (
                  <p role="alert" className="text-xs text-[#F2A3A8] mt-1">
                    {errors.to}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="postcard-from"
                  className="block text-xs font-medium text-[#EBD07C] mb-1.5"
                >
                  From
                </label>
                <input
                  id="postcard-from"
                  type="text"
                  maxLength={MAX_POSTCARD_NAME_LENGTH}
                  value={card.from}
                  onChange={(e) => updateField('from', e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2 text-sm rounded-sm bg-[#071611] border border-[#D9B54A]/28 text-[#FBF7F0] placeholder:text-[#8E8473] focus:border-[#EBD07C] focus:outline-none"
                />
                {errors.from && (
                  <p role="alert" className="text-xs text-[#F2A3A8] mt-1">
                    {errors.from}
                  </p>
                )}
              </div>
            </div>

            {/* 4. Holiday Message */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="postcard-message" className="text-xs font-medium text-[#EBD07C]">
                  Holiday Message
                </label>
                <span className="text-xs text-[#B8AD9B] tabular-nums">
                  {card.message.length} / {MAX_POSTCARD_MESSAGE_LENGTH}
                </span>
              </div>
              <textarea
                id="postcard-message"
                rows={3}
                maxLength={MAX_POSTCARD_MESSAGE_LENGTH}
                value={card.message}
                onChange={(e) => updateField('message', e.target.value)}
                placeholder="Write a warm holiday note..."
                className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-[#071611] border border-[#D9B54A]/28 text-[#FBF7F0] placeholder:text-[#8E8473] focus:border-[#EBD07C] focus:outline-none resize-none"
              />
              {errors.message && (
                <p role="alert" className="text-xs text-[#F2A3A8] mt-1">
                  {errors.message}
                </p>
              )}
            </div>

            {/* 5. Stamp Style & Promo Toggle */}
            <div>
              <p className="text-xs font-medium tracking-wide text-[#EBD07C] mb-2">
                03. Postmark Stamp
              </p>
              <div role="group" aria-label="Postcard stamp style" className="flex flex-wrap gap-2">
                {POSTCARD_STAMPS.map((s) => {
                  const selected = card.stampId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => updateField('stampId', s.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A] ${
                        selected
                          ? 'bg-[#173C2E] border-[#EBD07C]/65 text-[#FBF7F0]'
                          : 'bg-[#071611] border-[#D9B54A]/20 text-[#DFD5C3] hover:text-[#FBF7F0]'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between gap-3 border-t border-[#D9B54A]/15">
              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-[#DFD5C3] cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={card.includePromo}
                  onChange={(e) => updateField('includePromo', e.target.checked)}
                  className="w-4 h-4 accent-[#8F1D24] rounded-sm cursor-pointer"
                />
                <span>Include 20% café invite ({PROMO_CODE})</span>
              </label>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset postcard to default message"
                className="inline-flex items-center gap-1 text-xs text-[#C7B99F] hover:text-[#EBD07C] py-1.5 px-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Live Tactile Postcard Preview & Share Actions (Right 7 columns on desktop, top on mobile) */}
          <div className="postcard-reveal order-1 lg:order-2 lg:col-span-7 flex flex-col gap-5">
            <div
              data-testid="postcard-preview"
              className="relative rounded-md bg-[#F7EFE0] text-[#13261E] border border-[#D9B54A]/70 p-3 sm:p-4 shadow-[0_24px_56px_rgba(0,0,0,0.52)]"
            >
              {/* Double hairline inner postcard border */}
              <div className="border border-[#C89F2D]/55 rounded-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
                {/* Photo Side */}
                <div className="md:col-span-5 relative min-h-[210px] sm:min-h-[250px] md:min-h-[380px] bg-[#0B2018]">
                  <ResilientImage
                    src={theme.image}
                    alt={theme.imageAlt}
                    fallbackTitle={theme.label}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#06120E]/88 via-[#06120E]/25 to-transparent"
                  />
                  <div className="absolute inset-x-4 bottom-4 text-left">
                    <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#EBD07C]">
                      Merry Christmas Café
                    </p>
                    <p className="font-serif italic text-lg text-[#FBF7F0]">{theme.label}</p>
                  </div>
                </div>

                {/* Parchment Message Side */}
                <div className="md:col-span-7 p-5 sm:p-6 md:p-7 flex flex-col justify-between bg-[#F7EFE0]">
                  {/* Top Postal Stamp & Postmark Row */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#6D562E]">
                        {stamp.postmarkTitle}
                      </p>
                      <p className="text-xs text-[#594F3E] mt-0.5">
                        24 Evergreen Lane · Winterbrook
                      </p>
                    </div>

                    {/* Festive Postal Stamp */}
                    <div
                      style={{ backgroundColor: theme.ribbonHex }}
                      className="shrink-0 w-16 h-[74px] sm:w-[72px] sm:h-[82px] rounded-xs border-2 border-dashed border-[#EBD07C]/75 p-1.5 flex flex-col items-center justify-between text-center shadow-sm"
                    >
                      <span className="text-[9px] font-semibold tracking-wider text-[#FBF7F0]/90">
                        DEC 2026
                      </span>
                      <StampSealArt stampId={card.stampId} />
                      <span className="text-[10px] font-serif font-semibold text-[#EBD07C]">
                        25¢
                      </span>
                    </div>
                  </div>

                  {/* Greeting Content */}
                  <div className="my-auto py-2 border-y border-[#C89F2D]/35">
                    <h3 className="font-serif italic text-xl sm:text-2xl font-semibold text-[#8F1D24] mb-3">
                      {card.headline}
                    </h3>

                    <p className="font-serif text-base font-semibold text-[#13261E] mb-1.5">
                      Dear {card.to.trim() || '...'},
                    </p>

                    <p className="text-sm leading-relaxed text-[#243B31] break-words">
                      {card.message.trim() || 'Write your holiday note...'}
                    </p>

                    <p className="font-serif italic text-base font-semibold text-[#13261E] mt-3.5">
                      Warmly, {card.from.trim() || '...'}
                    </p>
                  </div>

                  {/* Optional Café Gift Strip */}
                  <div className="mt-4">
                    {card.includePromo ? (
                      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xs bg-[#0B2018] border border-[#D9B54A]/65 text-xs">
                        <span className="text-[#FBF7F0] font-medium inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#EBD07C]" aria-hidden="true" />
                          20% OFF Holiday Treat
                        </span>
                        <span className="font-semibold tracking-[0.14em] text-[#EBD07C] tabular-nums">
                          {PROMO_CODE}
                        </span>
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B5F4C] italic">
                        Sent with warm winter wishes from Merry Christmas Café.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handleShareCard}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-sm bg-[#8F1D24] hover:bg-[#A8242C] active:scale-[0.98] text-[#FBF7F0] border border-[#EBD07C]/45 text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
              >
                {activeAction === 'share' ? (
                  <Check className="w-4 h-4 text-[#EBD07C]" aria-hidden="true" />
                ) : (
                  <Share2 className="w-4 h-4 text-[#EBD07C]" aria-hidden="true" />
                )}
                <span>{activeAction === 'share' ? 'Link Ready' : 'Share Postcard'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-sm bg-[#102B21] hover:bg-[#173C2E] text-[#FBF7F0] border border-[#D9B54A]/35 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
              >
                {activeAction === 'copy' ? (
                  <Check className="w-4 h-4 text-[#8FD9B3]" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 text-[#EBD07C]" aria-hidden="true" />
                )}
                <span>{activeAction === 'copy' ? 'Copied' : 'Copy Greeting'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-sm bg-[#0B2018] hover:bg-[#102B21] text-[#DFD5C3] hover:text-[#FBF7F0] border border-[#D9B54A]/28 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
              >
                {activeAction === 'download' ? (
                  <Check className="w-4 h-4 text-[#8FD9B3]" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4 text-[#D9B54A]" aria-hidden="true" />
                )}
                <span>{activeAction === 'download' ? 'Saved PNG' : 'Save Card'}</span>
              </button>
            </div>

            {statusMessage && (
              <p
                role="status"
                aria-live="polite"
                data-testid="postcard-status"
                className="text-xs sm:text-sm text-[#A3E0C0]"
              >
                {statusMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
