import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateCustomersFromOrders,
  applyOrderStatusTransition,
  buildWhatsAppInquiryUrl,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderTrackUrl,
  buildWhatsAppUrl,
  calculateCartTotals,
  deductStockForOrder,
  filterAndSortProducts,
  filterOrdersByDateRange,
  findVerifiedGuestOrder,
  formatIQD,
  generateUniqueOrderId,
  getDiscountPercent,
  getExpiryStatus,
  getProductRatingStats,
  getVisibleReviews,
  normalizeIraqiPhone,
  validateCartStockAvailability,
  validateCheckoutForm,
  verifyReviewPurchase,
} from './storeLogic';
import {
  buildCustomersCsv,
  buildOrdersCsv,
  buildProductsCsv,
  buildSalesReportCsv,
  formatCsvCell,
} from './csvExport';
import {
  createBackupPayload,
  validateAndPreviewBackup,
} from '../data/storeRepository';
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
import {
  DEFAULT_BRANDS,
  DEFAULT_CATEGORIES,
  DEFAULT_COUPONS,
  DEFAULT_SITE_CONTENT,
  DEFAULT_STORE_SETTINGS,
  STORE_NOTIFICATIONS,
  SEED_PRODUCTS,
} from '../data/seedProducts';
import { Order, Product, ProductReview, PromoCoupon } from '../types';

test('formatIQD formats Iraqi Dinar cleanly', () => {
  assert.equal(formatIQD(92000), '92,000 د.ع');
  assert.equal(formatIQD(0), '0 د.ع');
  assert.equal(formatIQD(-100), '0 د.ع');
});

test('filterAndSortProducts normalizes Arabic characters and filters by category, haircare, skinType, concern, price, and quickFilter', () => {
  assert.equal(SEED_PRODUCTS.length, 15);
  const perfumes = filterAndSortProducts(SEED_PRODUCTS, { category: 'perfumes' });
  assert.equal(perfumes.length, 3);
  assert.ok(perfumes.every((p) => p.category === 'perfumes'));

  const haircare = filterAndSortProducts(SEED_PRODUCTS, { category: 'haircare' });
  assert.equal(haircare.length, 3);
  assert.ok(haircare.every((p) => p.category === 'haircare'));

  // Search with un-hamzated Alef "اشراقه" should match "سيروم الإشراقة اليومية"
  const searchMatch = filterAndSortProducts(SEED_PRODUCTS, { searchQuery: 'اشراقه' });
  assert.ok(searchMatch.some((p) => p.id === 'aura-daily-glow-serum'));

  // Search by SKU should also match
  const skuMatch = filterAndSortProducts(SEED_PRODUCTS, { searchQuery: 'AU-SK-001' });
  assert.ok(skuMatch.some((p) => p.id === 'aura-daily-glow-serum'));

  // Faceted skin/hair type and concern filtering
  const damagedHair = filterAndSortProducts(SEED_PRODUCTS, {
    skinType: 'شعر جاف وتالف',
    concern: 'تنعيم ولمعان',
  });
  assert.ok(damagedHair.length >= 1);
  assert.ok(damagedHair.every((p) => p.skinTypes?.includes('شعر جاف وتالف')));

  // Price range filtering
  const budgetItems = filterAndSortProducts(SEED_PRODUCTS, { maxPrice: 35000 });
  assert.ok(budgetItems.length > 0 && budgetItems.every((p) => p.price <= 35000));

  const sortedAsc = filterAndSortProducts(SEED_PRODUCTS, { sortBy: 'price-asc' });
  for (let i = 1; i < sortedAsc.length; i++) {
    assert.ok(sortedAsc[i].price >= sortedAsc[i - 1].price);
  }

  const bestsellers = filterAndSortProducts(SEED_PRODUCTS, { quickFilter: 'bestsellers' });
  assert.ok(bestsellers.length > 0 && bestsellers.every((p) => p.isBestseller));

  const offers = filterAndSortProducts(SEED_PRODUCTS, { quickFilter: 'offers' });
  assert.ok(offers.length > 0 && offers.every((p) => Boolean(p.oldPrice && p.oldPrice > p.price)));

  const gifts = filterAndSortProducts(SEED_PRODUCTS, { quickFilter: 'gifts' });
  assert.ok(gifts.length > 0 && gifts.every((p) => p.isGiftSuitable || p.category === 'gifts'));
});

