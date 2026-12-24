import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GUESTBOOK_FORM,
  INITIAL_GUESTBOOK_ENTRIES,
  MAX_GUESTBOOK_MESSAGE_LENGTH,
  computeAverageRating,
  createGuestbookEntry,
  getVisibleWindowIndices,
  stepCarouselIndex,
  validateGuestbookForm,
} from './guestbook';

test('stepCarouselIndex wraps cleanly forwards and backwards', () => {
  assert.equal(stepCarouselIndex(0, 1, 5), 1);
  assert.equal(stepCarouselIndex(4, 1, 5), 0);
  assert.equal(stepCarouselIndex(0, -1, 5), 4);
  assert.equal(stepCarouselIndex(0, 2, 0), 0);
});

test('getVisibleWindowIndices returns bounded cyclic slide indices', () => {
  assert.deepEqual(getVisibleWindowIndices(3, 5, 3), [3, 4, 0]);
  assert.deepEqual(getVisibleWindowIndices(1, 2, 3), [1, 0]);
  assert.deepEqual(getVisibleWindowIndices(2, 5, 1), [2]);
});

test('validateGuestbookForm checks required guest details and message bounds', () => {
  const emptyErrors = validateGuestbookForm(DEFAULT_GUESTBOOK_FORM);
  assert.ok(emptyErrors.guestName);
  assert.ok(emptyErrors.occasion);
  assert.ok(emptyErrors.message);

  const validErrors = validateGuestbookForm({
    guestName: 'Devika Nair',
    occasion: 'Snowy Evening Cocoa',
    favoriteItem: 'Hot Chocolate',
    rating: 5,
    message: 'Warmest lights and cinnamon cocoa in town.',
  });
  assert.deepEqual(validErrors, {});

  const longErrors = validateGuestbookForm({
    guestName: 'Devika',
    occasion: 'Visit',
    favoriteItem: 'Hot Chocolate',
    rating: 5,
    message: 'x'.repeat(MAX_GUESTBOOK_MESSAGE_LENGTH + 1),
  });
  assert.ok(longErrors.message);
});

test('createGuestbookEntry and computeAverageRating produce accurate summaries', () => {
  const entry = createGuestbookEntry(
    {
      guestName: '  Liam OConnor ',
      occasion: ' Christmas Eve ',
      favoriteItem: 'Red Velvet Cake',
      rating: 5,
      message: '  Cozy fireside music and generous cake slices. ',
    },
    'Dec 18, 2026'
  );

  assert.equal(entry.guestName, 'Liam OConnor');
  assert.equal(entry.isVisitorAdded, true);

  const summary = computeAverageRating([entry, ...INITIAL_GUESTBOOK_ENTRIES]);
  assert.equal(summary.totalCount, 143 + INITIAL_GUESTBOOK_ENTRIES.length + 1);
  assert.equal(summary.average, '4.9');
});
