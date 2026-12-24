import { EXPERIENCE_IMAGE, HERO_IMAGE, PROMO_CODE } from '../data/menu';

export type PostcardThemeId =
  | 'fireside-tree'
  | 'cocoa-hearth'
  | 'gingerbread-morning'
  | 'winter-parlor';

export type PostcardStampId = 'wax-seal' | 'snowflake-post' | 'gingerbread-star';

export interface PostcardTheme {
  id: PostcardThemeId;
  label: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  accentBg: string;
  accentBorder: string;
  ribbonHex: string;
}

export interface PostcardStamp {
  id: PostcardStampId;
  label: string;
  postmarkTitle: string;
}

export interface PostcardState {
  themeId: PostcardThemeId;
  stampId: PostcardStampId;
  headline: string;
  to: string;
  from: string;
  message: string;
  includePromo: boolean;
}

export type PostcardErrors = Partial<Record<'to' | 'from' | 'message', string>>;

export const MAX_POSTCARD_MESSAGE_LENGTH = 160;
export const MAX_POSTCARD_NAME_LENGTH = 40;

export const POSTCARD_THEMES: readonly PostcardTheme[] = [
  {
    id: 'fireside-tree',
    label: 'Fireside Tree',
    subtitle: 'Candlelit Evergreen',
    image: HERO_IMAGE,
    imageAlt: 'Warm candlelit Christmas café interior with a glowing decorated tree',
    accentBg: 'bg-[#0B2018]',
    accentBorder: 'border-[#D9B54A]/45',
    ribbonHex: '#8F1D24',
  },
  {
    id: 'cocoa-hearth',
    label: 'Belgian Cocoa',
    subtitle: 'Toasted Marshmallows',
    image: '/src/assets/images/menu_hot_chocolate_1797582714185.jpg',
    imageAlt: 'Belgian Hot Chocolate topped with toasted marshmallows and cinnamon stick',
    accentBg: 'bg-[#1D1013]',
    accentBorder: 'border-[#C63D45]/45',
    ribbonHex: '#70151B',
  },
  {
    id: 'gingerbread-morning',
    label: 'Gingerbread Latte',
    subtitle: 'Spiced Espresso',
    image: '/src/assets/images/menu_gingerbread_latte_1797582687348.jpg',
    imageAlt: 'Gingerbread Latte in a cream mug with whipped cream and gingerbread star',
    accentBg: 'bg-[#131C17]',
    accentBorder: 'border-[#D9B54A]/45',
    ribbonHex: '#173C2E',
  },
  {
    id: 'winter-parlor',
    label: 'Winter Parlor',
    subtitle: 'Snowy Arch Windows',
    image: EXPERIENCE_IMAGE,
    imageAlt: 'Cozy emerald velvet banquette beside a glowing Christmas hearth',
    accentBg: 'bg-[#0B2018]',
    accentBorder: 'border-[#53A882]/45',
    ribbonHex: '#102B21',
  },
];

export const POSTCARD_HEADLINES: readonly string[] = [
  'Warmest Christmas Wishes',
  'Meet Me Under the Fairy Lights',
  'A Little Christmas, A Lot of Coffee',
  'Sending Winter Cheer & Warm Mugs',
];

export const POSTCARD_STAMPS: readonly PostcardStamp[] = [
  { id: 'wax-seal', label: 'Crimson Wax Seal', postmarkTitle: 'SEALED AT EVERGREEN LANE' },
  { id: 'snowflake-post', label: 'Snowflake Post', postmarkTitle: 'WINTERBROOK EXPRESS · DEC' },
  { id: 'gingerbread-star', label: 'Star Cookie Stamp', postmarkTitle: 'BAKED FRESH · WINTER 2026' },
];

export const DEFAULT_POSTCARD_STATE: PostcardState = {
  themeId: 'fireside-tree',
  stampId: 'wax-seal',
  headline: POSTCARD_HEADLINES[0],
  to: 'Someone Special',
  from: 'A Friend at Merry Christmas Café',
  message:
    'Wishing you slow snowy mornings, crackling hearth warmth, and a spiced latte waiting at 24 Evergreen Lane.',
  includePromo: true,
};

export function getPostcardTheme(themeId: PostcardThemeId): PostcardTheme {
  return POSTCARD_THEMES.find((t) => t.id === themeId) ?? POSTCARD_THEMES[0];
}

