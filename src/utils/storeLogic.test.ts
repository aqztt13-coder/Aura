import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  filterAndSortProducts,
  formatIQD,
  validateCheckoutForm,
} from './storeLogic';
import {
  clearLockoutState,
  createAdminSession,
  formatCountdownMMSS,
  getRemainingLockoutMs,
  hashPasscode,
  isAdminSessionValid,
  LOCKOUT_DURATION_MS,
  MAX_FAILED_ATTEMPTS,
  recordFailedLoginAttempt,
  SESSION_INACTIVITY_TIMEOUT_MS,
  validatePasscodeStrength,
  verifyPasscode,
} from './crypto';
import { SEED_PRODUCTS } from '../data/seedProducts';
import { Order } from '../types';

test('formatIQD formats Iraqi Dinar cleanly', () => {
  assert.equal(formatIQD(92000), '92,000 د.ع');
  assert.equal(formatIQD(0), '0 د.ع');
  assert.equal(formatIQD(-100), '0 د.ع');
});

test('filterAndSortProducts normalizes Arabic characters and filters by category, quickFilter, and price', () => {
  assert.equal(SEED_PRODUCTS.length, 12);
  const perfumes = filterAndSortProducts(SEED_PRODUCTS, { category: 'perfumes' });
  assert.equal(perfumes.length, 3);
  assert.ok(perfumes.every((p) => p.category === 'perfumes'));

  // Search with un-hamzated Alef "اشراقه" should match "سيروم الإشراقة اليومية"
  const searchMatch = filterAndSortProducts(SEED_PRODUCTS, { searchQuery: 'اشراقه' });
  assert.ok(searchMatch.some((p) => p.id === 'aura-daily-glow-serum'));

  const sortedAsc = filterAndSortProducts(SEED_PRODUCTS, { sortBy: 'price-asc' });
  for (let i = 1; i < sortedAsc.length; i++) {
    assert.ok(sortedAsc[i].price >= sortedAsc[i - 1].price);
  }

  const bestsellers = filterAndSortProducts(SEED_PRODUCTS, { quickFilter: 'bestsellers' });
  assert.ok(bestsellers.length > 0 && bestsellers.every((p) => p.isBestseller));

  const gifts = filterAndSortProducts(SEED_PRODUCTS, { quickFilter: 'gifts' });
  assert.ok(gifts.length > 0 && gifts.every((p) => p.isGiftSuitable || p.category === 'gifts'));
});

test('calculateCartTotals computes variant delta, WELCOME10 discount, and delivery fee', () => {
  const cart = [
    { productId: 'aura-lavender-dew', variantLabel: '100 مل', quantity: 1 }, // 92,000 + 32,000 = 124,000
    { productId: 'aura-velvet-lip-tint', variantLabel: 'ورد الخزامى', quantity: 2 }, // 28,000 * 2 = 56,000
  ];
  const result = calculateCartTotals(cart, SEED_PRODUCTS, 'welcome10', 5000);
  assert.equal(result.itemCount, 3);
  assert.equal(result.subtotal, 180000);
  assert.equal(result.discount, 18000);
  assert.equal(result.appliedPromoCode, 'WELCOME10');
  assert.equal(result.deliveryFee, 5000);
  assert.equal(result.total, 180000 - 18000 + 5000);
  assert.equal(result.promoError, null);
});

test('calculateCartTotals rejects invalid promo code and enforces minimum for AURA15', () => {
  const smallCart = [{ productId: 'aura-velvet-lip-tint', variantLabel: 'ورد الخزامى', quantity: 1 }];
  const invalidRes = calculateCartTotals(smallCart, SEED_PRODUCTS, 'BADCODE', 5000);
  assert.equal(invalidRes.discount, 0);
  assert.ok(invalidRes.promoError);

  const minRes = calculateCartTotals(smallCart, SEED_PRODUCTS, 'AURA15', 5000);
  assert.equal(minRes.discount, 0);
  assert.ok(minRes.promoError?.includes('100,000'));
});

