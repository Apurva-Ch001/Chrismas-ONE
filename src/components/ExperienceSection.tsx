import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPERIENCE_IMAGE, HERO_IMAGE } from '../data/menu';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

const EXPERIENCE_PILLARS = [
  {
    number: '01.',
    title: 'Small-Batch Winter Roasts',
    detail:
      'Every morning begins with freshly roasted beans steeped with whole cinnamon bark, roasted clove, and dark molasses notes.',
  },
  {
    number: '02.',
    title: 'Baked Fresh Before Dawn',
    detail:
      'Our pastry kitchen turns out warm red velvet sponge, butter shortbread stars, and hand-iced gingerbread cookies while snow settles outside.',
  },
  {
    number: '03.',
    title: 'Candlelit Hearth & Tree',
    detail:
      'Settle into deep emerald velvet beside the crackling hearth, softly glowing brass tapers, and our towering evergreen tree.',
  },
];

interface ExperienceSectionProps {
  reducedMotion: boolean;
}

export function ExperienceSection({ reducedMotion }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Background layer subtle parallax
      gsap.to('.exp-backdrop-parallax', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Primary framed photograph inner parallax
      gsap.fromTo(
        '.exp-primary-img',
        { yPercent: -6, scale: 1.1 },
        {
          yPercent: 6,
          scale: 1.1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.exp-media-stage',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      // Secondary inset photograph moves slightly faster for layered depth
      gsap.fromTo(
        '.exp-inset-frame',
        { y: 36 },
        {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: '.exp-media-stage',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      // Scroll-triggered reveals
      gsap.from('.exp-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 74%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative py-16 sm:py-32 lg:py-40 overflow-x-clip"
    >
      {/* z-0: Toned atmospheric parallax background */}
      <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden bg-[#071611]">
        <div className="exp-backdrop-parallax absolute -inset-y-16 inset-x-0 opacity-[0.11] will-change-transform">
          <img
            src={HERO_IMAGE}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#071611] via-[#071611]/78 to-[#071611]" />
      </div>

      {/* z-20: Asymmetric editorial layout */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-14 items-center">
          {/* Layered parallax photography stage */}
          <div className="exp-media-stage lg:col-span-7 relative pb-2 sm:pb-14">
            <div className="exp-reveal relative aspect-[16/11] w-full rounded-md overflow-hidden border border-[#D9B54A]/25 shadow-[0_24px_60px_rgba(0,0,0,0.55)] bg-[#06120E]">
              <ResilientImage
                src={EXPERIENCE_IMAGE}
                alt="Cozy candlelit Christmas café parlor with green velvet banquette, glowing fireplace, decorated tree, and snow falling outside frosted windows"
                fallbackTitle="Cozy Café Parlor"
                loading="lazy"
                decoding="async"
                className="exp-primary-img w-full h-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#06120E]/45 via-transparent to-transparent"
              />
            </div>

            {/* Secondary layered inset detail */}
            <div className="exp-inset-frame hidden sm:block absolute -bottom-2 right-6 lg:-right-6 w-48 md:w-56 aspect-[4/3] rounded-md overflow-hidden border border-[#EBD07C]/35 shadow-[0_20px_44px_rgba(0,0,0,0.65)] bg-[#0B2018] will-change-transform">
              <ResilientImage
                src="/src/assets/images/menu_hot_chocolate_1797582714185.jpg"
                alt="Close-up of steaming hot chocolate with toasted marshmallows and cinnamon stick beside glowing holiday lights"
                fallbackTitle="Festive Pour"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Editorial narrative */}
          <div className="lg:col-span-5 lg:pl-4">
            <p className="exp-reveal flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#EBD07C] mb-3 sm:mb-4">
              <span className="h-px w-6 sm:w-8 bg-[#D9B54A]/65" aria-hidden="true" />
              <span>The Café Experience</span>
            </p>

            <h2 className="exp-reveal font-serif text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.14] sm:leading-[1.12] font-medium text-[#FBF7F0] mb-3.5 sm:mb-5">
              Where Every Sip Feels Like Christmas.
            </h2>

            <p className="exp-reveal text-sm sm:text-base leading-relaxed text-[#DFD5C3] mb-6 sm:mb-9">
              Tucked behind frosted arched windows, our parlor is built for lingering afternoons — golden fairy lights overhead, soft carols drifting through cedar and espresso aroma, and a warm mug waiting in from the cold.
            </p>

            <div className="divide-y divide-[#D9B54A]/18 border-t border-b border-[#D9B54A]/18">
              {EXPERIENCE_PILLARS.map((pillar) => (
                <div key={pillar.number} className="exp-reveal py-3.5 sm:py-5">
                  <h3 className="font-serif text-base sm:text-xl font-medium text-[#FBF7F0] mb-1 sm:mb-1.5">
                    <span className="text-[#EBD07C] mr-2 tabular-nums">{pillar.number}</span>{' '}
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#D2C7B4]">{pillar.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
