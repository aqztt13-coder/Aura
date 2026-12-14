import { DEFAULT_COUPONS } from '../data/seedProducts';
import {
  BeautyConcern,
  CartItem,
  CategoryId,
  CustomerSummary,
  Order,
  OrderItemSummary,
  Product,
  ProductCategory,
  ProductReview,
  PromoCoupon,
  QuickFilterId,
  SkinHairType,
  SortOption,
} from '../types';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  all: 'الكل',
  perfumes: 'عطور ناعمة',
  skincare: 'عناية بالبشرة',
  haircare: 'عناية بالشعر',
  makeup: 'مكياج يومي',
  gifts: 'مجموعات الدلال والهدايا',
};

export const PRODUCT_CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'perfumes', label: 'عطور ناعمة' },
  { id: 'skincare', label: 'عناية بالبشرة' },
  { id: 'haircare', label: 'عناية بالشعر' },
  { id: 'makeup', label: 'مكياج يومي' },
  { id: 'gifts', label: 'مجموعات الدلال والهدايا' },
];

export const QUICK_FILTERS: { id: QuickFilterId; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'bestsellers', label: 'الأكثر طلباً' },
  { id: 'newest', label: 'وصل حديثاً' },
  { id: 'offers', label: 'عروض وتخفيضات' },
  { id: 'gifts', label: 'مناسب للهدايا' },
];

export const SKIN_HAIR_TYPES: SkinHairType[] = [
  'جميع أنواع البشرة',
  'بشرة جافة',
  'بشرة دهنية',
  'بشرة مختلطة',
  'بشرة حساسة',
  'جميع أنواع الشعر',
  'شعر جاف وتالف',
  'شعر دهني وخفيف',
];

export const BEAUTY_CONCERNS: BeautyConcern[] = [
  'ترطيب عميق',
  'إشراقة وتوحيد اللون',
  'تهدئة البشرة',
  'ثبات يومي',
  'تقوية وتكثيف',
  'تنعيم ولمعان',
  'إطلالة طبيعية',
];

export const PRICE_RANGE_PRESETS: {
  id: string;
  label: string;
  min?: number;
  max?: number;
}[] = [
  { id: 'all', label: 'كل الأسعار' },
  { id: 'under-40', label: 'أقل من 40,000 د.ع', max: 40000 },
  { id: '40-90', label: '40,000 – 90,000 د.ع', min: 40000, max: 90000 },
  { id: 'over-90', label: 'أكثر من 90,000 د.ع', min: 90000 },
];

export const PROMO_CODES: Record<
  string,
  { discountRate: number; minSubtotal?: number; label: string }
> = {
  WELCOME10: {
    discountRate: 0.1,
    label: 'خصم ترحيبي 10%',
  },
  AURA15: {
    discountRate: 0.15,
    minSubtotal: 100000,
    label: 'خصم 15% للطلبات فوق 100,000 د.ع',
  },
};

export function formatIQD(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `${safe.toLocaleString('en-US')} د.ع`;
}

export function getDiscountPercent(price: number, oldPrice?: number): number | null {
  if (!oldPrice || oldPrice <= price || oldPrice <= 0) return null;
  const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
  return pct > 0 ? pct : null;
}

