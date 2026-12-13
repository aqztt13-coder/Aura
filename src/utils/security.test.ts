import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasValidRasterMagicBytes,
  isSafeRenderableImageSrc,
  safeJsonParse,
  sanitizePlainText,
  sanitizePromoCodeInput,
  validateUserImageUrl,
} from './security';
import {
  validateCouponsSchema,
  validateProductsSchema,
  validateReviewsSchema,
  validateSettingsSchema,
} from './storage';

test('safeJsonParse strips __proto__, constructor, and prototype keys to prevent prototype pollution', () => {
  const maliciousPayload = '{"name":"test","__proto__":{"polluted":true},"constructor":{"prototype":{"admin":true}}}';
  const parsed = safeJsonParse(maliciousPayload) as Record<string, unknown> | null;
  assert.ok(parsed);
  assert.equal(parsed.name, 'test');
  assert.equal(({} as Record<string, unknown>).polluted, undefined);
  assert.equal(({} as Record<string, unknown>).admin, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(parsed, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(parsed, 'constructor'), false);

  // Malformed JSON safely returns null instead of throwing
  assert.equal(safeJsonParse('{not valid json'), null);
});

test('validateUserImageUrl allows only HTTPS raster URLs and safe local paths, blocking XSS and SVG', () => {
  assert.equal(validateUserImageUrl('https://cdn.example.com/perfume.jpg').valid, true);
  assert.equal(validateUserImageUrl('https://cdn.example.com/cream.webp').valid, true);
  assert.equal(validateUserImageUrl('/src/assets/images/perfume_iris.png').valid, true);

  assert.equal(validateUserImageUrl('javascript:alert(1)').valid, false);
  assert.equal(validateUserImageUrl('data:image/svg+xml,<svg onload=alert(1)>').valid, false);
  assert.equal(validateUserImageUrl('http://insecure.example.com/photo.jpg').valid, false);
  assert.equal(validateUserImageUrl('https://cdn.example.com/payload.svg').valid, false);
  assert.equal(validateUserImageUrl('/../etc/passwd').valid, false);
});

test('isSafeRenderableImageSrc blocks SVG payloads containing scripts or inline event handlers', () => {
  assert.equal(
    isSafeRenderableImageSrc('data:image/svg+xml;utf8,<svg><script>alert(1)</script></svg>'),
    false
  );
  assert.equal(
    isSafeRenderableImageSrc('data:image/svg+xml;utf8,<svg onload="alert(1)"></svg>'),
    false
  );
  assert.equal(isSafeRenderableImageSrc('javascript:alert(1)'), false);
  assert.equal(isSafeRenderableImageSrc('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeRenderableImageSrc('/src/assets/images/hero_banner.png'), true);
});

test('hasValidRasterMagicBytes validates genuine JPEG, PNG, and WEBP headers and rejects disguised SVG', () => {
  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
  const webpBytes = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);
  const fakeSvgDisguisedAsPng = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

  assert.equal(hasValidRasterMagicBytes(pngBytes, 'image/png'), true);
  assert.equal(hasValidRasterMagicBytes(jpegBytes, 'image/jpeg'), true);
  assert.equal(hasValidRasterMagicBytes(webpBytes, 'image/webp'), true);
  assert.equal(hasValidRasterMagicBytes(fakeSvgDisguisedAsPng, 'image/png'), false);
  assert.equal(hasValidRasterMagicBytes(pngBytes, 'image/jpeg'), false);
});

test('sanitizePlainText and sanitizePromoCodeInput enforce strict character rules and length limits', () => {
  assert.equal(sanitizePlainText('  عطر\u0000 فاخر   جداً  ', 10).length <= 10, true);
  assert.equal(sanitizePlainText('عطر\u0000فاخر', 50), 'عطرفاخر');
  assert.equal(sanitizePromoCodeInput('welcome10<script>'), 'WELCOME10SCRIPT');
});

test('storage schema validators reject tampered or invalid payloads safely', () => {
  assert.equal(validateProductsSchema({ not: 'an array' }), null);
  assert.equal(validateProductsSchema([{ id: 'p1', name: 'Bad', price: -500 }]), null);

  const tamperedProducts = [
    {
      id: 'p1',
      name: 'عطر ناعم',
      brand: 'أورا',
      category: 'perfumes',
      price: 50000,
      images: ['javascript:alert(1)', 'https://cdn.example.com/valid.jpg'],
      description: 'وصف المنتج',
      auraTip: 'نصيحة لطيفة\u0000',
      variants: [{ label: '50 مل', priceDelta: 0 }],
      inStock: true,
      isBestseller: false,
      stockQuantity: -5,
      expiryDate: 'not-a-date',
    },
  ];
  const validated = validateProductsSchema(tamperedProducts);
  assert.ok(validated && validated.length === 1);
  assert.deepEqual(validated[0].images, ['https://cdn.example.com/valid.jpg']);
  assert.equal(validated[0].auraTip, 'نصيحة لطيفة');
  assert.equal(validated[0].stockQuantity, 0);
  assert.equal(validated[0].expiryDate, undefined);

  // Tampered settings with negative fee or invalid phone still sanitize safely
  const settings = validateSettingsSchema({
    storeName: 'أورا',
    whatsappNumber: 'not-a-phone',
    deliveryFees: { بغداد: -9999, البصرة: 8000 },
  });
  assert.ok(settings);
  assert.equal(settings.deliveryFees['البصرة'], 8000);
  assert.ok(settings.deliveryFees['بغداد'] >= 0);

  // Tampered coupons and reviews schemas
  const validCoupons = validateCouponsSchema([
    { code: 'save10<script>', discountRate: 0.1, minSubtotal: 0, label: 'خصم', isActive: true },
    { code: 'X', discountRate: 0.99, minSubtotal: 0, label: 'كود قصير جداً', isActive: true },
  ]);
  assert.ok(validCoupons && validCoupons.length === 1);
  assert.equal(validCoupons[0].code, 'SAVE10SCRIPT');
  assert.equal(validCoupons[0].discountRate, 0.1);

  const validReviews = validateReviewsSchema([
    { id: 'r1', productId: 'p1', authorName: 'ليلى', rating: 5, comment: 'ممتاز جداً', createdAt: '2026-01-01T00:00:00Z' },
    { id: 'r2', productId: 'p1', authorName: 'خطأ', rating: 99, comment: 'تقييم مبالغ', createdAt: '2026-01-01T00:00:00Z' },
  ]);
  assert.ok(validReviews && validReviews.length === 2);
  assert.equal(validReviews[0].rating, 5);
  assert.equal(validReviews[1].rating, 5); // clamped safely to max 5
});
