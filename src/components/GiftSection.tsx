import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { PROMO_CODE } from '../data/menu';

gsap.registerPlugin(ScrollTrigger);

interface GiftBoxSvgProps {
  variant: 'crimson' | 'emerald' | 'cream';
  lidClassName: string;
  bodyClassName: string;
  className?: string;
}

const GIFT_PALETTES = {
  crimson: {
    boxMain: '#8B1A22',
    boxShade: '#5C0E14',
    boxHighlight: '#A92831',
    lidMain: '#A2222B',
    lidShade: '#691218',
    ribbon: '#DFBA51',
    ribbonDark: '#A78122',
    ribbonLight: '#F7E199',
  },
  emerald: {
    boxMain: '#144230',
    boxShade: '#0B291D',
    boxHighlight: '#1D5942',
    lidMain: '#1A523C',
    lidShade: '#0E3325',
    ribbon: '#D4AC42',
    ribbonDark: '#9A771D',
    ribbonLight: '#F2D98A',
  },
  cream: {
    boxMain: '#E8DEC8',
    boxShade: '#C6B99E',
    boxHighlight: '#F7F0E0',
    lidMain: '#F1E8D5',
    lidShade: '#CFC2A8',
    ribbon: '#8F1D24',
    ribbonDark: '#5C0F14',
    ribbonLight: '#C0353E',
  },
};

function GiftBoxSvg({ variant, lidClassName, bodyClassName, className = '' }: GiftBoxSvgProps) {
  const c = GIFT_PALETTES[variant];

  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`overflow-visible ${className}`}
    >
      {/* Box body */}
      <g className={bodyClassName}>
        {/* Ground shadow */}
        <ellipse cx="110" cy="204" rx="74" ry="11" fill="#040C09" fillOpacity="0.65" />
        {/* Inner glowing cavity visible when lid lifts */}
        <rect x="44" y="98" width="132" height="14" rx="3" fill="#FBE5A2" fillOpacity="0.9" />
        {/* Main box */}
        <rect x="38" y="102" width="144" height="98" rx="6" fill={c.boxMain} />
        {/* Left highlight & right shading for rich depth */}
        <rect x="38" y="102" width="28" height="98" rx="6" fill={c.boxHighlight} fillOpacity="0.35" />
        <rect x="148" y="102" width="34" height="98" rx="6" fill={c.boxShade} fillOpacity="0.55" />
        {/* Subtle horizontal inner rim shadow */}
        <rect x="38" y="102" width="144" height="10" fill="#000000" fillOpacity="0.22" />
        {/* Vertical satin ribbon */}
        <rect x="97" y="102" width="26" height="98" fill={c.ribbon} />
        <rect x="97" y="102" width="6" height="98" fill={c.ribbonLight} fillOpacity="0.5" />
        <rect x="117" y="102" width="6" height="98" fill={c.ribbonDark} fillOpacity="0.45" />
        {/* Gold hairline trim */}
        <rect
          x="39"
          y="103"
          width="142"
          height="96"
          rx="5"
          stroke={c.ribbonLight}
          strokeOpacity="0.28"
          strokeWidth="1"
        />
      </g>

      {/* Animated hinged lid + sculpted bow */}
      <g className={lidClassName}>
        {/* Lid cap */}
        <rect x="28" y="72" width="164" height="32" rx="6" fill={c.lidMain} />
        <rect x="28" y="92" width="164" height="12" rx="3" fill={c.lidShade} fillOpacity="0.45" />
        <rect
          x="29"
          y="73"
          width="162"
          height="30"
          rx="5"
          stroke={c.ribbonLight}
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        {/* Lid vertical ribbon */}
        <rect x="96" y="72" width="28" height="32" fill={c.ribbon} />
        <rect x="96" y="72" width="6" height="32" fill={c.ribbonLight} fillOpacity="0.55" />
        <rect x="118" y="72" width="6" height="32" fill={c.ribbonDark} fillOpacity="0.45" />

        {/* Left bow loop */}
        <path
          d="M110 72 C90 72, 62 66, 60 49 C58 34, 76 28, 92 42 C102 50, 107 62, 110 72 Z"
          fill={c.ribbon}
          stroke={c.ribbonDark}
          strokeWidth="1.5"
        />
        <path
          d="M104 68 C89 65, 72 58, 71 49 C70 42, 79 39, 89 47 C96 53, 101 61, 104 68 Z"
          fill={c.ribbonDark}
          fillOpacity="0.55"
        />

        {/* Right bow loop */}
        <path
          d="M110 72 C130 72, 158 66, 160 49 C162 34, 144 28, 128 42 C118 50, 113 62, 110 72 Z"
          fill={c.ribbon}
          stroke={c.ribbonDark}
          strokeWidth="1.5"
        />
        <path
          d="M116 68 C131 65, 148 58, 149 49 C150 42, 141 39, 131 47 C124 53, 119 61, 116 68 Z"
          fill={c.ribbonDark}
          fillOpacity="0.55"
        />

        {/* Ribbon knot */}
        <rect x="99" y="59" width="22" height="16" rx="5" fill={c.ribbonLight} stroke={c.ribbonDark} strokeWidth="1.5" />
      </g>
    </svg>
  );
}

