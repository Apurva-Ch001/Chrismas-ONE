import type { MenuFilter, MenuItem } from '../data/menu';

export interface TiltState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  isHovered: boolean;
}

export const NEUTRAL_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  isHovered: false,
};

/** Computes bounded 3D card tilt angles and specular glare position from pointer coordinates. */
export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDegrees = 7
): TiltState {
  if (rect.width <= 0 || rect.height <= 0) {
    return NEUTRAL_TILT;
  }

  const ratioX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const ratioY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

  const rotateY = Number(((ratioX - 0.5) * 2 * maxDegrees).toFixed(2));
  const rotateX = Number(((0.5 - ratioY) * 2 * maxDegrees).toFixed(2));

  return {
    rotateX,
    rotateY,
    glareX: Number((ratioX * 100).toFixed(1)),
    glareY: Number((ratioY * 100).toFixed(1)),
    isHovered: true,
  };
}

export function filterMenuItems(items: MenuItem[], filter: MenuFilter): MenuItem[] {
  if (filter === 'All') {
    return items;
  }
  return items.filter((item) => item.category === filter);
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function getDiscountedPrice(amount: number, rate: number): number {
  const clampedRate = Math.max(0, Math.min(0.9, rate));
  return Math.round(amount * (1 - clampedRate) * 100) / 100;
}

export interface VisitFormValues {
  name: string;
  email: string;
  date: string;
  time: string;
  guests: string;
  note: string;
}

export type VisitFormErrors = Partial<Record<'name' | 'email' | 'date' | 'time' | 'guests', string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateVisitForm(values: VisitFormValues): VisitFormErrors {
  const errors: VisitFormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }

  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.date.trim()) {
    errors.date = 'Please choose a preferred date.';
  }

  if (!values.time.trim()) {
    errors.time = 'Please choose a seating time.';
  }

  const guestCount = Number(values.guests);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 12) {
    errors.guests = 'Party size must be between 1 and 12 guests.';
  }

  return errors;
}

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

export function addItemToCart(cart: CartEntry[], item: MenuItem): CartEntry[] {
  const existing = cart.find((entry) => entry.item.id === item.id);
  if (existing) {
    return cart.map((entry) =>
      entry.item.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
    );
  }
  return [...cart, { item, quantity: 1 }];
}

export function updateCartItemQuantity(
  cart: CartEntry[],
  itemId: string,
  delta: number
): CartEntry[] {
  return cart
    .map((entry) =>
      entry.item.id === itemId ? { ...entry, quantity: entry.quantity + delta } : entry
    )
    .filter((entry) => entry.quantity > 0);
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  total: number;
}

export function getCartTotals(
  cart: CartEntry[],
  discountApplied: boolean,
  discountRate: number
): CartTotals {
  const itemCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const rawSubtotal = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const subtotal = Math.round(rawSubtotal * 100) / 100;
  const clampedRate = discountApplied ? Math.max(0, Math.min(0.9, discountRate)) : 0;
  const discountAmount = Math.round(subtotal * clampedRate * 100) / 100;
  const total = Math.round((subtotal - discountAmount) * 100) / 100;

  return { itemCount, subtotal, discountAmount, total };
}

export type OrderServiceType = 'table' | 'pickup';

export interface OrderFormValues {
  customerName: string;
  tableNumber: string;
  serviceType: OrderServiceType;
  notes: string;
}

export type OrderFormErrors = Partial<Record<'customerName' | 'tableNumber', string>>;

export function validateOrderForm(values: OrderFormValues): OrderFormErrors {
  const errors: OrderFormErrors = {};

  if (values.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your name.';
  }

  if (values.serviceType === 'table' && values.tableNumber.trim().length === 0) {
    errors.tableNumber = 'Please enter your table number.';
  }

  return errors;
}

