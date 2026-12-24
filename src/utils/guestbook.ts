import { MENU_ITEMS } from '../data/menu';

export interface GuestbookEntry {
  id: string;
  guestName: string;
  occasion: string;
  favoriteItem: string;
  dateLabel: string;
  rating: number;
  message: string;
  isVisitorAdded?: boolean;
}

export interface GuestbookFormValues {
  guestName: string;
  occasion: string;
  favoriteItem: string;
  rating: number;
  message: string;
}

export type GuestbookFormErrors = Partial<
  Record<'guestName' | 'occasion' | 'message', string>
>;

export const MAX_GUESTBOOK_MESSAGE_LENGTH = 220;
export const BASELINE_REVIEW_COUNT = 143;
export const BASELINE_RATING_SUM = 143 * 4.9;

export const INITIAL_GUESTBOOK_ENTRIES: readonly GuestbookEntry[] = [
  {
    id: 'gb-hannah',
    guestName: 'Hannah Lindqvist',
    occasion: 'Evening Snow Walk · Old Lantern Quarter',
    favoriteItem: 'Gingerbread Latte',
    dateLabel: 'Dec 14, 2026',
    rating: 5,
    message:
      'Stepping in from the sleet into cinnamon warmth and soft carols felt like opening a storybook. The molasses spice in the gingerbread latte lingered all evening.',
  },
  {
    id: 'gb-marcus-priya',
    guestName: 'Marcus & Priya Bennett',
    occasion: 'Fireside Anniversary Table',
    favoriteItem: 'Hot Chocolate & Red Velvet Cake',
    dateLabel: 'Dec 11, 2026',
    rating: 5,
    message:
      'We shared a corner table beneath the fairy lights with fire-toasted marshmallow cocoa and red velvet sponge. Easily our favorite winter tradition in town.',
  },
  {
    id: 'gb-arthur',
    guestName: 'Arthur Chen',
    occasion: 'Snowed-In Afternoon Reading',
    favoriteItem: 'Christmas Cookies',
    dateLabel: 'Dec 9, 2026',
    rating: 5,
    message:
      'I came in to escape a sudden December flurry and stayed two quiet hours. Those raspberry linzer cookies taste straight out of a grandmother’s bakehouse.',
  },
  {
    id: 'gb-claire',
    guestName: 'Claire Beaumont',
    occasion: 'Holiday Postcard Evening',
    favoriteItem: 'Gingerbread Latte',
    dateLabel: 'Dec 6, 2026',
    rating: 5,
    message:
      'Brought my sister here after tree shopping—unwrapping the little MERRY20 card at our table and mailing a café postcard to our parents back home made her night.',
  },
  {
    id: 'gb-mateo',
    guestName: 'Mateo Alvarez',
    occasion: 'Early Morning Pastry Run',
    favoriteItem: 'Red Velvet Cake',
    dateLabel: 'Dec 3, 2026',
    rating: 5,
    message:
      'Even at 8 AM the parlor glows like Christmas Eve. The mascarpone frosting is light as snow, and the staff always remembers how we take our winter roast.',
  },
];

export const DEFAULT_GUESTBOOK_FORM: GuestbookFormValues = {
  guestName: '',
  occasion: '',
  favoriteItem: MENU_ITEMS[0]?.name ?? 'Gingerbread Latte',
  rating: 5,
  message: '',
};

export function stepCarouselIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

export function getVisibleWindowIndices(
  activeIndex: number,
  total: number,
  visibleCount: number
): number[] {
  if (total <= 0 || visibleCount <= 0) return [];
  const count = Math.min(total, visibleCount);
  const indices: number[] = [];
  for (let offset = 0; offset < count; offset++) {
    indices.push((activeIndex + offset) % total);
  }
  return indices;
}

export function validateGuestbookForm(values: GuestbookFormValues): GuestbookFormErrors {
  const errors: GuestbookFormErrors = {};

  if (values.guestName.trim().length < 2) {
    errors.guestName = 'Please enter your name.';
  }

  if (values.occasion.trim().length < 2) {
    errors.occasion = 'Please share your visit occasion or neighborhood.';
  }

  const trimmedMessage = values.message.trim();
  if (trimmedMessage.length < 10) {
    errors.message = 'Please write at least 10 characters about your visit.';
  } else if (trimmedMessage.length > MAX_GUESTBOOK_MESSAGE_LENGTH) {
    errors.message = `Guestbook note must be ${MAX_GUESTBOOK_MESSAGE_LENGTH} characters or less.`;
  }

  return errors;
}

export function createGuestbookEntry(
  values: GuestbookFormValues,
  dateLabel = 'Dec 18, 2026'
): GuestbookEntry {
  const safeRating = Math.max(1, Math.min(5, Math.round(values.rating)));
  return {
    id: `gb-visitor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    guestName: values.guestName.trim(),
    occasion: values.occasion.trim(),
    favoriteItem: values.favoriteItem.trim() || 'Gingerbread Latte',
    dateLabel,
    rating: safeRating,
    message: values.message.trim(),
    isVisitorAdded: true,
  };
}

export function computeAverageRating(
  entries: readonly GuestbookEntry[],
  baselineCount = BASELINE_REVIEW_COUNT,
  baselineSum = BASELINE_RATING_SUM
): { average: string; totalCount: number } {
  const entrySum = entries.reduce((sum, entry) => sum + entry.rating, 0);
  const totalCount = baselineCount + entries.length;
  const avg = totalCount > 0 ? (baselineSum + entrySum) / totalCount : 5.0;
  return {
    average: avg.toFixed(1),
    totalCount,
  };
}
