import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Minus, Plus, ShoppingBag } from 'lucide-react';
import {
  DISCOUNT_RATE,
  MENU_ITEMS,
  PROMO_CODE,
  type MenuFilter,
  type MenuItem,
} from '../data/menu';
import {
  computeCardTilt,
  filterMenuItems,
  formatPrice,
  getDiscountedPrice,
  NEUTRAL_TILT,
  type CartEntry,
  type TiltState,
} from '../utils/interactions';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

const FILTERS: MenuFilter[] = ['All', 'Warm Drinks', 'Bakery'];

interface MenuCardProps {
  item: MenuItem;
  cartQuantity: number;
  discountApplied: boolean;
  reducedMotion: boolean;
  onSelect: (item: MenuItem) => void;
  onBuy: (item: MenuItem) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
}

function MenuCard({
  item,
  cartQuantity,
  discountApplied,
  reducedMotion,
  onSelect,
  onBuy,
  onUpdateQuantity,
}: MenuCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [tilt, setTilt] = useState<TiltState>(NEUTRAL_TILT);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType === 'touch' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setTilt(computeCardTilt(event.clientX, event.clientY, rect, 7));
  };

  const handlePointerLeave = () => {
    setTilt(NEUTRAL_TILT);
  };

  const isCrimson = item.accent === 'crimson';
  const discountedPrice = getDiscountedPrice(item.price, DISCOUNT_RATE);

  const borderGlowClass = isCrimson
    ? 'border-[#8F1D24]/45 hover:border-[#D95B63]/75 hover:shadow-[0_24px_50px_rgba(0,0,0,0.55),0_0_28px_rgba(168,36,44,0.28)]'
    : 'border-[#2A6B4F]/50 hover:border-[#53A882]/75 hover:shadow-[0_24px_50px_rgba(0,0,0,0.55),0_0_28px_rgba(42,107,79,0.28)]';

  const topHairlineClass = isCrimson
    ? 'bg-gradient-to-r from-transparent via-[#C63D45] to-transparent'
    : 'bg-gradient-to-r from-transparent via-[#499C77] to-transparent';

  return (
    <div className="menu-card-reveal h-full">
      <article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          reducedMotion
            ? undefined
            : {
                transform: tilt.isHovered
                  ? `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateY(-6px)`
                  : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)',
                transition: tilt.isHovered
                  ? 'transform 90ms ease-out, border-color 220ms ease, box-shadow 220ms ease'
                  : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms ease, box-shadow 220ms ease',
              }
        }
        className={`group relative h-full flex flex-col rounded-md bg-[#0B2018]/92 border ${borderGlowClass} overflow-hidden will-change-transform shadow-[0_14px_34px_rgba(0,0,0,0.38)]`}
      >
        {/* Subtle festive top accent line */}
        <span aria-hidden="true" className={`absolute top-0 inset-x-0 h-px z-10 opacity-80 ${topHairlineClass}`} />

        {/* Dynamic soft warm specular glare following pointer */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            style={{
              opacity: tilt.isHovered ? 0.55 : 0,
              background: `radial-gradient(280px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(235, 208, 124, 0.16), transparent 65%)`,
            }}
          />
        )}

        {/* Product image */}
        <button
          type="button"
          onClick={() => onSelect(item)}
          aria-label={`Open ${item.name} details`}
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#06120E] block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D9B54A]"
        >
          <ResilientImage
            src={item.image}
            alt={item.imageAlt}
            fallbackTitle={item.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0B2018] via-[#0B2018]/40 to-transparent"
          />
        </button>

        {/* Card content */}
        <div className="relative z-10 flex flex-col flex-1 p-3 sm:p-5 lg:p-6">
          <p className="text-[11px] sm:text-xs text-[#C7B99F] tracking-wide mb-1 sm:mb-2 truncate">
            <span>{item.category}</span>
            <span className="hidden sm:inline">
              {' '}
              <span aria-hidden="true" className="mx-1.5 text-[#D9B54A]/60">
                ·
              </span>{' '}
              <span className="text-[#EBD07C]/90">{item.note}</span>
            </span>
          </p>

          <h3 className="font-serif text-[15px] sm:text-xl lg:text-2xl font-medium text-[#FBF7F0] leading-snug mb-1.5 sm:mb-2.5">
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="text-left hover:text-[#EBD07C] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A]"
            >
              {item.name}
            </button>
          </h3>

          <p className="text-xs sm:text-sm leading-snug sm:leading-relaxed text-[#D8CEBC] line-clamp-3 sm:line-clamp-none mb-3.5 sm:mb-6 flex-1">
            {item.description}
          </p>

          <div className="pt-2.5 sm:pt-4 border-t border-[#D9B54A]/15 space-y-2.5">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-baseline gap-1.5 sm:gap-2 tabular-nums">
                <span className="text-sm sm:text-base font-semibold text-[#FBF7F0]">
                  {formatPrice(discountApplied ? discountedPrice : item.price)}
                </span>
                {discountApplied && (
                  <span className="text-[11px] sm:text-xs text-[#B8AD9B] line-through">
                    {formatPrice(item.price)}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelect(item)}
                aria-label={`View tasting notes for ${item.name}`}
                className="inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-medium text-[#EBD07C] hover:text-[#FBF7F0] py-1 px-0.5 sm:px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
              >
                <span className="sm:hidden">Details</span>
                <span className="hidden sm:inline">Tasting Notes</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>

            {cartQuantity > 0 ? (
              <div className="flex items-center justify-between rounded-sm bg-[#06120E] border border-[#D9B54A]/40 px-2 py-1">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.id, -1)}
                  aria-label={`Remove one ${item.name}`}
                  className="w-7 h-7 flex items-center justify-center text-[#DFD5C3] hover:text-[#FBF7F0] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="text-xs font-medium text-[#EBD07C] tabular-nums">
                  {cartQuantity} in order
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.id, 1)}
                  aria-label={`Add one more ${item.name}`}
                  className="w-7 h-7 flex items-center justify-center text-[#DFD5C3] hover:text-[#FBF7F0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onBuy(item)}
                aria-label={`Buy ${item.name}`}
                className="w-full py-2 px-3 rounded-sm bg-[#8F1D24] hover:bg-[#A8242C] active:scale-[0.98] border border-[#EBD07C]/30 text-xs sm:text-sm font-medium text-[#FBF7F0] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#EBD07C]" aria-hidden="true" />
                <span>Buy</span>
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}

