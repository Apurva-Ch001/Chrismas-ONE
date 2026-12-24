import { useEffect, useRef, useState } from 'react';
import { Music, Volume2 } from 'lucide-react';
import {
  ChristmasAmbientEngine,
  SCROLL_STOP_DELAY_MS,
  getAmbientToggleCopy,
  shouldTriggerScrollChime,
} from '../utils/christmasAudio';

interface AmbientMusicToggleProps {
  reducedMotion: boolean;
}

export function AmbientMusicToggle({ reducedMotion }: AmbientMusicToggleProps) {
  const engineRef = useRef<ChristmasAmbientEngine | null>(null);
  const scrollStopTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef<number>(typeof window !== 'undefined' ? window.scrollY : 0);
  const distanceAccumRef = useRef<number>(0);
  const lastChimeAtRef = useRef<number>(0);

  const [isSupported] = useState(() => ChristmasAmbientEngine.isSupported());
  const [isEnabled, setIsEnabled] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    return () => {
      if (scrollStopTimerRef.current !== null) {
        window.clearTimeout(scrollStopTimerRef.current);
      }
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isEnabled) {
      if (scrollStopTimerRef.current !== null) {
        window.clearTimeout(scrollStopTimerRef.current);
        scrollStopTimerRef.current = null;
      }
      setIsScrolling(false);
      return;
    }

    lastScrollYRef.current = window.scrollY;
    distanceAccumRef.current = 0;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const deltaY = Math.abs(currentY - lastScrollYRef.current);
      lastScrollYRef.current = currentY;

      if (deltaY < 0.5) return;

      engineRef.current?.resumeForScroll();
      setIsScrolling(true);

      distanceAccumRef.current += deltaY;
      const now = performance.now();
      if (shouldTriggerScrollChime(distanceAccumRef.current, now - lastChimeAtRef.current)) {
        engineRef.current?.triggerScrollSparkleChime();
        distanceAccumRef.current = 0;
        lastChimeAtRef.current = now;
      }

      if (scrollStopTimerRef.current !== null) {
        window.clearTimeout(scrollStopTimerRef.current);
      }

      scrollStopTimerRef.current = window.setTimeout(() => {
        scrollStopTimerRef.current = null;
        engineRef.current?.pauseForScrollIdle(false);
        setIsScrolling(false);
      }, SCROLL_STOP_DELAY_MS);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollStopTimerRef.current !== null) {
        window.clearTimeout(scrollStopTimerRef.current);
        scrollStopTimerRef.current = null;
      }
    };
  }, [isEnabled]);

  const handleToggle = async () => {
    if (!isSupported) return;

    if (!engineRef.current) {
      engineRef.current = new ChristmasAmbientEngine();
    }

    if (isEnabled) {
      engineRef.current.disableScrollMode();
      setIsEnabled(false);
      setIsScrolling(false);
      return;
    }

    const unlocked = await engineRef.current.enableScrollMode();
    if (unlocked) {
      setIsEnabled(true);
    }
  };

  const copy = getAmbientToggleCopy(isEnabled, isScrolling, isSupported);
  const audioState = !isEnabled ? 'paused' : isScrolling ? 'playing' : 'armed';

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={!isSupported}
      aria-pressed={isEnabled}
      aria-label={copy.ariaLabel}
      data-testid="ambient-music-toggle"
      data-audio-state={audioState}
      data-scroll-playing={isEnabled && isScrolling ? 'true' : 'false'}
      className={`fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 h-10 sm:h-[46px] inline-flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 rounded-sm border text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B54A] disabled:opacity-50 disabled:cursor-not-allowed ${
        isEnabled && isScrolling
          ? 'bg-[#173C2E] text-[#FBF7F0] border-[#EBD07C]/80 shadow-[0_14px_34px_rgba(0,0,0,0.62)]'
          : isEnabled
          ? 'bg-[#102B21] hover:bg-[#173C2E] text-[#FBF7F0] border-[#EBD07C]/55 shadow-[0_14px_34px_rgba(0,0,0,0.55)]'
          : 'bg-[#0B2018] hover:bg-[#102B21] text-[#FBF7F0] border-[#D9B54A]/35 shadow-[0_12px_28px_rgba(0,0,0,0.48)]'
      }`}
    >
      {isEnabled && isScrolling ? (
        reducedMotion ? (
          <Volume2 className="w-4 h-4 text-[#EBD07C] shrink-0" aria-hidden="true" />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex items-end gap-[2.5px] w-4 h-3.5 justify-center shrink-0"
          >
            <span className="w-[2.5px] h-full origin-bottom rounded-full bg-[#EBD07C] animate-chime-bar-1" />
            <span className="w-[2.5px] h-full origin-bottom rounded-full bg-[#EBD07C] animate-chime-bar-2" />
            <span className="w-[2.5px] h-full origin-bottom rounded-full bg-[#EBD07C] animate-chime-bar-3" />
          </span>
        )
      ) : (
        <Music
          className={`w-4 h-4 shrink-0 ${isEnabled ? 'text-[#EBD07C]' : 'text-[#D9B54A]'}`}
          aria-hidden="true"
        />
      )}

      <span className="sm:hidden">{copy.mobileTitle}</span>
      <span className="hidden sm:inline">{copy.desktopTitle}</span>
      <span aria-hidden="true" className="text-[#D9B54A]/65">
        ·
      </span>
      <span className={`sm:hidden ${isEnabled ? 'text-[#EBD07C]' : 'text-[#DFD5C3]'}`}>
        {copy.mobileStatus}
      </span>
      <span className={`hidden sm:inline ${isEnabled ? 'text-[#EBD07C]' : 'text-[#DFD5C3]'}`}>
        {copy.desktopStatus}
      </span>
    </button>
  );
}
