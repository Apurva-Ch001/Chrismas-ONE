import { useEffect, useRef } from 'react';
import { createSnowflakes, stepSnowflake, type Snowflake } from '../utils/snowfall';

function buildFlakeSprite(soft: boolean): HTMLCanvasElement {
  const size = soft ? 28 : 14;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext('2d');
  if (!ctx) return sprite;

  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  if (soft) {
    gradient.addColorStop(0, 'rgba(255, 250, 240, 0.92)');
    gradient.addColorStop(0.38, 'rgba(250, 245, 235, 0.5)');
    gradient.addColorStop(1, 'rgba(250, 245, 235, 0)');
  } else {
    gradient.addColorStop(0, 'rgba(255, 252, 246, 1)');
    gradient.addColorStop(0.55, 'rgba(248, 244, 236, 0.78)');
    gradient.addColorStop(1, 'rgba(248, 244, 236, 0)');
  }
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, Math.PI * 2);
  ctx.fill();
  return sprite;
}

interface SnowfallOverlayProps {
  reducedMotion: boolean;
}

export function SnowfallOverlay({ reducedMotion }: SnowfallOverlayProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;

    const bgCtx = bgCanvas.getContext('2d');
    const fgCtx = fgCanvas.getContext('2d');
    if (!bgCtx || !fgCtx) return;

    const bgSprite = buildFlakeSprite(false);
    const fgSprite = buildFlakeSprite(true);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let bgFlakes: Snowflake[] = [];
    let fgFlakes: Snowflake[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const sizeCanvas = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, dpr: number) => {
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      sizeCanvas(bgCanvas, bgCtx, dpr);
      sizeCanvas(fgCanvas, fgCtx, dpr);
      bgFlakes = createSnowflakes(width, height, 'background', 1225);
      fgFlakes = createSnowflakes(width, height, 'foreground', 2026);
    };

    const renderLayer = (
      ctx: CanvasRenderingContext2D,
      sprite: HTMLCanvasElement,
      flakes: Snowflake[],
      opacityBoost: number
    ) => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        const diameter = flake.radius * 2.4;
        ctx.globalAlpha = Math.min(0.92, flake.opacity + opacityBoost);
        ctx.drawImage(sprite, flake.x - diameter / 2, flake.y - diameter / 2, diameter, diameter);
      }
      ctx.globalAlpha = 1;
    };

    const drawAll = () => {
      renderLayer(bgCtx, bgSprite, bgFlakes, 0.06);
      renderLayer(fgCtx, fgSprite, fgFlakes, 0.02);
    };

    resize();
    drawAll();

    const handleResize = () => {
      resize();
      if (reducedMotion) drawAll();
    };
    window.addEventListener('resize', handleResize, { passive: true });

    if (reducedMotion) {
      return () => window.removeEventListener('resize', handleResize);
    }

    const tick = (now: number) => {
      const dtSeconds = (now - lastTime) / 1000;
      lastTime = now;
      const clampedDt = Math.min(0.05, Math.max(0, dtSeconds));
      elapsed += clampedDt;

      for (let i = 0; i < bgFlakes.length; i += 1) {
        stepSnowflake(bgFlakes[i], {
          dtSeconds: clampedDt,
          elapsedSeconds: elapsed,
          width,
          height,
          windBase: 8,
        });
      }
      for (let i = 0; i < fgFlakes.length; i += 1) {
        stepSnowflake(fgFlakes[i], {
          dtSeconds: clampedDt,
          elapsedSeconds: elapsed,
          width,
          height,
          windBase: 14,
        });
      }

      drawAll();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion]);

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        data-testid="snowfall-background"
        data-snow-layer="background"
        data-reduced-motion={reducedMotion ? 'true' : 'false'}
        className="fixed inset-0 w-full h-full z-10 pointer-events-none select-none"
      />
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        data-testid="snowfall-foreground"
        data-snow-layer="foreground"
        data-reduced-motion={reducedMotion ? 'true' : 'false'}
        className="fixed inset-0 w-full h-full z-30 pointer-events-none select-none"
      />
    </>
  );
}