export function normalizeArabic(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

export function getVariantUnitPrice(product: Product, variantLabel: string): number {
  const variant = product.variants.find((v) => v.label === variantLabel);
  const delta = variant?.priceDelta ?? 0;
  return Math.max(0, product.price + delta);
}

export function getProductRatingStats(
  productId: string,
  reviews: ProductReview[]
): { average: number; count: number } {
  const matching = reviews.filter((r) => r.productId === productId);
  if (matching.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = matching.reduce((acc, r) => acc + r.rating, 0);
  return {
    average: Number((sum / matching.length).toFixed(1)),
    count: matching.length,
  };
}

export type ExpiryStatus = 'expired' | 'expiring-soon' | 'valid' | 'none';

export function getExpiryStatus(
  expiryDate?: string,
  nowMs: number = Date.now()
): { status: ExpiryStatus; daysRemaining: number | null } {
  if (!expiryDate || !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) {
    return { status: 'none', daysRemaining: null };
  }
  const parsed = Date.parse(`${expiryDate}T23:59:59Z`);
  if (!Number.isFinite(parsed)) {
    return { status: 'none', daysRemaining: null };
  }
  const diffDays = Math.ceil((parsed - nowMs) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: 'expired', daysRemaining: diffDays };
  if (diffDays <= 90) return { status: 'expiring-soon', daysRemaining: diffDays };
  return { status: 'valid', daysRemaining: diffDays };
}

export interface ProductFilterOptions {
  category?: CategoryId;
  quickFilter?: QuickFilterId;
  searchQuery?: string;
  brand?: string;
  skinType?: SkinHairType | 'all';
  concern?: BeautyConcern | 'all';
  minPrice?: number;
  maxPrice?: number;
  onlyBestsellers?: boolean;
  onlyInStock?: boolean;
  onlyOffers?: boolean;
  sortBy?: SortOption;
  reviews?: ProductReview[];
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const {
    category = 'all',
    quickFilter = 'all',
    searchQuery = '',
    brand = 'all',
    skinType = 'all',
    concern = 'all',
    minPrice,
    maxPrice,
    onlyBestsellers = false,
    onlyInStock = false,
    onlyOffers = false,
    sortBy = 'featured',
    reviews = [],
  } = options;

  const normalizedQuery = normalizeArabic(searchQuery);

  const filtered = products.filter((product) => {
    if (category !== 'all' && product.category !== category) {
      return false;
    }
    if (brand !== 'all' && product.brand !== brand) {
      return false;
    }
    if (skinType !== 'all' && !(product.skinTypes ?? []).includes(skinType)) {
      return false;
    }
    if (concern !== 'all' && !(product.concerns ?? []).includes(concern)) {
      return false;
    }
    if (typeof minPrice === 'number' && Number.isFinite(minPrice) && product.price < minPrice) {
      return false;
    }
    if (typeof maxPrice === 'number' && Number.isFinite(maxPrice) && product.price > maxPrice) {
      return false;
    }
    if (onlyBestsellers && !product.isBestseller) {
      return false;
    }
    if (onlyInStock && (!product.inStock || product.stockQuantity <= 0)) {
      return false;
    }
    if (onlyOffers && !(product.oldPrice && product.oldPrice > product.price)) {
      return false;
    }
    if (quickFilter === 'bestsellers' && !product.isBestseller) {
      return false;
    }
    if (quickFilter === 'newest' && !product.isNew) {
      return false;
    }
    if (quickFilter === 'offers' && !(product.oldPrice && product.oldPrice > product.price)) {
      return false;
    }
    if (quickFilter === 'gifts' && !(product.isGiftSuitable || product.category === 'gifts')) {
      return false;
    }
    if (normalizedQuery) {
      const notesStr = product.fragranceNotes
        ? `${product.fragranceNotes.top} ${product.fragranceNotes.heart} ${product.fragranceNotes.base}`
        : '';
      const ingredientsStr = product.keyIngredients
        ? `${product.keyIngredients.first} ${product.keyIngredients.second} ${product.keyIngredients.third}`
        : '';
      const searchable = normalizeArabic(
        `${product.name} ${product.brand} ${product.sku ?? ''} ${product.description} ${CATEGORY_LABELS[product.category]} ${notesStr} ${ingredientsStr} ${(product.skinTypes ?? []).join(' ')} ${(product.concerns ?? []).join(' ')}`
      );
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  if (sortBy === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'newest') {
    sorted.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
  } else if (sortBy === 'rating') {
    sorted.sort((a, b) => {
      const ra = getProductRatingStats(a.id, reviews);
      const rb = getProductRatingStats(b.id, reviews);
      if (rb.average !== ra.average) return rb.average - ra.average;
      return rb.count - ra.count;
    });
  } else if (sortBy === 'bestsellers') {
    sorted.sort((a, b) => Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)));
  } else {
    sorted.sort((a, b) => Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)));
  }

  return sorted;
}

export interface CartCalculationResult {
  resolvedItems: (OrderItemSummary & { image: string; inStock: boolean })[];
  itemCount: number;
  subtotal: number;
  discount: number;
  appliedPromoCode: string | null;
  appliedPromoLabel: string | null;
  promoError: string | null;
  deliveryFee: number;
  total: number;
}

export function calculateCartTotals(
  cartItems: CartItem[],
  products: Product[],
  promoCodeInput: string,
  deliveryFee: number,
  coupons: PromoCoupon[] = DEFAULT_COUPONS,
  nowMs: number = Date.now()
): CartCalculationResult {
  const resolvedItems: (OrderItemSummary & { image: string; inStock: boolean })[] = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const cartItem of cartItems) {
    const product = products.find((p) => p.id === cartItem.productId);
    if (!product || cartItem.quantity <= 0) continue;
    const unitPrice = getVariantUnitPrice(product, cartItem.variantLabel);
    subtotal += unitPrice * cartItem.quantity;
    itemCount += cartItem.quantity;
    resolvedItems.push({
      productId: product.id,
      productName: product.name,
      variantLabel: cartItem.variantLabel,
      quantity: cartItem.quantity,
      unitPrice,
      image: product.images[0] ?? '',
      inStock: product.inStock && product.stockQuantity > 0,
    });
  }

  const normalizedPromo = promoCodeInput
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .trim()
    .toUpperCase()
    .slice(0, 24);
  let discount = 0;
  let appliedPromoCode: string | null = null;
  let appliedPromoLabel: string | null = null;
  let promoError: string | null = null;

  if (normalizedPromo) {
    const coupon = coupons.find((c) => c.code.toUpperCase() === normalizedPromo);
    if (!coupon || !coupon.isActive) {
      promoError = 'هذا الرمز غير مفعّل حالياً، جرّبي WELCOME10 لخصم 10% بكل محبة.';
    } else if (coupon.expiresAt && getExpiryStatus(coupon.expiresAt, nowMs).status === 'expired') {
      promoError = 'عذراً، انتهت صلاحية رمز الخصم هذا.';
    } else if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
      promoError = `هذا الرمز يعمل للطلبات بقيمة ${formatIQD(coupon.minSubtotal)} أو أكثر.`;
    } else if (subtotal > 0) {
      discount = Math.round(subtotal * coupon.discountRate);
      appliedPromoCode = coupon.code.toUpperCase();
      appliedPromoLabel = coupon.label;
    }
  }

  const effectiveDelivery = resolvedItems.length > 0 ? Math.max(0, deliveryFee) : 0;
  const total = Math.max(0, subtotal - discount + effectiveDelivery);

  return {
    resolvedItems,
    itemCount,
    subtotal,
    discount,
    appliedPromoCode,
    appliedPromoLabel,
    promoError,
    deliveryFee: effectiveDelivery,
    total,
  };
}

