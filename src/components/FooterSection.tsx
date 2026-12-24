import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUp, Clock, Instagram, MapPin } from 'lucide-react';
import { OPENING_HOURS } from '../data/menu';

gsap.registerPlugin(ScrollTrigger);

interface FooterSectionProps {
  onOpenVisit: () => void;
  onBackToTop: () => void;
  reducedMotion: boolean;
}

export function FooterSection({
  onOpenVisit,
  onBackToTop,
  reducedMotion,
}: FooterSectionProps) {
  const ctaRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !ctaRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.cta-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: ctaRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, ctaRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <>
      {/* Final CTA Band */}
      <section
        id="visit"
        ref={ctaRef}
        className="relative py-16 sm:py-32 overflow-x-clip border-t border-[#D9B54A]/20"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_50%,#2A1015_0%,#0C1E17_58%,#06120E_100%)]"
        >
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,780px)] h-[360px] bg-[radial-gradient(ellipse_at_center,rgba(217,181,74,0.16)_0%,rgba(217,181,74,0.04)_44%,transparent_72%)]" />
        </div>

        <div className="relative z-20 max-w-3xl mx-auto px-4 sm:px-8 text-center">
          <p className="cta-reveal inline-flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#EBD07C] mb-3.5 sm:mb-5">
            <span className="h-px w-6 sm:w-8 bg-[#D9B54A]/65" aria-hidden="true" />
            <span>Step Inside the Glow</span>
            <span className="h-px w-6 sm:w-8 bg-[#D9B54A]/65" aria-hidden="true" />
          </p>

          <h2 className="cta-reveal font-serif text-2xl sm:text-5xl lg:text-[3.35rem] leading-[1.12] sm:leading-[1.08] font-medium text-[#FBF7F0] mb-3.5 sm:mb-5">
            Make This Christmas a Little Warmer.
          </h2>

          <p className="cta-reveal text-sm sm:text-lg text-[#DFD5C3] leading-relaxed max-w-xl mx-auto mb-7 sm:mb-10">
            Reserve a cozy fireside table for two or drop by after an evening walk through the snow.
          </p>

          <div className="cta-reveal">
            <button
              type="button"
              onClick={onOpenVisit}
              className="group inline-flex items-center gap-2.5 sm:gap-3 px-6 py-3 sm:px-8 sm:py-4 text-sm sm:text-base font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] active:scale-[0.98] rounded-sm border border-[#EBD07C]/40 shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
            >
              <span>Visit Our Café</span>
              <ArrowRight
                className="w-4 h-4 text-[#EBD07C] transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer id="hours" className="relative bg-[#050F0B] border-t border-[#D9B54A]/15">
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-8 sm:pt-16 sm:pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 pb-10 sm:pb-14 border-b border-[#D9B54A]/15">
            {/* Brand */}
            <div className="lg:col-span-4">
              <p className="font-serif text-base sm:text-lg font-semibold tracking-[0.14em] text-[#FBF7F0] mb-2.5 sm:mb-3">
                MERRY CHRISTMAS CAFÉ
              </p>
              <p className="text-sm leading-relaxed text-[#C7B99F] max-w-xs">
                A little Christmas, a lot of coffee. Pouring seasonal warmth and handcrafted holiday pastries all winter long.
              </p>
            </div>

            {/* Location */}
            <div className="lg:col-span-3">
              <h3 className="font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#EBD07C] mb-4 flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                Location
              </h3>
              <address className="not-italic text-sm leading-relaxed text-[#DFD5C3]">
                24 Evergreen Lane
                <br />
                Old Lantern Quarter
                <br />
                Winterbrook, WB 10420
              </address>
              <button
                type="button"
                onClick={onOpenVisit}
                className="mt-3 text-sm text-[#EBD07C] hover:text-[#FBF7F0] underline underline-offset-4 decoration-[#D9B54A]/50 transition-colors cursor-pointer"
              >
                Plan your visit
              </button>
            </div>

            {/* Opening Hours */}
            <div className="lg:col-span-3">
              <h3 className="font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#EBD07C] mb-4 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Opening Hours
              </h3>
              <dl className="space-y-2 text-sm tabular-nums">
                {OPENING_HOURS.map((row) => (
                  <div key={row.days} className="flex justify-between gap-4 text-[#DFD5C3]">
                    <dt className="text-[#C7B99F]">{row.days}</dt>
                    <dd className="text-right whitespace-nowrap">{row.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Social */}
            <div className="lg:col-span-2">
              <h3 className="font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#EBD07C] mb-4">
                Follow Us
              </h3>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Merry Christmas Café on Instagram"
                className="inline-flex items-center gap-2.5 text-sm text-[#DFD5C3] hover:text-[#EBD07C] transition-colors py-1"
              >
                <Instagram className="w-4 h-4 text-[#EBD07C]" aria-hidden="true" />
                <span>@merrychristmascafe</span>
              </a>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8AD9B]">
            <p>© {new Date().getFullYear()} Merry Christmas Café. All rights reserved.</p>
            <button
              type="button"
              onClick={onBackToTop}
              className="inline-flex items-center gap-1.5 text-[#DFD5C3] hover:text-[#EBD07C] transition-colors py-1.5 px-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A]"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
