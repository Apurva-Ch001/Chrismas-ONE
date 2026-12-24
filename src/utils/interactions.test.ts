import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  computeCardTilt,
  filterMenuItems,
  formatPrice,
  getCartTotals,
  getDiscountedPrice,
  updateCartItemQuantity,
  validateOrderForm,
  validateVisitForm,
} from './interactions';
import { MENU_ITEMS } from '../data/menu';

test('computeCardTilt returns centered neutral angles and clamps extremes', () => {
  const rect = { left: 100, top: 200, width: 200, height: 300 };

  const center = computeCardTilt(200, 350, rect, 8);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.glareX, 50);
  assert.equal(center.glareY, 50);
  assert.equal(center.isHovered, true);

  const farTopRight = computeCardTilt(999, -50, rect, 8);
  assert.equal(farTopRight.rotateY, 8);
  assert.equal(farTopRight.rotateX, 8);
});

test('filterMenuItems filters accurately and preserves all items on All', () => {
  assert.equal(filterMenuItems(MENU_ITEMS, 'All').length, 4);
  assert.equal(filterMenuItems(MENU_ITEMS, 'Warm Drinks').length, 2);
  assert.equal(filterMenuItems(MENU_ITEMS, 'Bakery').length, 2);
});

test('discount calculation rounds cleanly to cents', () => {
  assert.equal(formatPrice(getDiscountedPrice(6.5, 0.2)), '$5.20');
  assert.equal(formatPrice(getDiscountedPrice(7.75, 0.2)), '$6.20');
  assert.equal(formatPrice(getDiscountedPrice(5.5, 0.2)), '$4.40');
});

test('validateVisitForm flags empty/invalid inputs and accepts valid submissions', () => {
  const invalid = validateVisitForm({
    name: 'A',
    email: 'not-an-email',
    date: '',
    time: '',
    guests: '20',
    note: '',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.date);
  assert.ok(invalid.time);
  assert.ok(invalid.guests);

  const valid = validateVisitForm({
    name: 'Clara Bennett',
    email: 'clara@example.com',
    date: '2026-12-22',
    time: '5:00 PM',
    guests: '2',
    note: 'Window table if available',
  });
  assert.deepEqual(valid, {});
});

test('cart add, quantity update, and discounted totals compute accurately', () => {
  let cart = addItemToCart([], MENU_ITEMS[0]); // $6.50
  cart = addItemToCart(cart, MENU_ITEMS[0]); // qty 2 -> $13.00
  cart = addItemToCart(cart, MENU_ITEMS[2]); // + $7.75 -> $20.75

  const discounted = getCartTotals(cart, true, 0.2);
  assert.equal(discounted.itemCount, 3);
  assert.equal(discounted.subtotal, 20.75);
  assert.equal(discounted.discountAmount, 4.15);
  assert.equal(discounted.total, 16.6);

  cart = updateCartItemQuantity(cart, MENU_ITEMS[0].id, -2); // removes item 0
  assert.equal(cart.length, 1);
  assert.equal(getCartTotals(cart, false, 0.2).total, 7.75);
});

test('validateOrderForm requires tableNumber only for table service', () => {
  const missingTable = validateOrderForm({
    customerName: 'Ananya',
    tableNumber: '',
    serviceType: 'table',
    notes: '',
  });
  assert.ok(missingTable.tableNumber);

  const pickupOk = validateOrderForm({
    customerName: 'Ananya',
    tableNumber: '',
    serviceType: 'pickup',
    notes: '',
  });
  assert.deepEqual(pickupOk, {});
});