const SPARKLES = [
  { x: -150, y: -135, size: 7, delay: 0.02 },
  { x: -105, y: -190, size: 5, delay: 0.08 },
  { x: -58, y: -155, size: 8, delay: 0.04 },
  { x: -18, y: -215, size: 6, delay: 0.1 },
  { x: 26, y: -195, size: 9, delay: 0.05 },
  { x: 74, y: -150, size: 6, delay: 0.12 },
  { x: 118, y: -185, size: 7, delay: 0.06 },
  { x: 158, y: -125, size: 5, delay: 0.09 },
  { x: -132, y: -78, size: 5, delay: 0.11 },
  { x: 138, y: -82, size: 6, delay: 0.07 },
  { x: -82, y: -105, size: 4, delay: 0.03 },
  { x: 86, y: -110, size: 4, delay: 0.13 },
];

interface GiftSectionProps {
  discountApplied: boolean;
  onToggleDiscount: () => void;
  reducedMotion: boolean;
}

export function GiftSection({
  discountApplied,
  onToggleDiscount,
  reducedMotion,
}: GiftSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [isOpened, setIsOpened] = useState(reducedMotion);
  const [copied, setCopied] = useState(false);

  const buildTimeline = useCallback(() => {
    if (!sectionRef.current) return null;

    timelineRef.current?.kill();

    const tl = gsap.timeline({
      paused: true,
      onStart: () => setIsOpened(true),
      onComplete: () => setIsOpened(true),
    });

    // 1. Subtle anticipatory shimmer & shake before lids pop open
    tl.to('.gift-wrap-center', {
      rotate: -2.2,
      duration: 0.1,
      ease: 'power1.inOut',
      transformOrigin: '50% 90%',
    })
      .to('.gift-wrap-center', {
        rotate: 2.2,
        duration: 0.1,
        ease: 'power1.inOut',
      })
      .to('.gift-wrap-center', {
        rotate: 0,
        duration: 0.1,
        ease: 'power1.out',
      })
      // 2. Golden radial aura blooms out of the boxes
      .to(
        '.gift-aura',
        {
          scale: 1.25,
          opacity: 1,
          duration: 1.0,
          ease: 'power2.out',
        },
        '-=0.05'
      )
      // 3. Lids lift, tilt, and float cleanly off
      .to(
        '.gift-lid-center',
        {
          y: -62,
          x: -10,
          rotate: -18,
          opacity: 0.9,
          duration: 0.95,
          ease: 'back.out(1.4)',
          transformOrigin: '50% 80%',
        },
        '-=0.9'
      )
      .to(
        '.gift-lid-left',
        {
          y: -44,
          x: -16,
          rotate: -24,
          duration: 0.9,
          ease: 'back.out(1.2)',
          transformOrigin: '50% 80%',
        },
        '-=0.8'
      )
      .to(
        '.gift-lid-right',
        {
          y: -42,
          x: 16,
          rotate: 22,
          duration: 0.9,
          ease: 'back.out(1.2)',
          transformOrigin: '50% 80%',
        },
        '-=0.8'
      )
      // 4. Sparkling particles radiate upward
      .fromTo(
        '.gift-sparkle',
        { x: 0, y: 0, scale: 0, opacity: 0 },
        {
          x: (index: number) => SPARKLES[index]?.x ?? 0,
          y: (index: number) => SPARKLES[index]?.y ?? -120,
          scale: 1,
          opacity: 1,
          duration: 0.95,
          stagger: 0.03,
          ease: 'power3.out',
        },
        '-=0.85'
      )
      .to(
        '.gift-sparkle',
        {
          opacity: 0.35,
          scale: 0.7,
          duration: 1.1,
          ease: 'sine.inOut',
        },
        '-=0.25'
      )
      // 5. Reveal the festive discount message smoothly
      .fromTo(
        '.gift-message-reveal',
        { y: 28, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
        },
        '-=1.55'
      );

    timelineRef.current = tl;
    return tl;
  }, []);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) {
      setIsOpened(true);
      return;
    }

    const ctx = gsap.context(() => {
      // Initial closed positions
      gsap.set('.gift-aura', { scale: 0.55, opacity: 0.25 });
      gsap.set('.gift-message-reveal', { y: 28, opacity: 0, scale: 0.97 });
      gsap.set('.gift-sparkle', { x: 0, y: 0, scale: 0, opacity: 0 });

      // Subtle parallax on background flanking gift boxes
      gsap.to('.gift-bg-left', {
        y: -26,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.to('.gift-bg-right', {
        y: 26,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      const tl = buildTimeline();

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 66%',
        once: true,
        onEnter: () => {
          tl?.play(0);
        },
      });
    }, sectionRef);

    return () => {
      timelineRef.current?.kill();
      ctx.revert();
    };
  }, [buildTimeline, reducedMotion]);

  const handleOpenOrReplay = () => {
    if (reducedMotion) {
      setIsOpened(true);
      return;
    }
    const tl = timelineRef.current ?? buildTimeline();
    tl?.restart();
  };

  const handleCopyCode = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(PROMO_CODE);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <section
      id="gift"
      ref={sectionRef}
      data-gift-state={isOpened ? 'opened' : 'closed'}
      className="relative py-16 sm:py-32 lg:py-36 overflow-x-clip border-y border-[#D9B54A]/15"
    >
      {/* z-0: Deep pine-to-burgundy velvety backdrop with warm background gift silhouettes */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 overflow-hidden bg-[radial-gradient(ellipse_at_50%_65%,#241216_0%,#0C1E17_52%,#06120E_100%)]"
      >
        {/* Ambient golden radiance expanding when gifts unwrap */}
        <div className="gift-aura absolute left-1/2 bottom-0 -translate-x-1/2 w-[min(96vw,880px)] h-[540px] bg-[radial-gradient(ellipse_at_center,rgba(235,208,124,0.32)_0%,rgba(200,159,45,0.12)_38%,transparent_70%)] will-change-transform" />

        {/* Subtle decorative background gift boxes for spatial depth */}
        <div className="gift-bg-left hidden sm:block absolute -left-8 lg:left-[8%] bottom-6 w-40 md:w-52 lg:w-60 opacity-45 pointer-events-none will-change-transform">
          <GiftBoxSvg
            variant="emerald"
            lidClassName="gift-lid-left"
            bodyClassName="gift-body-left"
          />
        </div>
        <div className="gift-bg-right hidden sm:block absolute -right-8 lg:right-[8%] bottom-4 w-36 md:w-48 lg:w-56 opacity-40 pointer-events-none will-change-transform">
          <GiftBoxSvg
            variant="cream"
            lidClassName="gift-lid-right"
            bodyClassName="gift-body-right"
          />
        </div>
      </div>

      {/* z-20: Foreground gift message & interactive centerpiece box */}
      <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-8 text-center flex flex-col items-center">
        {/* Revealed festive message */}
        <div className="max-w-2xl mx-auto mb-7 sm:mb-12">
          <p className="gift-message-reveal inline-flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#EBD07C] mb-3 sm:mb-4">
            <span className="h-px w-6 sm:w-8 bg-[#D9B54A]/65" aria-hidden="true" />
            <span>Holiday Invitation · Limited Time</span>
            <span className="h-px w-6 sm:w-8 bg-[#D9B54A]/65" aria-hidden="true" />
          </p>

          <h2 className="gift-message-reveal font-serif text-2xl sm:text-5xl lg:text-[3.5rem] leading-[1.1] sm:leading-[1.08] font-medium text-[#FBF7F0] mb-2.5 sm:mb-4">
            A Little Gift For You!
          </h2>

          <p className="gift-message-reveal font-serif italic text-base sm:text-2xl text-[#F3E2B3] mb-6 sm:mb-8">
            Enjoy 20% OFF Your Christmas Favorites.
          </p>

          <div className="gift-message-reveal flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={handleCopyCode}
              aria-label={`Copy holiday discount code ${PROMO_CODE}`}
              className="inline-flex items-center gap-2.5 sm:gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-sm bg-[#06120E]/85 hover:bg-[#0C221A] border border-[#D9B54A]/45 text-[#FBF7F0] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
            >
              <span className="text-xs sm:text-sm font-semibold tracking-[0.16em] sm:tracking-[0.18em] text-[#EBD07C]">
                {PROMO_CODE}
              </span>
              {copied ? (
                <span className="inline-flex items-center gap-1 text-xs text-[#A3E0C0]">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Copied
                </span>
              ) : (
                <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DFD5C3]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleDiscount}
              aria-pressed={discountApplied}
              className={`inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-sm text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A] ${
                discountApplied
                  ? 'bg-[#173C2E] border-[#53A882]/60 text-[#FBF7F0]'
                  : 'bg-[#8F1D24] hover:bg-[#A8242C] border-[#EBD07C]/35 text-[#FBF7F0]'
              }`}
            >
              {discountApplied ? (
                <>
                  <Check className="w-4 h-4 text-[#8FD9B3]" aria-hidden="true" />
                  <span>Applied to Menu</span>
                </>
              ) : (
                <span>Apply to Menu</span>
              )}
            </button>
          </div>
        </div>

        {/* Centerpiece animated gift box + sparkling particles */}
        <div className="relative w-36 h-36 sm:w-56 sm:h-56 md:w-64 md:h-64 flex items-end justify-center mt-1 sm:mt-2">
          {/* Sparkling golden star particles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2"
          >
            {SPARKLES.map((spark, index) => (
              <svg
                key={index}
                viewBox="0 0 16 16"
                width={spark.size * 2}
                height={spark.size * 2}
                className="gift-sparkle absolute -translate-x-1/2 -translate-y-1/2 text-[#FBE7A3]"
              >
                <path
                  d="M8 0 L9.7 6.3 L16 8 L9.7 9.7 L8 16 L6.3 9.7 L0 8 L6.3 6.3 Z"
                  fill="currentColor"
                />
              </svg>
            ))}
          </div>

          <button
            type="button"
            onClick={handleOpenOrReplay}
            aria-label={isOpened ? 'Replay opening the Christmas gift box' : 'Open the Christmas gift box'}
            className="gift-wrap-center relative w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#D9B54A] rounded-md"
          >
            <GiftBoxSvg
              variant="crimson"
              lidClassName={reducedMotion ? 'translate-y-[-46px] -rotate-12' : 'gift-lid-center'}
              bodyClassName="gift-body-center"
              className="w-full h-full"
            />
          </button>
        </div>

        {!reducedMotion && (
          <button
            type="button"
            onClick={handleOpenOrReplay}
            className="mt-4 inline-flex items-center gap-2 text-xs text-[#C7B99F] hover:text-[#EBD07C] transition-colors py-2 px-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isOpened ? 'Replay unwrap' : 'Unwrap gift'}</span>
          </button>
        )}
      </div>
    </section>
  );
}
