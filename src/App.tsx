import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ShoppingBag } from 'lucide-react';
import { DISCOUNT_RATE, type MenuItem } from './data/menu';
import {
  addItemToCart,
  formatPrice,
  getCartTotals,
  updateCartItemQuantity,
  type CartEntry,
} from './utils/interactions';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { GiftSection } from './components/GiftSection';
import { ExperienceSection } from './components/ExperienceSection';
import { GuestbookSection } from './components/GuestbookSection';
import { PostcardSection } from './components/PostcardSection';
import { FooterSection } from './components/FooterSection';
import { MenuItemModal, VisitModal } from './components/Modals';
import { OrderDrawer } from './components/OrderDrawer';
import { AmbientMusicToggle } from './components/AmbientMusicToggle';
import { parsePostcardFromSearch } from './utils/postcard';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  const [discountApplied, setDiscountApplied] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [visitOpen, setVisitOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [sharedPostcard] = useState(() =>
    typeof window !== 'undefined' ? parsePostcardFromSearch(window.location.search) : null
  );

  const cartTotals = getCartTotals(cart, discountApplied, DISCOUNT_RATE);

  // Initialize Lenis smooth scrolling synchronized with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', handleScroll);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once fonts settle so trigger positions stay accurate
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      window.clearTimeout(refreshId);
      gsap.ticker.remove(raf);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Pause background smooth scroll while any modal or drawer is open
  useEffect(() => {
    const isModalOpen = Boolean(selectedItem) || visitOpen || orderOpen;
    if (isModalOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [selectedItem, visitOpen, orderOpen]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, {
          offset: sectionId === 'hero' ? 0 : -64,
          duration: 1.1,
        });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  // Scroll to the postcard studio when arriving from a shared postcard URL
  useEffect(() => {
    if (!sharedPostcard) return;
    const timerId = window.setTimeout(() => {
      scrollToSection('postcard');
    }, 320);
    return () => window.clearTimeout(timerId);
  }, [sharedPostcard, scrollToSection]);

  const handleBuyFromCard = useCallback((item: MenuItem) => {
    setCart((prev) => addItemToCart(prev, item));
  }, []);

  const handleBuyNowFromModal = useCallback((item: MenuItem) => {
    setCart((prev) => addItemToCart(prev, item));
    setOrderOpen(true);
  }, []);

  const handleUpdateQuantity = useCallback((itemId: string, delta: number) => {
    setCart((prev) => updateCartItemQuantity(prev, itemId, delta));
  }, []);

  return (
    <div className="relative min-h-screen bg-[#071611] text-[#F7F1E5] overflow-x-clip">
      {/* Continuous dual-depth snowfall across the entire viewport */}
      <SnowfallOverlay reducedMotion={reducedMotion} />

      {/* Sticky 1-row, 3-zone header */}
      <Header
        onNavigate={scrollToSection}
        onOpenVisit={() => setVisitOpen(true)}
      />

      {/* Main landing page flow */}
      <main>
        <HeroSection
          onExploreMenu={() => scrollToSection('menu')}
          reducedMotion={reducedMotion}
        />

        <MenuSection
          cart={cart}
          discountApplied={discountApplied}
          reducedMotion={reducedMotion}
          onSelectItem={setSelectedItem}
          onBuyItem={handleBuyFromCard}
          onUpdateQuantity={handleUpdateQuantity}
        />

        <GiftSection
          discountApplied={discountApplied}
          onToggleDiscount={() => setDiscountApplied((prev) => !prev)}
          reducedMotion={reducedMotion}
        />

        <ExperienceSection reducedMotion={reducedMotion} />

        <GuestbookSection reducedMotion={reducedMotion} />

        <PostcardSection initialPostcard={sharedPostcard} reducedMotion={reducedMotion} />
      </main>

      <FooterSection
        onOpenVisit={() => setVisitOpen(true)}
        onBackToTop={() => scrollToSection('hero')}
        reducedMotion={reducedMotion}
      />

      {/* Ambient Christmas music & gentle holiday chimes toggle */}
      <AmbientMusicToggle reducedMotion={reducedMotion} />

      {/* Compact floating order bar when items are in the bag */}
      {cartTotals.itemCount > 0 && !orderOpen && (
        <button
          type="button"
          onClick={() => setOrderOpen(true)}
          aria-label={`View order with ${cartTotals.itemCount} items totaling ${formatPrice(cartTotals.total)}`}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 h-10 sm:h-[46px] inline-flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-5 rounded-sm bg-[#8F1D24] hover:bg-[#A8242C] text-[#FBF7F0] border border-[#EBD07C]/50 shadow-[0_14px_34px_rgba(0,0,0,0.55)] text-xs sm:text-sm font-medium tabular-nums whitespace-nowrap transition-transform active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
        >
          <ShoppingBag className="w-4 h-4 text-[#EBD07C]" aria-hidden="true" />
          <span>View Order ({cartTotals.itemCount})</span>
          <span aria-hidden="true" className="text-[#EBD07C]/70">·</span>
          <span>{formatPrice(cartTotals.total)}</span>
        </button>
      )}

      {/* Interactive dialogs & drawers */}
      <MenuItemModal
        item={selectedItem}
        discountApplied={discountApplied}
        onClose={() => setSelectedItem(null)}
        onBuyNow={handleBuyNowFromModal}
        onReserve={() => setVisitOpen(true)}
      />

      <VisitModal
        isOpen={visitOpen}
        discountApplied={discountApplied}
        reducedMotion={reducedMotion}
        onClose={() => setVisitOpen(false)}
      />

      <OrderDrawer
        isOpen={orderOpen}
        cart={cart}
        discountApplied={discountApplied}
        reducedMotion={reducedMotion}
        onToggleDiscount={() => setDiscountApplied((prev) => !prev)}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={() => setCart([])}
        onClose={() => setOrderOpen(false)}
      />
    </div>
  );
}

export default App;