test('validateCheckoutForm validates required Arabic customer info and Iraqi phone', () => {
  const invalid = validateCheckoutForm({
    customerName: 'س',
    customerPhone: '12345',
    governorate: '',
    address: 'حي',
  });
  assert.ok(invalid.customerName);
  assert.ok(invalid.customerPhone);
  assert.ok(invalid.governorate);
  assert.ok(invalid.address);

  const valid = validateCheckoutForm({
    customerName: 'نور الهدى علي',
    customerPhone: '07701234567',
    governorate: 'بغداد',
    address: 'المنصور، شارع الأميرات، قرب ساحة اللقاء',
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('buildWhatsAppOrderMessage and buildWhatsAppUrl format clean Arabic summary with safe URL encoding', () => {
  const order: Order = {
    id: 'AU-1024',
    createdAt: new Date().toISOString(),
    customerName: 'زينب محمد',
    customerPhone: '07701234567',
    governorate: 'بغداد',
    address: 'الكرادة داخل & شارع 14',
    items: [
      {
        productId: 'aura-lavender-dew',
        productName: 'عطر ندى الخزامى',
        variantLabel: '50 مل',
        quantity: 1,
        unitPrice: 92000,
      },
    ],
    subtotal: 92000,
    discount: 9200,
    promoCode: 'WELCOME10',
    deliveryFee: 5000,
    total: 87800,
    status: 'قيد الانتظار',
  };

  const msg = buildWhatsAppOrderMessage(order, 'أورا');
  assert.ok(msg.includes('طلب جديد رقم: #AU-1024'));
  assert.ok(msg.includes('أورا'));
  assert.ok(msg.includes('الدفع عند الاستلام'));
  assert.ok(msg.includes('87,800 د.ع'));

  const url = buildWhatsAppUrl('+964 770 123 4567', msg);
  assert.ok(url.startsWith('https://wa.me/9647701234567?text='));
  assert.ok(!url.slice('https://wa.me/9647701234567?text='.length).includes('&'));
});

test('PBKDF2 passcode hashing uses unique random salt, enforces strength, and verifies accurately', async () => {
  assert.ok(validatePasscodeStrength('12345'));
  assert.ok(validatePasscodeStrength('123456'));
  assert.ok(validatePasscodeStrength('000000'));
  assert.ok(validatePasscodeStrength('admin123'));
  assert.equal(validatePasscodeStrength('Aura#2026'), null);

  const cred1 = await hashPasscode('Aura#2026');
  const cred2 = await hashPasscode('Aura#2026');
  assert.equal(cred1.version, 2);
  assert.equal(cred1.algorithm, 'PBKDF2-SHA256');
  assert.notEqual(cred1.saltHex, cred2.saltHex);
  assert.notEqual(cred1.hashHex, cred2.hashHex);

  assert.equal(await verifyPasscode('Aura#2026', cred1), true);
  assert.equal(await verifyPasscode('Wrong#9999', cred1), false);
});

test('Brute-force lockout triggers after 5 failed attempts for 15 minutes and formats countdown', () => {
  let state = clearLockoutState();
  const baseNow = 1_700_000_000_000;

  for (let i = 1; i < MAX_FAILED_ATTEMPTS; i++) {
    state = recordFailedLoginAttempt(state, baseNow + i * 1000);
    assert.equal(state.failedAttempts, i);
    assert.equal(getRemainingLockoutMs(state, baseNow + i * 1000), 0);
  }

  state = recordFailedLoginAttempt(state, baseNow + 10_000);
  assert.equal(state.failedAttempts, MAX_FAILED_ATTEMPTS);
  assert.equal(getRemainingLockoutMs(state, baseNow + 10_000), LOCKOUT_DURATION_MS);
  assert.equal(formatCountdownMMSS(LOCKOUT_DURATION_MS), '15:00');
  assert.equal(formatCountdownMMSS(65_000), '01:05');

  assert.equal(getRemainingLockoutMs(state, baseNow + 10_000 + LOCKOUT_DURATION_MS + 1), 0);
});

test('Admin session enforces 15-minute inactivity timeout', () => {
  const start = 1_700_000_000_000;
  const session = createAdminSession(start);
  assert.equal(isAdminSessionValid(session, start + 60_000), true);
  assert.equal(isAdminSessionValid(session, start + SESSION_INACTIVITY_TIMEOUT_MS + 1), false);
});