test('getDiscountPercent, getProductRatingStats, getExpiryStatus, and aggregateCustomersFromOrders work accurately', () => {
  assert.equal(getDiscountPercent(75000, 100000), 25);
  assert.equal(getDiscountPercent(75000, undefined), null);

  // Zero fake ratings when no reviews exist
  assert.deepEqual(getProductRatingStats('aura-lavender-dew', []), { average: 0, count: 0 });
  const realReviews: ProductReview[] = [
    {
      id: 'rev-1',
      productId: 'aura-lavender-dew',
      authorName: 'سارة',
      rating: 5,
      comment: 'ثبات رائع وهادئ',
      createdAt: '2026-01-10T10:00:00.000Z',
    },
    {
      id: 'rev-2',
      productId: 'aura-lavender-dew',
      authorName: 'مريم',
      rating: 4,
      comment: 'ناعم جداً للاستخدام اليومي',
      createdAt: '2026-01-11T10:00:00.000Z',
    },
  ];
  assert.deepEqual(getProductRatingStats('aura-lavender-dew', realReviews), { average: 4.5, count: 2 });

  const nowMs = Date.parse('2026-06-01T00:00:00Z');
  assert.equal(getExpiryStatus('2026-05-01', nowMs).status, 'expired');
  assert.equal(getExpiryStatus('2026-07-15', nowMs).status, 'expiring-soon');
  assert.equal(getExpiryStatus('2028-01-01', nowMs).status, 'valid');
  assert.equal(getExpiryStatus(undefined, nowMs).status, 'none');

  const orders: Order[] = [
    {
      id: 'AU-1001',
      createdAt: '2026-05-01T12:00:00Z',
      customerName: 'نور علي',
      customerPhone: '07701234567',
      governorate: 'بغداد',
      address: 'المنصور',
      items: [],
      subtotal: 50000,
      discount: 0,
      deliveryFee: 5000,
      total: 55000,
      status: 'تم التوصيل',
    },
    {
      id: 'AU-1002',
      createdAt: '2026-05-15T12:00:00Z',
      customerName: 'نور علي',
      customerPhone: '0770 123 4567',
      governorate: 'بغداد',
      address: 'المنصور',
      items: [],
      subtotal: 40000,
      discount: 0,
      deliveryFee: 5000,
      total: 45000,
      status: 'قيد الانتظار',
    },
  ];
  const customers = aggregateCustomersFromOrders(orders);
  assert.equal(customers.length, 1);
  assert.equal(customers[0].ordersCount, 2);
  assert.equal(customers[0].totalSpent, 100000);

  const inquiryUrl = buildWhatsAppInquiryUrl('+9647701234567', 'أورا', 'عطر ندى الخزامى');
  assert.ok(inquiryUrl.startsWith('https://wa.me/9647701234567?text='));
  const trackUrl = buildWhatsAppOrderTrackUrl('+9647701234567', 'AU-1001', 'أورا');
  assert.ok(trackUrl.startsWith('https://wa.me/9647701234567?text='));
});

