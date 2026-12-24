import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAROL_BARS,
  CHIME_SCALE_MIDI,
  SCROLL_CHIME_DISTANCE_PX,
  SCROLL_CHIME_MIN_INTERVAL_MS,
  getAmbientToggleCopy,
  getCarolBarForIndex,
  getNextChimeMidi,
  midiToFreq,
  shouldTriggerScrollChime,
} from './christmasAudio';

test('midiToFreq converts A4 and octave relationships accurately', () => {
  assert.equal(Math.round(midiToFreq(69)), 440);
  assert.equal(Math.round(midiToFreq(81)), 880);
  assert.equal(Math.round(midiToFreq(57)), 220);
});

test('CAROL_BARS starts with Jingle Bells chorus and wraps cleanly', () => {
  const firstBar = getCarolBarForIndex(0);
  // E5, E5, E5 (Jingle Bells opening)
  assert.deepEqual(
    firstBar.notes.map((n) => n.midi),
    [76, 76, 76]
  );
  assert.equal(getCarolBarForIndex(CAROL_BARS.length), firstBar);
  assert.equal(getCarolBarForIndex(-1), CAROL_BARS[CAROL_BARS.length - 1]);
  assert.ok(CAROL_BARS.length >= 20);
});

test('getNextChimeMidi cycles smoothly through festive bell notes', () => {
  assert.equal(getNextChimeMidi(0), CHIME_SCALE_MIDI[0]);
  assert.equal(getNextChimeMidi(CHIME_SCALE_MIDI.length + 2), CHIME_SCALE_MIDI[2]);
});

test('shouldTriggerScrollChime gates chime bursts by both distance and interval', () => {
  assert.equal(
    shouldTriggerScrollChime(SCROLL_CHIME_DISTANCE_PX - 1, SCROLL_CHIME_MIN_INTERVAL_MS + 50),
    false
  );
  assert.equal(
    shouldTriggerScrollChime(SCROLL_CHIME_DISTANCE_PX + 20, SCROLL_CHIME_MIN_INTERVAL_MS - 10),
    false
  );
  assert.equal(
    shouldTriggerScrollChime(SCROLL_CHIME_DISTANCE_PX, SCROLL_CHIME_MIN_INTERVAL_MS),
    true
  );
});

test('getAmbientToggleCopy reflects Christmas Carol states cleanly', () => {
  const offCopy = getAmbientToggleCopy(false, false, true);
  assert.equal(offCopy.desktopTitle, 'Christmas Carol');
  assert.equal(offCopy.mobileTitle, 'Carol');
  assert.equal(offCopy.desktopStatus, 'Off');
  assert.match(offCopy.ariaLabel, /Christmas Carol/i);

  const armedCopy = getAmbientToggleCopy(true, false, true);
  assert.equal(armedCopy.desktopStatus, 'Scroll to Play');
  assert.equal(armedCopy.mobileStatus, 'Scroll');

  const playingCopy = getAmbientToggleCopy(true, true, true);
  assert.equal(playingCopy.desktopStatus, 'Playing');
  assert.equal(playingCopy.mobileStatus, 'Playing');

  const unavailableCopy = getAmbientToggleCopy(false, false, false);
  assert.equal(unavailableCopy.desktopStatus, 'Unavailable');
});
