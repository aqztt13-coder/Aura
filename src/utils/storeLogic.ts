import { DEFAULT_COUPONS } from '../data/seedProducts';
import {
  BeautyConcern,
  CartItem,
  CategoryId,
  CategoryRecord,
  CustomerSummary,
  Order,
  OrderItemSummary,
  OrderStatus,
  Product,
  ProductCategory,
  ProductReview,
  PromoCoupon,
  QuickFilterId,
  SkinHairType,
  SortOption,
} from '../types';

export const CATEGORY_LABELS: Record<string, string> = {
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

export function getCategoryLabel(
  categoryId: CategoryId,
  categories?: CategoryRecord[]
): string {
  if (categoryId === 'all') return 'الكل';
  if (categories && categories.length > 0) {
    const match = categories.find((c) => c.id === categoryId);
    if (match) return match.name;
  }
  return CATEGORY_LABELS[categoryId] ?? categoryId;
}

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

/**
 * Returns only customer-visible reviews (excluding hidden reviews).
 */
export function getVisibleReviews(reviews: ProductReview[]): ProductReview[] {
  return reviews.filter((r) => r.status !== 'hidden');
}

export function getProductRatingStats(
  productId: string,
  reviews: ProductReview[]
): { average: number; count: number } {
  const matching = reviews.filter((r) => r.productId === productId && r.status !== 'hidden');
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
  categories?: CategoryRecord[];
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
    categories,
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

  // If filtering by a parent category, also include products directly tagged with its child subcategories
  const matchingCategoryIds = new Set<string>();
  if (category !== 'all') {
    matchingCategoryIds.add(category);
    if (categories) {
      for (const cat of categories) {
        if (cat.parentId === category) {
          matchingCategoryIds.add(cat.id);
        }
      }
    }
  }

  const filtered = products.filter((product) => {
    if (category !== 'all') {
      const directMatch = matchingCategoryIds.has(product.category);
      const subMatch = Boolean(product.subcategoryId && matchingCategoryIds.has(product.subcategoryId));
      if (!directMatch && !subMatch) {
        return false;
      }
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
      const categoryName = getCategoryLabel(product.category, categories);
      const subCategoryName = product.subcategoryId
        ? getCategoryLabel(product.subcategoryId, categories)
        : '';
      const searchable = normalizeArabic(
        `${product.name} ${product.brand} ${product.sku ?? ''} ${product.description} ${categoryName} ${subCategoryName} ${notesStr} ${ingredientsStr} ${(product.skinTypes ?? []).join(' ')} ${(product.concerns ?? []).join(' ')}`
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
  resolvedItems: (OrderItemSummary & {
    image: string;
    inStock: boolean;
    availableStock: number;
  })[];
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
  const resolvedItems: (OrderItemSummary & {
    image: string;
    inStock: boolean;
    availableStock: number;
  })[] = [];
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
      availableStock: Math.max(0, product.stockQuantity),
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

/**
 * Generates a unique, non-repeating order reference ID (e.g. AUR-261214-K7M3P9)
 * using crypto randomness and verified against existing orders.
 */
export function generateUniqueOrderId(existingOrders: Order[], now: Date = new Date()): string {
  const existingSet = new Set(existingOrders.map((o) => o.id.toUpperCase()));
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const datePart = `${yy}${mm}${dd}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  const makeRandomCode = (len: number): string => {
    const bytes = new Uint8Array(len);
    if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
      globalThis.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < len; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    let out = '';
    for (let i = 0; i < len; i++) {
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
  };

  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = `AUR-${datePart}-${makeRandomCode(6)}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }

  return `AUR-${datePart}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export interface CartStockValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates that every product in the cart has sufficient available stock
 * (aggregating across variants of the same product).
 */
export function validateCartStockAvailability(
  cartItems: CartItem[],
  products: Product[]
): CartStockValidationResult {
  const requestedByProduct = new Map<string, number>();
  for (const item of cartItems) {
    if (item.quantity <= 0) continue;
    requestedByProduct.set(
      item.productId,
      (requestedByProduct.get(item.productId) ?? 0) + item.quantity
    );
  }

  const errors: string[] = [];
  for (const [productId, requestedQty] of requestedByProduct.entries()) {
    const product = products.find((p) => p.id === productId);
    if (!product) {
      errors.push('أحد المنتجات في سلتكِ لم يعد متوفراً في المتجر.');
      continue;
    }
    if (!product.inStock || product.stockQuantity <= 0) {
      errors.push(`المنتج "${product.name}" نفد من المخزون حالياً. يرجى إزالته من السلة.`);
    } else if (requestedQty > product.stockQuantity) {
      errors.push(
        `الكمية المطلوبة من "${product.name}" (${requestedQty}) تتجاوز المتوفر في المخزون (${product.stockQuantity} قطعة فقط).`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Deducts ordered item quantities from inventory safely (clamped >= 0)
 * and marks the order with stockDeducted=true, stockRestored=false.
 */
export function deductStockForOrder(
  products: Product[],
  order: Order
): { updatedProducts: Product[]; orderWithFlags: Order } {
  const qtyByProduct = new Map<string, number>();
  for (const item of order.items) {
    if (!item.productId || item.quantity <= 0) continue;
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
  }

  const updatedProducts = products.map((product) => {
    const orderedQty = qtyByProduct.get(product.id);
    if (!orderedQty) return product;
    const nextStock = Math.max(0, product.stockQuantity - orderedQty);
    return {
      ...product,
      stockQuantity: nextStock,
      inStock: nextStock > 0,
    };
  });

  const orderWithFlags: Order = {
    ...order,
    stockDeducted: true,
    stockRestored: false,
  };

  return { updatedProducts, orderWithFlags };
}

export interface OrderStatusTransitionResult {
  updatedOrders: Order[];
  updatedProducts: Product[];
  stockAction: 'none' | 'restored' | 'rededucted';
}

/**
 * Updates order status with idempotent inventory restoration:
 * - Transitioning to 'ملغي' restores stock ONCE (guarded by `stockRestored` flag).
 * - Repeatedly selecting 'ملغي' never double-restores stock.
 * - Re-opening a cancelled order safely re-deducts stock (clamped >= 0).
 * - Transitions between active statuses leave inventory unchanged.
 */
export function applyOrderStatusTransition(
  orders: Order[],
  products: Product[],
  orderId: string,
  nextStatus: OrderStatus
): OrderStatusTransitionResult {
  const target = orders.find((o) => o.id === orderId);
  if (!target) {
    return { updatedOrders: orders, updatedProducts: products, stockAction: 'none' };
  }

  const qtyByProduct = new Map<string, number>();
  for (const item of target.items) {
    if (!item.productId || item.quantity <= 0) continue;
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
  }

  let stockAction: 'none' | 'restored' | 'rededucted' = 'none';
  let updatedProducts = products;
  let nextStockRestored = Boolean(target.stockRestored);
  const wasDeducted = target.stockDeducted !== false;

  if (nextStatus === 'ملغي' && wasDeducted && !nextStockRestored) {
    updatedProducts = products.map((product) => {
      const qty = qtyByProduct.get(product.id);
      if (!qty) return product;
      const nextStock = Math.max(0, product.stockQuantity + qty);
      return {
        ...product,
        stockQuantity: nextStock,
        inStock: nextStock > 0,
      };
    });
    nextStockRestored = true;
    stockAction = 'restored';
  } else if (nextStatus !== 'ملغي' && target.status === 'ملغي' && nextStockRestored) {
    updatedProducts = products.map((product) => {
      const qty = qtyByProduct.get(product.id);
      if (!qty) return product;
      const nextStock = Math.max(0, product.stockQuantity - qty);
      return {
        ...product,
        stockQuantity: nextStock,
        inStock: nextStock > 0,
      };
    });
    nextStockRestored = false;
    stockAction = 'rededucted';
  }

  const updatedOrders = orders.map((order) =>
    order.id === orderId
      ? {
          ...order,
          status: nextStatus,
          stockDeducted: wasDeducted,
          stockRestored: nextStockRestored,
        }
      : order
  );

  return { updatedOrders, updatedProducts, stockAction };
}

export function aggregateCustomersFromOrders(orders: Order[]): CustomerSummary[] {
  const byPhone = new Map<string, CustomerSummary>();
  for (const order of orders) {
    const key = normalizeIraqiPhone(order.customerPhone) || order.customerPhone.replace(/[\s\-()]/g, '');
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

export type ReportDateRangePreset = 'all' | '7d' | '30d' | 'custom';

export function filterOrdersByDateRange(
  orders: Order[],
  preset: ReportDateRangePreset,
  fromDate?: string,
  toDate?: string,
  nowMs: number = Date.now()
): Order[] {
  if (preset === 'all') return orders;

  if (preset === '7d' || preset === '30d') {
    const days = preset === '7d' ? 7 : 30;
    const cutoff = nowMs - days * 24 * 60 * 60 * 1000;
    return orders.filter((o) => {
      const ts = Date.parse(o.createdAt);
      return Number.isFinite(ts) && ts >= cutoff;
    });
  }

  const fromMs =
    fromDate && /^\d{4}-\d{2}-\d{2}$/.test(fromDate)
      ? Date.parse(`${fromDate}T00:00:00Z`)
      : null;
  const toMs =
    toDate && /^\d{4}-\d{2}-\d{2}$/.test(toDate) ? Date.parse(`${toDate}T23:59:59.999Z`) : null;

  return orders.filter((o) => {
    const ts = Date.parse(o.createdAt);
    if (!Number.isFinite(ts)) return false;
    if (fromMs !== null && ts < fromMs) return false;
    if (toMs !== null && ts > toMs) return false;
    return true;
  });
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

/**
 * Verifies whether a review submission corresponds to a genuine, non-cancelled order
 * containing the reviewed productId, matching BOTH order ID and phone number.
 * Prevents fabricated "Verified Purchase" badges.
 */
export function verifyReviewPurchase(
  orders: Order[],
  productId: string,
  orderIdInput?: string,
  phoneInput?: string
): { verified: boolean; matchedOrderId?: string } {
  if (!orderIdInput?.trim() || !phoneInput?.trim()) {
    return { verified: false };
  }
  const matched = findVerifiedGuestOrder(orders, orderIdInput, phoneInput);
  if (!matched || matched.status === 'ملغي') {
    return { verified: false };
  }
  const purchasedProduct = matched.items.some((item) => item.productId === productId);
  if (!purchasedProduct) {
    return { verified: false };
  }
  return { verified: true, matchedOrderId: matched.id };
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
    `*اختياراتي:*`,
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
    : `مرحباً فريق ${safeStore}، أود الاستفسار عن المنتجات أو متابعة طلبي.`;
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
