export type SnowLayer = 'background' | 'foreground';

export interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmplitude: number;
  driftFrequency: number;
  phase: number;
  opacity: number;
  depth: number;
}

/** Deterministic PRNG (Mulberry32) so snowfall distribution is reproducible and testable. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Scales flake count cleanly by viewport width so mobile stays smooth at 60fps. */
export function getSnowflakeCountForViewport(width: number, layer: SnowLayer): number {
  const safeWidth = Math.max(320, Math.min(2560, width));
  if (layer === 'background') {
    if (safeWidth < 640) return 46;
    if (safeWidth < 1024) return 72;
    return 104;
  }
  if (safeWidth < 640) return 12;
  if (safeWidth < 1024) return 18;
  return 26;
}

export function createSnowflakes(
  width: number,
  height: number,
  layer: SnowLayer,
  seed = layer === 'background' ? 1225 : 2026
): Snowflake[] {
  const rand = createSeededRandom(seed);
  const count = getSnowflakeCountForViewport(width, layer);
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const flakes: Snowflake[] = [];

  for (let i = 0; i < count; i += 1) {
    const depth = rand(); // 0 = farthest in layer, 1 = nearest in layer
    if (layer === 'background') {
      flakes.push({
        x: rand() * safeW,
        y: rand() * safeH,
        radius: 0.9 + depth * 2.1,
        speedY: 16 + depth * 28,
        driftAmplitude: 8 + depth * 18,
        driftFrequency: 0.35 + rand() * 0.55,
        phase: rand() * Math.PI * 2,
        opacity: 0.22 + depth * 0.45,
        depth,
      });
    } else {
      flakes.push({
        x: rand() * safeW,
        y: rand() * safeH,
        radius: 2.8 + depth * 2.8,
        speedY: 36 + depth * 34,
        driftAmplitude: 18 + depth * 24,
        driftFrequency: 0.28 + rand() * 0.42,
        phase: rand() * Math.PI * 2,
        opacity: 0.14 + depth * 0.22,
        depth,
      });
    }
  }

  return flakes;
}

export interface StepOptions {
  dtSeconds: number;
  elapsedSeconds: number;
  width: number;
  height: number;
  windBase?: number;
}

/** Advances a single snowflake in place with clamped delta, gentle wind sway, and seamless wrapping. */
export function stepSnowflake(flake: Snowflake, options: StepOptions): Snowflake {
  const dt = Math.min(0.05, Math.max(0, options.dtSeconds));
  const windBase = options.windBase ?? 10;
  const sway = Math.sin(options.elapsedSeconds * flake.driftFrequency + flake.phase) * flake.driftAmplitude;

  let nextX = flake.x + (windBase * (0.5 + flake.depth * 0.6) + sway) * dt;
  let nextY = flake.y + flake.speedY * dt;

  const pad = flake.radius * 2 + 8;
  if (nextY > options.height + pad) {
    nextY = -pad;
    nextX = ((nextX + flake.phase * 17) % (options.width + pad * 2)) - pad;
  }
  if (nextX > options.width + pad) {
    nextX = -pad;
  } else if (nextX < -pad) {
    nextX = options.width + pad;
  }

  flake.x = nextX;
  flake.y = nextY;
  return flake;
}