export function getPostcardStamp(stampId: PostcardStampId): PostcardStamp {
  return POSTCARD_STAMPS.find((s) => s.id === stampId) ?? POSTCARD_STAMPS[0];
}

export function validatePostcard(state: PostcardState): PostcardErrors {
  const errors: PostcardErrors = {};
  const to = state.to.trim();
  const from = state.from.trim();
  const msg = state.message.trim();

  if (to.length < 1) {
    errors.to = 'Please enter a recipient name.';
  } else if (to.length > MAX_POSTCARD_NAME_LENGTH) {
    errors.to = `Recipient name must be ${MAX_POSTCARD_NAME_LENGTH} characters or less.`;
  }

  if (from.length < 1) {
    errors.from = 'Please enter your name.';
  } else if (from.length > MAX_POSTCARD_NAME_LENGTH) {
    errors.from = `Sender name must be ${MAX_POSTCARD_NAME_LENGTH} characters or less.`;
  }

  if (msg.length < 4) {
    errors.message = 'Please write a short holiday message.';
  } else if (msg.length > MAX_POSTCARD_MESSAGE_LENGTH) {
    errors.message = `Message must be ${MAX_POSTCARD_MESSAGE_LENGTH} characters or less.`;
  }

  return errors;
}

export function formatPostcardText(state: PostcardState, promoCode = PROMO_CODE): string {
  const lines = [
    `Merry Christmas Café — ${state.headline.trim() || POSTCARD_HEADLINES[0]}`,
    '',
    `Dear ${state.to.trim()},`,
    state.message.trim(),
    '',
    `Warmly, ${state.from.trim()}`,
  ];

  if (state.includePromo) {
    lines.push('', `Holiday Café Treat: Enjoy 20% OFF with code ${promoCode} at 24 Evergreen Lane.`);
  }

  return lines.join('\n');
}

export function buildPostcardShareUrl(baseUrl: string, state: PostcardState): string {
  const url = new URL(baseUrl);
  url.searchParams.set('postcard', '1');
  url.searchParams.set('theme', state.themeId);
  url.searchParams.set('stamp', state.stampId);
  url.searchParams.set('headline', state.headline.trim().slice(0, 80));
  url.searchParams.set('to', state.to.trim().slice(0, MAX_POSTCARD_NAME_LENGTH));
  url.searchParams.set('from', state.from.trim().slice(0, MAX_POSTCARD_NAME_LENGTH));
  url.searchParams.set('msg', state.message.trim().slice(0, MAX_POSTCARD_MESSAGE_LENGTH));
  url.searchParams.set('promo', state.includePromo ? '1' : '0');
  url.hash = 'postcard';
  return url.toString();
}

export function parsePostcardFromSearch(search: string): PostcardState | null {
  const params = new URLSearchParams(search);
  if (params.get('postcard') !== '1') {
    return null;
  }

  const themeParam = params.get('theme') as PostcardThemeId | null;
  const stampParam = params.get('stamp') as PostcardStampId | null;
  const validTheme = POSTCARD_THEMES.some((t) => t.id === themeParam)
    ? (themeParam as PostcardThemeId)
    : DEFAULT_POSTCARD_STATE.themeId;
  const validStamp = POSTCARD_STAMPS.some((s) => s.id === stampParam)
    ? (stampParam as PostcardStampId)
    : DEFAULT_POSTCARD_STATE.stampId;

  const headline = (params.get('headline') ?? '').trim().slice(0, 80);
  const to = (params.get('to') ?? '').trim().slice(0, MAX_POSTCARD_NAME_LENGTH);
  const from = (params.get('from') ?? '').trim().slice(0, MAX_POSTCARD_NAME_LENGTH);
  const message = (params.get('msg') ?? '').trim().slice(0, MAX_POSTCARD_MESSAGE_LENGTH);
  const promoParam = params.get('promo');

  return {
    themeId: validTheme,
    stampId: validStamp,
    headline: headline || DEFAULT_POSTCARD_STATE.headline,
    to: to || DEFAULT_POSTCARD_STATE.to,
    from: from || DEFAULT_POSTCARD_STATE.from,
    message: message || DEFAULT_POSTCARD_STATE.message,
    includePromo: promoParam === null ? DEFAULT_POSTCARD_STATE.includePromo : promoParam === '1',
  };
}