test('calculateCartTotals computes variant delta, WELCOME10 discount, and delivery fee', () => {
  const cart = [
    { productId: 'aura-lavender-dew', variantLabel: '100 مل', quantity: 1 }, // 92,000 + 32,000 = 124,000
    { productId: 'aura-velvet-lip-tint', variantLabel: 'ورد الخزامى', quantity: 2 }, // 28,000 * 2 = 56,000
  ];
  const result = calculateCartTotals(cart, SEED_PRODUCTS, 'welcome10', 5000, DEFAULT_COUPONS);
  assert.equal(result.itemCount, 3);
  assert.equal(result.subtotal, 180000);
  assert.equal(result.discount, 18000);
  assert.equal(result.appliedPromoCode, 'WELCOME10');
  assert.equal(result.deliveryFee, 5000);
  assert.equal(result.total, 180000 - 18000 + 5000);
  assert.equal(result.promoError, null);
});

test('calculateCartTotals rejects invalid, inactive, or expired promo codes and enforces minimum for AURA15', () => {
  const smallCart = [{ productId: 'aura-velvet-lip-tint', variantLabel: 'ورد الخزامى', quantity: 1 }];
  const invalidRes = calculateCartTotals(smallCart, SEED_PRODUCTS, 'BADCODE', 5000, DEFAULT_COUPONS);
  assert.equal(invalidRes.discount, 0);
  assert.ok(invalidRes.promoError);

  const minRes = calculateCartTotals(smallCart, SEED_PRODUCTS, 'AURA15', 5000, DEFAULT_COUPONS);
  assert.equal(minRes.discount, 0);
  assert.ok(minRes.promoError?.includes('100,000'));

  const expiredCoupons: PromoCoupon[] = [
    {
      code: 'OLD20',
      discountRate: 0.2,
      minSubtotal: 0,
      label: 'عرض منتهي',
      isActive: true,
      expiresAt: '2020-01-01',
    },
  ];
  const expiredRes = calculateCartTotals(smallCart, SEED_PRODUCTS, 'OLD20', 5000, expiredCoupons);
  assert.equal(expiredRes.discount, 0);
  assert.ok(expiredRes.promoError);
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

test('Guest order tracking verifies BOTH order reference ID and normalized Iraqi phone number', () => {
  assert.equal(normalizeIraqiPhone('0770 123 4567'), '7701234567');
  assert.equal(normalizeIraqiPhone('+964 770-123-4567'), '7701234567');
  assert.equal(normalizeIraqiPhone('٠٧٧٠١٢٣٤٥٦٧'), '7701234567');

  const sampleOrders: Order[] = [
    {
      id: 'AU-4821',
      createdAt: '2026-06-01T10:00:00.000Z',
      customerName: 'سارة علي',
      customerPhone: '0770 123 4567',
      governorate: 'بغداد',
      address: 'المنصور — شارع الأميرات',
      items: [],
      subtotal: 92000,
      discount: 0,
      deliveryFee: 5000,
      total: 97000,
      status: 'تم التجهيز',
    },
    {
      id: 'AU-9910',
      createdAt: '2026-06-02T10:00:00.000Z',
      customerName: 'مريم حسن',
      customerPhone: '07819876543',
      governorate: 'البصرة',
      address: 'العشار — شارع الكويت',
      items: [],
      subtotal: 58000,
      discount: 0,
      deliveryFee: 7000,
      total: 65000,
      status: 'قيد الانتظار',
    },
  ];

  // Exact match with different formatting (#prefix, lowercase, +964 phone) succeeds
  const matched = findVerifiedGuestOrder(sampleOrders, '#au-4821', '+9647701234567');
  assert.ok(matched);
  assert.equal(matched.id, 'AU-4821');

  // Right Order ID + wrong phone MUST be rejected (prevents unauthorized viewing)
  assert.equal(findVerifiedGuestOrder(sampleOrders, 'AU-4821', '07819876543'), null);

  // Right phone + wrong Order ID MUST be rejected
  assert.equal(findVerifiedGuestOrder(sampleOrders, 'AU-9910', '07701234567'), null);

  // Empty phone or empty Order ID MUST be rejected (no order enumeration)
  assert.equal(findVerifiedGuestOrder(sampleOrders, 'AU-4821', ''), null);
  assert.equal(findVerifiedGuestOrder(sampleOrders, '', '07701234567'), null);
});

test('generateUniqueOrderId produces unique non-repeating IDs across 100 consecutive orders', () => {
  const existing: Order[] = [];
  const generated = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const id = generateUniqueOrderId(existing);
    assert.ok(id.startsWith('AUR-'));
    assert.equal(generated.has(id), false);
    generated.add(id);
    existing.push({
      id,
      createdAt: new Date().toISOString(),
      customerName: 'سارة',
      customerPhone: '07701234567',
      governorate: 'بغداد',
      address: 'المنصور',
      items: [],
      subtotal: 10000,
      discount: 0,
      deliveryFee: 5000,
      total: 15000,
      status: 'قيد الانتظار',
    });
  }
  assert.equal(generated.size, 100);
});

test('validateCartStockAvailability, deductStockForOrder, and idempotent applyOrderStatusTransition keep inventory accurate', () => {
  const testProducts: Product[] = [
    {
      ...SEED_PRODUCTS[0],
      id: 'prod-stock-1',
      name: 'عطر اختبار',
      stockQuantity: 3,
      inStock: true,
    },
    {
      ...SEED_PRODUCTS[1],
      id: 'prod-out',
      name: 'منتج نافذ',
      stockQuantity: 0,
      inStock: false,
    },
  ];

  // Aggregated across two variants of same product exceeding stock (2 + 2 > 3) must fail
  const overStockCheck = validateCartStockAvailability(
    [
      { productId: 'prod-stock-1', variantLabel: '50 مل', quantity: 2 },
      { productId: 'prod-stock-1', variantLabel: '100 مل', quantity: 2 },
    ],
    testProducts
  );
  assert.equal(overStockCheck.valid, false);
  assert.ok(overStockCheck.errors.length >= 1);

  // Out of stock item must fail
  const oosCheck = validateCartStockAvailability(
    [{ productId: 'prod-out', variantLabel: 'القياس القياسي', quantity: 1 }],
    testProducts
  );
  assert.equal(oosCheck.valid, false);

  // Valid cart passes
  const validCheck = validateCartStockAvailability(
    [{ productId: 'prod-stock-1', variantLabel: '50 مل', quantity: 2 }],
    testProducts
  );
  assert.equal(validCheck.valid, true);

  const order: Order = {
    id: 'AUR-261214-TEST01',
    createdAt: '2026-12-14T10:00:00.000Z',
    customerName: 'ليلى حسن',
    customerPhone: '07701112233',
    governorate: 'بغداد',
    address: 'المنصور — شارع 14',
    items: [
      {
        productId: 'prod-stock-1',
        productName: 'عطر اختبار',
        variantLabel: '50 مل',
        quantity: 2,
        unitPrice: 50000,
      },
    ],
    subtotal: 100000,
    discount: 0,
    deliveryFee: 5000,
    total: 105000,
    status: 'قيد الانتظار',
  };

  // Deduct stock on order creation (3 - 2 = 1)
  const { updatedProducts: afterOrderProducts, orderWithFlags } = deductStockForOrder(
    testProducts,
    order
  );
  assert.equal(afterOrderProducts[0].stockQuantity, 1);
  assert.equal(afterOrderProducts[0].inStock, true);
  assert.equal(orderWithFlags.stockDeducted, true);
  assert.equal(orderWithFlags.stockRestored, false);

  // Cancel order restores stock ONCE (1 + 2 = 3)
  const cancel1 = applyOrderStatusTransition(
    [orderWithFlags],
    afterOrderProducts,
    orderWithFlags.id,
    'ملغي'
  );
  assert.equal(cancel1.stockAction, 'restored');
  assert.equal(cancel1.updatedProducts[0].stockQuantity, 3);
  assert.equal(cancel1.updatedOrders[0].stockRestored, true);

  // Repeatedly setting 'ملغي' MUST NOT double-restore stock
  const cancel2 = applyOrderStatusTransition(
    cancel1.updatedOrders,
    cancel1.updatedProducts,
    orderWithFlags.id,
    'ملغي'
  );
  assert.equal(cancel2.stockAction, 'none');
  assert.equal(cancel2.updatedProducts[0].stockQuantity, 3);

  // Reopening cancelled order safely re-deducts stock (3 - 2 = 1)
  const reopen = applyOrderStatusTransition(
    cancel2.updatedOrders,
    cancel2.updatedProducts,
    orderWithFlags.id,
    'تم التجهيز'
  );
  assert.equal(reopen.stockAction, 'rededucted');
  assert.equal(reopen.updatedProducts[0].stockQuantity, 1);
  assert.equal(reopen.updatedOrders[0].stockRestored, false);
});

test('verifyReviewPurchase strictly validates non-cancelled order + product + phone and hidden reviews are excluded', () => {
  const orders: Order[] = [
    {
      id: 'AUR-261214-ABC123',
      createdAt: '2026-12-10T10:00:00.000Z',
      customerName: 'سارة علي',
      customerPhone: '07701234567',
      governorate: 'بغداد',
      address: 'الكرادة',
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
      discount: 0,
      deliveryFee: 5000,
      total: 97000,
      status: 'تم التوصيل',
    },
    {
      id: 'AUR-261214-CANCEL',
      createdAt: '2026-12-11T10:00:00.000Z',
      customerName: 'مريم',
      customerPhone: '07709998877',
      governorate: 'بغداد',
      address: 'المنصور',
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
      discount: 0,
      deliveryFee: 5000,
      total: 97000,
      status: 'ملغي',
    },
  ];

  // Genuine non-cancelled order match
  const valid = verifyReviewPurchase(orders, 'aura-lavender-dew', 'AUR-261214-ABC123', '+9647701234567');
  assert.equal(valid.verified, true);
  assert.equal(valid.matchedOrderId, 'AUR-261214-ABC123');

  // Cancelled order cannot verify a purchase
  assert.equal(
    verifyReviewPurchase(orders, 'aura-lavender-dew', 'AUR-261214-CANCEL', '07709998877').verified,
    false
  );
  // Different product not in that order cannot verify
  assert.equal(
    verifyReviewPurchase(orders, 'aura-velvet-lip-tint', 'AUR-261214-ABC123', '07701234567').verified,
    false
  );
  // Wrong phone cannot verify
  assert.equal(
    verifyReviewPurchase(orders, 'aura-lavender-dew', 'AUR-261214-ABC123', '07801112222').verified,
    false
  );

  // Hidden reviews must be excluded from visible reviews and rating stats
  const moderatedReviews: ProductReview[] = [
    {
      id: 'r1',
      productId: 'aura-lavender-dew',
      authorName: 'سارة',
      rating: 5,
      comment: 'ممتاز',
      createdAt: '2026-12-12T10:00:00.000Z',
      status: 'approved',
      isVerifiedPurchase: true,
      verifiedOrderId: 'AUR-261214-ABC123',
    },
    {
      id: 'r2',
      productId: 'aura-lavender-dew',
      authorName: 'مخفي',
      rating: 1,
      comment: 'تقييم مخفي',
      createdAt: '2026-12-12T11:00:00.000Z',
      status: 'hidden',
    },
  ];
  assert.equal(getVisibleReviews(moderatedReviews).length, 1);
  assert.deepEqual(getProductRatingStats('aura-lavender-dew', moderatedReviews), {
    average: 5,
    count: 1,
  });
});

test('Backup export and validation preserve uploaded images and reject corrupted/incomplete backups', () => {
  const uploadedDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const productsWithUpload = SEED_PRODUCTS.map((p, idx) =>
    idx === 0 ? { ...p, images: [uploadedDataUrl, ...p.images] } : p
  );

  const payload = createBackupPayload({
    products: productsWithUpload,
    categories: DEFAULT_CATEGORIES,
    brands: DEFAULT_BRANDS,
    orders: [],
    settings: DEFAULT_STORE_SETTINGS,
    siteContent: DEFAULT_SITE_CONTENT,
    coupons: DEFAULT_COUPONS,
    offers: STORE_NOTIFICATIONS,
    reviews: [],
  });

  const json = JSON.stringify(payload);
  const validation = validateAndPreviewBackup(json);
  assert.equal(validation.valid, true);
  assert.ok(validation.preview);
  assert.equal(validation.preview.formatVersion, 1);
  assert.equal(validation.preview.productsCount, SEED_PRODUCTS.length);
  assert.ok(validation.preview.embeddedImagesCount >= 1);
  assert.equal(validation.payload?.data.products[0].images[0], uploadedDataUrl);

  // Reject malformed JSON, wrong app, and incomplete backup
  assert.equal(validateAndPreviewBackup('{bad json').valid, false);
  assert.equal(validateAndPreviewBackup(JSON.stringify({ app: 'OTHER', formatVersion: 1 })).valid, false);
  assert.equal(
    validateAndPreviewBackup(
      JSON.stringify({ app: 'AURA', formatVersion: 1, exportedAt: new Date().toISOString(), data: { products: [] } })
    ).valid,
    false
  );
});

test('CSV export adds UTF-8 BOM, neutralizes formula injection, and filters date ranges accurately', () => {
  // Neutralize Excel formula injection (=, +, -, @)
  assert.equal(formatCsvCell('=SUM(A1:A5)'), `"'=SUM(A1:A5)"`);
  assert.equal(formatCsvCell('+cmd'), `"'+cmd"`);
  assert.equal(formatCsvCell('@alert'), `"'@alert"`);
  assert.equal(formatCsvCell('عطر "أورا"'), `"عطر ""أورا"""`);

  const sampleOrders: Order[] = [
    {
      id: 'AUR-261214-CSV001',
      createdAt: '2026-12-13T10:00:00.000Z',
      customerName: '=HYPERLINK("bad")',
      customerPhone: '07701234567',
      governorate: 'بغداد',
      address: 'المنصور',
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
      discount: 0,
      deliveryFee: 5000,
      total: 97000,
      status: 'تم التوصيل',
    },
    {
      id: 'AUR-260101-OLD001',
      createdAt: '2026-01-01T10:00:00.000Z',
      customerName: 'نور',
      customerPhone: '07801112233',
      governorate: 'البصرة',
      address: 'العشار',
      items: [],
      subtotal: 50000,
      discount: 0,
      deliveryFee: 7000,
      total: 57000,
      status: 'تم التوصيل',
    },
  ];

  const nowMs = Date.parse('2026-12-14T12:00:00.000Z');
  assert.equal(filterOrdersByDateRange(sampleOrders, '7d', undefined, undefined, nowMs).length, 1);
  assert.equal(filterOrdersByDateRange(sampleOrders, 'all', undefined, undefined, nowMs).length, 2);

  const ordersCsv = buildOrdersCsv(sampleOrders);
  assert.ok(ordersCsv.startsWith('\uFEFF'));
  assert.ok(ordersCsv.includes(`"'=HYPERLINK(""bad"")"`));

  const productsCsv = buildProductsCsv(SEED_PRODUCTS, DEFAULT_CATEGORIES);
  assert.ok(productsCsv.startsWith('\uFEFF'));
  assert.ok(productsCsv.includes(DEFAULT_CATEGORIES[0].name));

  const customersCsv = buildCustomersCsv(aggregateCustomersFromOrders(sampleOrders));
  assert.ok(customersCsv.startsWith('\uFEFF'));

  const reportCsv = buildSalesReportCsv(sampleOrders, 'كل الفترات');
  assert.ok(reportCsv.startsWith('\uFEFF'));
  assert.ok(reportCsv.includes('كل الفترات'));
});