interface MenuSectionProps {
  cart: CartEntry[];
  discountApplied: boolean;
  reducedMotion: boolean;
  onSelectItem: (item: MenuItem) => void;
  onBuyItem: (item: MenuItem) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
}

export function MenuSection({
  cart,
  discountApplied,
  reducedMotion,
  onSelectItem,
  onBuyItem,
  onUpdateQuantity,
}: MenuSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasMountedRef = useRef(false);
  const [activeFilter, setActiveFilter] = useState<MenuFilter>('All');

  const visibleItems = filterMenuItems(MENU_ITEMS, activeFilter);

  // Initial scroll-triggered staggered reveal
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.menu-heading-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 94%',
          once: true,
        },
      });

      gsap.from('.menu-card-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.menu-grid',
          start: 'top 96%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Smooth transition when switching filter tabs after mount
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.menu-card-reveal',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [activeFilter, reducedMotion]);

  return (
    <section
      id="menu"
      ref={sectionRef}
      className="relative py-14 sm:py-28 lg:py-36 overflow-x-clip"
    >
      {/* z-0: Subtle layered evergreen atmosphere */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-gradient-to-b from-[#071611] via-[#091C15] to-[#071611]"
      >
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[min(92vw,1080px)] h-[480px] bg-[radial-gradient(ellipse_at_center,rgba(217,181,74,0.09)_0%,rgba(217,181,74,0.02)_45%,transparent_72%)]" />
      </div>

      {/* z-20: Interactive menu content */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 sm:gap-8 mb-8 sm:mb-14 lg:mb-16">
          <div className="max-w-xl">
            <p className="menu-heading-reveal flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#EBD07C] mb-2.5 sm:mb-4">
              <span className="h-px w-6 sm:w-8 bg-[#D9B54A]/65" aria-hidden="true" />
              <span>Christmas Menu · Seasonal Favorites</span>
            </p>
            <h2 className="menu-heading-reveal font-serif text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.14] sm:leading-[1.12] font-medium text-[#FBF7F0] mb-2.5 sm:mb-4">
              Poured Warm, Baked for the Holidays
            </h2>
            <p className="menu-heading-reveal text-sm sm:text-base text-[#DFD5C3] leading-relaxed">
              Four limited-edition winter creations crafted with spiced syrups, single-origin chocolate, and cultured butter.
            </p>
          </div>

          <div className="menu-heading-reveal flex flex-col sm:items-end gap-2.5 sm:gap-3">
            {discountApplied && (
              <p className="text-xs sm:text-sm text-[#EBD07C] tabular-nums">
                20% holiday gift applied ({PROMO_CODE})
              </p>
            )}
            <div
              role="group"
              aria-label="Filter Christmas menu"
              className="inline-flex items-center gap-1 p-1 rounded-sm bg-[#06120E]/85 border border-[#D9B54A]/20 self-start sm:self-auto"
            >
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A] ${
                      isActive
                        ? 'bg-[#8F1D24] text-[#FBF7F0]'
                        : 'text-[#DFD5C3] hover:text-[#FBF7F0] hover:bg-[#102B21]'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          className={`menu-grid grid grid-cols-2 gap-3 sm:gap-6 lg:gap-7 ${
            visibleItems.length === 4
              ? 'lg:grid-cols-4'
              : 'max-w-3xl mx-auto'
          }`}
        >
          {visibleItems.map((item) => {
            const cartQuantity = cart.find((entry) => entry.item.id === item.id)?.quantity ?? 0;
            return (
              <MenuCard
                key={item.id}
                item={item}
                cartQuantity={cartQuantity}
                discountApplied={discountApplied}
                reducedMotion={reducedMotion}
                onSelect={onSelectItem}
                onBuy={onBuyItem}
                onUpdateQuantity={onUpdateQuantity}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