export function aggregateCustomersFromOrders(orders: Order[]): CustomerSummary[] {
  const byPhone = new Map<string, CustomerSummary>();
  for (const order of orders) {
    const key = order.customerPhone.replace(/[\s\-()]/g, '');
    if (!key) continue;
    const existing = byPhone.get(key);
    const orderTotal = order.status === 'ملغي' ? 0 : order.total;
    if (!existing) {
      byPhone.set(key, {
        phone: order.customerPhone,
        name: order.customerName,
        governorate: order.governorate,
        ordersCount: 1,
        totalSpent: orderTotal,
        lastOrderAt: order.createdAt,
      });
    } else {
      existing.ordersCount += 1;
      existing.totalSpent += orderTotal;
      if (order.createdAt > existing.lastOrderAt) {
        existing.lastOrderAt = order.createdAt;
        existing.name = order.customerName;
        existing.governorate = order.governorate;
      }
    }
  }
  return Array.from(byPhone.values()).sort((a, b) => b.totalSpent - a.totalSpent);
}

/**
 * Normalizes Iraqi phone numbers (including Arabic-Indic digits and +964/0 prefixes)
 * to a canonical 10-digit subscriber format (e.g., 7701234567) for order verification.
 */
export function normalizeIraqiPhone(phone: string): string {
  const asciiDigits = phone
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, '');

  if (asciiDigits.startsWith('00964')) {
    return asciiDigits.slice(5);
  }
  if (asciiDigits.startsWith('964')) {
    return asciiDigits.slice(3);
  }
  if (asciiDigits.startsWith('0')) {
    return asciiDigits.slice(1);
  }
  return asciiDigits;
}

/**
 * Verifies a guest order lookup strictly requiring BOTH a matching Order Reference ID
 * and a matching customer phone number, preventing enumeration of other orders.
 */
