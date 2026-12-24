import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  onOpenVisit: () => void;
}

const NAV_LINKS = [
  { id: 'menu', label: 'Menu' },
  { id: 'gift', label: 'Holiday Gift' },
  { id: 'experience', label: 'Experience' },
  { id: 'postcard', label: 'Postcards' },
  { id: 'hours', label: 'Hours' },
];

export function Header({ onNavigate, onOpenVisit }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#071611]/95 border-b border-[#D9B54A]/18 shadow-[0_10px_28px_rgba(0,0,0,0.42)]'
            : 'bg-gradient-to-b from-[#06120E]/75 via-[#06120E]/20 to-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('hero');
            }}
            className="font-serif text-xs sm:text-base md:text-lg font-semibold tracking-[0.11em] sm:tracking-[0.14em] text-[#FBF7F0] hover:text-[#EBD07C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
          >
            MERRY CHRISTMAS CAFÉ
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-9">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className="relative py-1 text-sm font-medium text-[#DFD5C3] hover:text-[#FBF7F0] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#D9B54A] after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action (plus mobile menu trigger on small screens) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenVisit}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] active:scale-[0.98] rounded-sm border border-[#D9B54A]/30 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A]"
            >
              Visit Our Café
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#FBF7F0] hover:text-[#EBD07C] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B54A]"
            >
              {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="fixed inset-0 z-50 md:hidden bg-[#06120E]/96 backdrop-blur-lg flex flex-col justify-between px-6 py-6"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-between border-b border-[#D9B54A]/15 pb-4">
            <span className="font-serif text-sm font-semibold tracking-[0.14em] text-[#FBF7F0]">
              MERRY CHRISTMAS CAFÉ
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-11 h-11 text-[#FBF7F0] hover:text-[#EBD07C] cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile links" className="flex flex-col gap-6 my-auto">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className="font-serif text-3xl text-[#FBF7F0] hover:text-[#EBD07C] transition-colors py-1"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenVisit();
            }}
            className="w-full py-3.5 px-6 text-base font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] rounded-sm border border-[#D9B54A]/35 transition-colors cursor-pointer"
          >
            Visit Our Café
          </button>
        </div>
      )}
    </>
  );
}
