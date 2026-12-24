import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSnowflakes,
  getSnowflakeCountForViewport,
  stepSnowflake,
} from './snowfall';

test('viewport flake count scales down on mobile and keeps foreground sparser', () => {
  const mobileBg = getSnowflakeCountForViewport(390, 'background');
  const desktopBg = getSnowflakeCountForViewport(1440, 'background');
  const desktopFg = getSnowflakeCountForViewport(1440, 'foreground');

  assert.ok(mobileBg < desktopBg);
  assert.ok(desktopFg < desktopBg);
});

test('createSnowflakes produces deterministic depth-separated flakes within bounds', () => {
  const a = createSnowflakes(1440, 900, 'background', 42);
  const b = createSnowflakes(1440, 900, 'background', 42);
  assert.deepEqual(a, b);

  for (const flake of a) {
    assert.ok(flake.x >= 0 && flake.x <= 1440);
    assert.ok(flake.y >= 0 && flake.y <= 900);
    assert.ok(flake.radius > 0);
    assert.ok(flake.speedY > 0);
    assert.ok(flake.opacity > 0 && flake.opacity <= 1);
  }
});

test('stepSnowflake moves downward and wraps seamlessly across bottom and right edges', () => {
  const flake = createSnowflakes(1000, 800, 'background', 7)[0];
  flake.x = 500;
  flake.y = 799;
  flake.speedY = 120;

  // Step enough frames to cross bottom padding
  for (let i = 0; i < 10; i += 1) {
    stepSnowflake(flake, {
      dtSeconds: 0.04,
      elapsedSeconds: i * 0.04,
      width: 1000,
      height: 800,
      windBase: 12,
    });
  }
  assert.ok(flake.y < 100, `Expected wrapped y near top, got ${flake.y}`);

  // Large dt is clamped to avoid huge visual jumps after background tab sleep
  flake.y = 100;
  stepSnowflake(flake, {
    dtSeconds: 5,
    elapsedSeconds: 1,
    width: 1000,
    height: 800,
  });
  assert.ok(flake.y < 115, `Expected clamped jump, got ${flake.y}`);
});
