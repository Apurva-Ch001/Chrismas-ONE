import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { HERO_IMAGE } from '../data/menu';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onExploreMenu: () => void;
  reducedMotion: boolean;
}

const FAIRY_LIGHTS = [
  { left: '70%', top: '24%', size: 'w-2 h-2', duration: '3.6s', delay: '0.2s' },
  { left: '74%', top: '34%', size: 'w-2.5 h-2.5', duration: '4.4s', delay: '1.1s' },
  { left: '68%', top: '44%', size: 'w-1.5 h-1.5', duration: '3.2s', delay: '0.6s' },
  { left: '76%', top: '52%', size: 'w-2 h-2', duration: '4.8s', delay: '1.8s' },
  { left: '65%', top: '58%', size: 'w-2 h-2', duration: '3.9s', delay: '0.9s' },
  { left: '72%', top: '16%', size: 'w-3 h-3', duration: '5.0s', delay: '0.4s' },
  { left: '79%', top: '61%', size: 'w-1.5 h-1.5', duration: '4.1s', delay: '2.1s' },
  { left: '67%', top: '32%', size: 'w-1.5 h-1.5', duration: '3.5s', delay: '1.5s' },
];

export function HeroSection({ onExploreMenu, reducedMotion }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Subtle cinematic zoom-in on arrival
      if (bgParallaxRef.current) {
        gsap.fromTo(
          bgParallaxRef.current,
          { scale: 1.07 },
          { scale: 1.01, duration: 2.0, ease: 'power2.out' }
        );

        // Smooth vertical parallax as user scrolls past hero
        gsap.to(bgParallaxRef.current, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Gentle entrance of hero typography
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 1.05,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Subtle parallax drift on hero copy on scroll
      if (contentRef.current) {
        gsap.to(contentRef.current, {
          y: -48,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[86svh] sm:min-h-[100svh] w-full flex items-center overflow-hidden"
    >
      {/* z-0: Full-bleed parallax café backdrop (sits behind z-10 background snowfall) */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#06120E]">
        <div ref={bgParallaxRef} className="w-full h-[112%] -mt-[1%] will-change-transform">
          <ResilientImage
            src={HERO_IMAGE}
            alt="Warm candlelit Christmas café interior with a towering glowing decorated Christmas tree and snowfall outside arched windows"
            fallbackTitle="Merry Christmas Café"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-[72%_18%] md:object-[center_18%]"
          />
        </div>

        {/* Measured contrast scrim preserving the glowing tree & snowy arched window on the right */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#06120E]/92 via-[#071611]/62 to-[#06120E]/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#071611] via-transparent to-[#06120E]/35"
        />

        {/* Soft glowing warm fairy-light accents over the Christmas tree region */}
        <div aria-hidden="true" className="hidden md:block absolute inset-0 pointer-events-none">
          {FAIRY_LIGHTS.map((light, idx) => (
            <span
              key={idx}
              style={
                {
                  left: light.left,
                  top: light.top,
                  '--twinkle-duration': light.duration,
                  '--twinkle-delay': light.delay,
                } as React.CSSProperties
              }
              className={`absolute ${light.size} rounded-full bg-[radial-gradient(circle,#FFF0C2_0%,rgba(235,208,124,0.55)_45%,transparent_75%)] animate-twinkle`}
            />
          ))}
        </div>
      </div>

      {/* z-20: Editorial foreground content (sits cleanly above z-10 background snowfall) */}
      <div
        ref={contentRef}
        className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-8 pt-24 pb-16 md:pt-32 md:pb-28"
      >
        <div className="max-w-xl lg:max-w-2xl">
          <div className="hero-reveal flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#EBD07C] mb-4 sm:mb-6">
            <span className="h-px w-7 sm:w-10 bg-[#D9B54A]/70" aria-hidden="true" />
            <span className="tracking-wide">Winter Wonderland · Seasonal Café</span>
          </div>

          <h1 className="hero-reveal font-serif text-[clamp(2rem,5.4vw,4.75rem)] leading-[1.08] sm:leading-[1.06] font-medium tracking-[-0.015em] text-[#FBF7F0] mb-4 sm:mb-6">
            A Little Christmas,{' '}
            <br />
            <span className="italic font-normal text-[#F3E2B3]">A Lot of Coffee.</span>
          </h1>

          <p className="hero-reveal text-sm sm:text-lg md:text-xl leading-relaxed text-[#E5DCCB] max-w-md sm:max-w-lg mb-7 sm:mb-10">
            Warm moments, magical memories, and festive flavors.
          </p>

          <div className="hero-reveal flex flex-wrap items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={onExploreMenu}
              className="group inline-flex items-center gap-2.5 sm:gap-3 px-5 py-3 sm:px-7 sm:py-4 text-sm sm:text-base font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] active:scale-[0.98] rounded-sm border border-[#EBD07C]/40 shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
            >
              <span>Explore Our Menu</span>
              <ArrowDown
                className="w-4 h-4 text-[#EBD07C] transition-transform duration-200 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Subtle bottom scroll cue */}
      <div
        aria-hidden="true"
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 hidden sm:flex flex-col items-center gap-2 text-[#DFD5C3]/75"
      >
        <span className="text-xs tracking-[0.2em]">Scroll</span>
        <span className="relative block w-px h-9 bg-[#D9B54A]/25 overflow-hidden">
          <span className="absolute inset-0 bg-[#EBD07C] animate-scroll-line" />
        </span>
      </div>
    </section>
  );
}