export function findVerifiedGuestOrder(
  orders: Order[],
  orderIdInput: string,
  phoneInput: string
): Order | null {
  const cleanOrderId = orderIdInput.replace(/^#+/, '').trim().toUpperCase();
  const normalizedPhone = normalizeIraqiPhone(phoneInput);

  if (!cleanOrderId || normalizedPhone.length < 10) {
    return null;
  }

  return (
    orders.find((order) => {
      const orderIdMatch = order.id.replace(/^#+/, '').trim().toUpperCase() === cleanOrderId;
      const phoneMatch = normalizeIraqiPhone(order.customerPhone) === normalizedPhone;
      return orderIdMatch && phoneMatch;
    }) ?? null
  );
}

export interface CheckoutFormInput {
  customerName: string;
  customerPhone: string;
  governorate: string;
  address: string;
  notes?: string;
}

export type CheckoutValidationErrors = Partial<Record<keyof CheckoutFormInput, string>>;

export function validateCheckoutForm(input: CheckoutFormInput): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  const cleanName = input.customerName.replace(/[<>]/g, '').trim();
  if (cleanName.length < 3 || cleanName.length > 80) {
    errors.customerName = 'يا ليت تكتبين اسمكِ الكامل (من 3 إلى 80 حرفاً).';
  }
  const cleanedPhone = input.customerPhone.replace(/[\s\-()]/g, '');
  if (!/^(\+?964|0)?7[3-9]\d{8}$/.test(cleanedPhone)) {
    errors.customerPhone = 'تأكدي من إدخال رقم هاتف عراقي صحيح مثل 07701234567.';
  }
  const cleanGov = input.governorate.replace(/[<>]/g, '').trim();
  if (!cleanGov || cleanGov.length > 40) {
    errors.governorate = 'اختاري محافظتكِ لنحسب أجور التوصيل بدقة.';
  }
  const cleanAddress = input.address.replace(/[<>]/g, '').trim();
  if (cleanAddress.length < 6 || cleanAddress.length > 200) {
    errors.address = 'اكتبي عنوانكِ بشكل واضح حتى نصل إليكِ بسهولة (6 إلى 200 حرف).';
  }
  if (input.notes && input.notes.trim().length > 200) {
    errors.notes = 'الملاحظات يجب ألا تتجاوز 200 حرف.';
  }
  return errors;
}

function cleanOrderField(value: string, maxLen: number): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function buildWhatsAppOrderMessage(order: Order, storeName: string): string {
  const safeStoreName = cleanOrderField(storeName, 80);
  const safeOrderId = cleanOrderField(order.id, 32);
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${cleanOrderField(item.productName, 100)} (${cleanOrderField(
          item.variantLabel,
          40
        )}) × ${item.quantity} = ${formatIQD(item.unitPrice * item.quantity)}`
    )
    .join('\n');

  const lines = [
    `مرحباً فريق ${safeStoreName}، أتمنى لكم يوماً هادئاً`,
    `طلب جديد رقم: #${safeOrderId}`,
    ``,
    `*اختياراتي من أورا:*`,
    itemLines,
    ``,
    `*ملخص الحساب:*`,
    `• المجموع الفرعي: ${formatIQD(order.subtotal)}`,
  ];

  if (order.discount > 0) {
    lines.push(
      `• الخصم (${cleanOrderField(order.promoCode ?? '', 24)}): -${formatIQD(order.discount)}`
    );
  }

  lines.push(
    `• أجور التوصيل (${cleanOrderField(order.governorate, 40)}): ${formatIQD(order.deliveryFee)}`,
    `• *المبلغ الإجمالي: ${formatIQD(order.total)}*`,
    `• طريقة الدفع: الدفع عند الاستلام`,
    ``,
    `*معلومات التوصيل:*`,
    `• الاسم: ${cleanOrderField(order.customerName, 80)}`,
    `• الهاتف: ${cleanOrderField(order.customerPhone, 20)}`,
    `• المحافظة: ${cleanOrderField(order.governorate, 40)}`,
    `• العنوان: ${cleanOrderField(order.address, 200)}`
  );

  if (order.notes?.trim()) {
    lines.push(`• ملاحظات: ${cleanOrderField(order.notes, 200)}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digitsOnly = whatsappNumber.replace(/[^\d]/g, '').slice(0, 15);
  const safePhone = digitsOnly.length >= 10 ? digitsOnly : '9647700000000';
  return `https://wa.me/${safePhone}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppInquiryUrl(
  whatsappNumber: string,
  storeName: string,
  productName?: string,
  variantLabel?: string
): string {
  const safeStore = cleanOrderField(storeName, 80);
  const msg = productName
    ? `مرحباً فريق ${safeStore}، أرغب بالاستفسار عن المنتج: ${cleanOrderField(
        productName,
        100
      )}${variantLabel ? ` (${cleanOrderField(variantLabel, 40)})` : ''}. هل يناسب احتياجاتي ومتوفر للتوصيل؟`
    : `مرحباً فريق ${safeStore}، أود الاستفسار عن منتجات أورا أو متابعة طلبي.`;
  return buildWhatsAppUrl(whatsappNumber, msg);
}

export function buildWhatsAppOrderTrackUrl(
  whatsappNumber: string,
  storeName: string,
  orderId: string
): string {
  const safeStore = cleanOrderField(storeName, 80);
  const safeId = cleanOrderField(orderId, 32);
  const msg = `مرحباً فريق ${safeStore}، أرغب بمتابعة حالة طلبي رقم #${safeId}.`;
  return buildWhatsAppUrl(whatsappNumber, msg);
}
