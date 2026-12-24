import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_POSTCARD_STATE,
  MAX_POSTCARD_MESSAGE_LENGTH,
  buildPostcardShareUrl,
  formatPostcardText,
  parsePostcardFromSearch,
  validatePostcard,
} from './postcard';

test('validatePostcard accepts default card and flags blank or oversized fields', () => {
  assert.deepEqual(validatePostcard(DEFAULT_POSTCARD_STATE), {});

  const invalid = validatePostcard({
    ...DEFAULT_POSTCARD_STATE,
    to: '   ',
    from: '',
    message: 'Hi',
  });
  assert.ok(invalid.to);
  assert.ok(invalid.from);
  assert.ok(invalid.message);

  const tooLong = validatePostcard({
    ...DEFAULT_POSTCARD_STATE,
    message: 'a'.repeat(MAX_POSTCARD_MESSAGE_LENGTH + 1),
  });
  assert.ok(tooLong.message);
});

test('formatPostcardText outputs greeting card with optional MERRY20 treat line', () => {
  const withPromo = formatPostcardText({
    ...DEFAULT_POSTCARD_STATE,
    to: 'Ananya',
    from: 'Kabir',
    message: 'Meet me for hot chocolate at 6 PM.',
    includePromo: true,
  });
  assert.match(withPromo, /Dear Ananya,/);
  assert.match(withPromo, /Warmly, Kabir/);
  assert.match(withPromo, /MERRY20/);

  const withoutPromo = formatPostcardText({
    ...DEFAULT_POSTCARD_STATE,
    includePromo: false,
  });
  assert.doesNotMatch(withoutPromo, /MERRY20/);
});

test('buildPostcardShareUrl and parsePostcardFromSearch round-trip customized cards safely', () => {
  const custom = {
    ...DEFAULT_POSTCARD_STATE,
    themeId: 'cocoa-hearth' as const,
    stampId: 'snowflake-post' as const,
    headline: 'Meet Me Under the Fairy Lights',
    to: 'Riya',
    from: 'Dev',
    message: 'Saving two velvet chairs by the fireplace for you.',
    includePromo: false,
  };

  const shareUrl = buildPostcardShareUrl('https://example.com/', custom);
  const parsed = parsePostcardFromSearch(new URL(shareUrl).search);

  assert.deepEqual(parsed, custom);
  assert.equal(parsePostcardFromSearch('?foo=bar'), null);

  // Unknown theme/stamp IDs fall back gracefully to defaults
  const sanitized = parsePostcardFromSearch(
    '?postcard=1&theme=unknown&stamp=invalid&to=Sam&from=Lee&msg=Happy+Holidays!&promo=1'
  );
  assert.equal(sanitized?.themeId, DEFAULT_POSTCARD_STATE.themeId);
  assert.equal(sanitized?.stampId, DEFAULT_POSTCARD_STATE.stampId);
  assert.equal(sanitized?.to, 'Sam');
});
