import {
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS,
  SEED_PRODUCTS,
  STORE_NOTIFICATIONS,
} from '../data/seedProducts';
import {
  BeautyConcern,
  CartItem,
  OfferNotification,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductReview,
  ProductVariant,
  PromoCoupon,
  SkinHairType,
  StoreSettings,
} from '../types';
import {
  AdminSessionToken,
  clearLockoutState,
  isAdminSessionValid,
  LockoutState,
  StoredAdminCredential,
} from './crypto';
import { getStudioArtDataUri } from './productArt';
import {
  isSafeRenderableImageSrc,
  safeJsonParse,
  sanitizeDigitsOnly,
  sanitizeHexColor,
  sanitizePlainText,
  sanitizePromoCodeInput,
} from './security';
import { BEAUTY_CONCERNS, SKIN_HAIR_TYPES } from './storeLogic';

const STORAGE_KEYS = {
  products: 'aura_store_products_v3',
  cart: 'aura_store_cart_v2',
  wishlist: 'aura_store_wishlist_v2',
  settings: 'aura_store_settings_v2',
  coupons: 'aura_store_coupons_v1',
  offers: 'aura_store_offers_v1',
  reviews: 'aura_store_reviews_v1',
  orders: 'lilas_store_orders_v1',
  adminCredential: 'lilas_store_admin_cred_v2',
  adminLockout: 'lilas_store_admin_lockout_v2',
  adminSession: 'lilas_store_admin_session_v2',
} as const;

const VALID_CATEGORIES = new Set<ProductCategory>([
  'perfumes',
  'skincare',
  'haircare',
  'makeup',
  'gifts',
]);

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'قيد الانتظار',
  'تم التجهيز',
  'تم التوصيل',
  'ملغي',
]);

const VALID_SKIN_HAIR_TYPES = new Set<string>(SKIN_HAIR_TYPES);
const VALID_CONCERNS = new Set<string>(BEAUTY_CONCERNS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readLocalRaw(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return safeJsonParse(raw);
  } catch {
    return null;
  }
}

function writeLocalSafe(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully handle quota or private-mode restrictions
  }
}

function validateProductVariant(raw: unknown): ProductVariant | null {
  if (!isRecord(raw) || typeof raw.label !== 'string') return null;
  const label = sanitizePlainText(raw.label, 40);
  if (!label) return null;
  const colorHex =
    typeof raw.colorHex === 'string' ? sanitizeHexColor(raw.colorHex) : undefined;
  const priceDelta =
    typeof raw.priceDelta === 'number' && Number.isFinite(raw.priceDelta)
      ? Math.max(-50_000_000, Math.min(50_000_000, Math.round(raw.priceDelta)))
      : 0;
  return { label, colorHex, priceDelta };
}

function sanitizeIsoDate(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : undefined;
}

export function validateProductsSchema(raw: unknown): Product[] | null {
  if (!Array.isArray(raw)) return null;
  const validProducts: Product[] = [];

  for (const item of raw) {
    if (!isRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      typeof item.name !== 'string' ||
      typeof item.category !== 'string' ||
      typeof item.price !== 'number' ||
      !Number.isFinite(item.price)
    ) {
      continue;
    }

    const category = item.category as ProductCategory;
    if (!VALID_CATEGORIES.has(category)) continue;

    const id = sanitizePlainText(item.id, 64);
    const name = sanitizePlainText(item.name, 100);
    if (!id || !name) continue;

    const sku =
      typeof item.sku === 'string' && sanitizePlainText(item.sku, 32)
        ? sanitizePlainText(item.sku, 32)
        : undefined;

    const brand =
      typeof item.brand === 'string' && sanitizePlainText(item.brand, 60)
        ? sanitizePlainText(item.brand, 60)
        : 'أورا';
    const description =
      typeof item.description === 'string'
        ? sanitizePlainText(item.description, 800)
        : '';

    const rawImages = Array.isArray(item.images) ? item.images : [];
    const safeImages = rawImages
      .filter((img): img is string => typeof img === 'string' && isSafeRenderableImageSrc(img))
      .slice(0, 6);

    const rawVariants = Array.isArray(item.variants) ? item.variants : [];
    const variants = rawVariants
      .map(validateProductVariant)
      .filter((v): v is ProductVariant => v !== null)
      .slice(0, 12);

    const detailsType = item.detailsType === 'ingredients' ? 'ingredients' : 'notes';

    const fragranceNotes = isRecord(item.fragranceNotes)
      ? {
          top:
            typeof item.fragranceNotes.top === 'string'
              ? sanitizePlainText(item.fragranceNotes.top, 120)
              : '',
          heart:
            typeof item.fragranceNotes.heart === 'string'
              ? sanitizePlainText(item.fragranceNotes.heart, 120)
              : '',
          base:
            typeof item.fragranceNotes.base === 'string'
              ? sanitizePlainText(item.fragranceNotes.base, 120)
              : '',
        }
      : undefined;

    const keyIngredients = isRecord(item.keyIngredients)
      ? {
          first:
            typeof item.keyIngredients.first === 'string'
              ? sanitizePlainText(item.keyIngredients.first, 120)
              : '',
          second:
            typeof item.keyIngredients.second === 'string'
              ? sanitizePlainText(item.keyIngredients.second, 120)
              : '',
          third:
            typeof item.keyIngredients.third === 'string'
              ? sanitizePlainText(item.keyIngredients.third, 120)
              : '',
        }
      : undefined;

    const usageMethod =
      typeof item.usageMethod === 'string' && sanitizePlainText(item.usageMethod, 300)
        ? sanitizePlainText(item.usageMethod, 300)
        : undefined;

    const auraTip =
      typeof item.auraTip === 'string' && sanitizePlainText(item.auraTip, 260)
        ? sanitizePlainText(item.auraTip, 260)
        : undefined;

    const skinTypes = Array.isArray(item.skinTypes)
      ? (item.skinTypes.filter(
          (t): t is SkinHairType => typeof t === 'string' && VALID_SKIN_HAIR_TYPES.has(t)
        ) as SkinHairType[])
      : undefined;

    const concerns = Array.isArray(item.concerns)
      ? (item.concerns.filter(
          (c): c is BeautyConcern => typeof c === 'string' && VALID_CONCERNS.has(c)
        ) as BeautyConcern[])
      : undefined;

    const price = Math.max(0, Math.min(50_000_000, Math.round(item.price)));
    const oldPrice =
      typeof item.oldPrice === 'number' && Number.isFinite(item.oldPrice) && item.oldPrice > 0
        ? Math.min(50_000_000, Math.round(item.oldPrice))
        : undefined;

    const rawStock =
      typeof item.stockQuantity === 'number' && Number.isFinite(item.stockQuantity)
        ? Math.max(0, Math.min(100_000, Math.round(item.stockQuantity)))
        : item.inStock === false
          ? 0
          : 15;

    const inStock = item.inStock !== false && rawStock > 0;

    validProducts.push({
      id,
      sku,
      name,
      brand,
      category,
      price,
      oldPrice,
      images: safeImages.length > 0 ? safeImages : [getStudioArtDataUri('packaging-stone')],
      description,
      variants: variants.length > 0 ? variants : [{ label: 'القياس القياسي', priceDelta: 0 }],
      detailsType,
      fragranceNotes,
      keyIngredients,
      usageMethod,
      auraTip,
      skinTypes: skinTypes && skinTypes.length > 0 ? skinTypes : undefined,
      concerns: concerns && concerns.length > 0 ? concerns : undefined,
      stockQuantity: rawStock,
      expiryDate: sanitizeIsoDate(item.expiryDate),
      isBestseller: Boolean(item.isBestseller),
      inStock,
      isNew: Boolean(item.isNew),
      isGiftSuitable: Boolean(item.isGiftSuitable),
    });
  }

  return validProducts.length > 0 ? validProducts : null;
}

export function validateCouponsSchema(raw: unknown): PromoCoupon[] | null {
  if (!Array.isArray(raw)) return null;
  const coupons: PromoCoupon[] = [];
  for (const item of raw) {
    if (!isRecord(item) || typeof item.code !== 'string') continue;
    const code = sanitizePromoCodeInput(item.code);
    if (code.length < 3) continue;
    const rate =
      typeof item.discountRate === 'number' && Number.isFinite(item.discountRate)
        ? Math.max(0.01, Math.min(0.8, item.discountRate))
        : 0.1;
    const minSubtotal =
      typeof item.minSubtotal === 'number' && Number.isFinite(item.minSubtotal) && item.minSubtotal > 0
        ? Math.min(50_000_000, Math.round(item.minSubtotal))
        : undefined;
    const label =
      typeof item.label === 'string' && sanitizePlainText(item.label, 80)
        ? sanitizePlainText(item.label, 80)
        : `خصم ${Math.round(rate * 100)}%`;
    coupons.push({
      code,
      discountRate: rate,
      minSubtotal,
      label,
      isActive: item.isActive !== false,
      expiresAt: sanitizeIsoDate(item.expiresAt),
    });
  }
  return coupons.length > 0 ? coupons.slice(0, 50) : null;
}

export function validateOffersSchema(raw: unknown): OfferNotification[] | null {
  if (!Array.isArray(raw)) return null;
  const offers: OfferNotification[] = [];
  for (const item of raw) {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.title !== 'string') continue;
    const id = sanitizePlainText(item.id, 64);
    const title = sanitizePlainText(item.title, 120);
    if (!id || !title) continue;
    offers.push({
      id,
      title,
      description:
        typeof item.description === 'string' ? sanitizePlainText(item.description, 320) : '',
      code:
        typeof item.code === 'string' && sanitizePromoCodeInput(item.code)
          ? sanitizePromoCodeInput(item.code)
          : undefined,
      dateLabel:
        typeof item.dateLabel === 'string' && sanitizePlainText(item.dateLabel, 40)
          ? sanitizePlainText(item.dateLabel, 40)
          : 'عرض حالي',
    });
  }
  return offers.length > 0 ? offers.slice(0, 30) : null;
}

export function validateReviewsSchema(raw: unknown): ProductReview[] {
  if (!Array.isArray(raw)) return [];
  const reviews: ProductReview[] = [];
  for (const item of raw) {
    if (
      !isRecord(item) ||
      typeof item.id !== 'string' ||
      typeof item.productId !== 'string' ||
      typeof item.authorName !== 'string' ||
      typeof item.comment !== 'string' ||
      typeof item.rating !== 'number'
    ) {
      continue;
    }
    const id = sanitizePlainText(item.id, 64);
    const productId = sanitizePlainText(item.productId, 64);
    const authorName = sanitizePlainText(item.authorName, 60);
    const comment = sanitizePlainText(item.comment, 500);
    if (!id || !productId || authorName.length < 2 || comment.length < 3) continue;
    const rating = Math.max(1, Math.min(5, Math.round(item.rating)));
    reviews.push({
      id,
      productId,
      authorName,
      rating,
      skinOrHairType:
        typeof item.skinOrHairType === 'string' && sanitizePlainText(item.skinOrHairType, 40)
          ? sanitizePlainText(item.skinOrHairType, 40)
          : undefined,
      comment,
      createdAt:
        typeof item.createdAt === 'string'
          ? sanitizePlainText(item.createdAt, 40)
          : new Date().toISOString(),
    });
  }
  return reviews.slice(0, 500);
}

export function validateCartSchema(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const items: CartItem[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    if (
      typeof item.productId !== 'string' ||
      typeof item.variantLabel !== 'string' ||
      typeof item.quantity !== 'number' ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) {
      continue;
    }
    items.push({
      productId: sanitizePlainText(item.productId, 64),
      variantLabel: sanitizePlainText(item.variantLabel, 40),
      quantity: Math.min(99, item.quantity),
    });
  }
  return items;
}

export function validateWishlistSchema(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((id): id is string => typeof id === 'string')
    .map((id) => sanitizePlainText(id, 64))
    .filter(Boolean)
    .slice(0, 200);
}

export function validateSettingsSchema(raw: unknown): StoreSettings {
  if (!isRecord(raw)) return DEFAULT_STORE_SETTINGS;
  const storeName =
    typeof raw.storeName === 'string' && sanitizePlainText(raw.storeName, 80)
      ? sanitizePlainText(raw.storeName, 80)
      : DEFAULT_STORE_SETTINGS.storeName;

  const whatsappDigits =
    typeof raw.whatsappNumber === 'string' ? sanitizeDigitsOnly(raw.whatsappNumber, 15) : '';
  const whatsappNumber =
    whatsappDigits.length >= 10 ? whatsappDigits : DEFAULT_STORE_SETTINGS.whatsappNumber;

  const deliveryFees: Record<string, number> = { ...DEFAULT_STORE_SETTINGS.deliveryFees };
  if (isRecord(raw.deliveryFees)) {
    for (const [gov, fee] of Object.entries(raw.deliveryFees)) {
      if (gov in DEFAULT_STORE_SETTINGS.deliveryFees && typeof fee === 'number' && Number.isFinite(fee)) {
        deliveryFees[gov] = Math.max(0, Math.min(500_000, Math.round(fee)));
      }
    }
  }

  return { storeName, whatsappNumber, deliveryFees };
}

export function validateOrdersSchema(raw: unknown): Order[] {
  if (!Array.isArray(raw)) return [];
  const orders: Order[] = [];

  for (const item of raw) {
    if (!isRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      typeof item.customerName !== 'string' ||
      typeof item.customerPhone !== 'string' ||
      typeof item.governorate !== 'string' ||
      typeof item.address !== 'string' ||
      !Array.isArray(item.items)
    ) {
      continue;
    }

    const status: OrderStatus =
      typeof item.status === 'string' && VALID_ORDER_STATUSES.has(item.status as OrderStatus)
        ? (item.status as OrderStatus)
        : 'قيد الانتظار';

    const orderItems = item.items
      .filter((entry): entry is Record<string, unknown> => isRecord(entry))
      .map((entry) => ({
        productId: typeof entry.productId === 'string' ? sanitizePlainText(entry.productId, 64) : '',
        productName: typeof entry.productName === 'string' ? sanitizePlainText(entry.productName, 100) : '',
        variantLabel: typeof entry.variantLabel === 'string' ? sanitizePlainText(entry.variantLabel, 40) : '',
        quantity:
          typeof entry.quantity === 'number' && Number.isInteger(entry.quantity)
            ? Math.max(1, Math.min(99, entry.quantity))
            : 1,
        unitPrice:
          typeof entry.unitPrice === 'number' && Number.isFinite(entry.unitPrice)
            ? Math.max(0, Math.round(entry.unitPrice))
            : 0,
      }))
      .filter((entry) => entry.productName.length > 0);

    if (orderItems.length === 0) continue;

    orders.push({
      id: sanitizePlainText(item.id, 32),
      createdAt:
        typeof item.createdAt === 'string'
          ? sanitizePlainText(item.createdAt, 40)
          : new Date().toISOString(),
      customerName: sanitizePlainText(item.customerName, 80),
      customerPhone: sanitizePlainText(item.customerPhone, 20),
      governorate: sanitizePlainText(item.governorate, 40),
      address: sanitizePlainText(item.address, 200),
      notes: typeof item.notes === 'string' ? sanitizePlainText(item.notes, 200) : undefined,
      items: orderItems,
      subtotal:
        typeof item.subtotal === 'number' && Number.isFinite(item.subtotal)
          ? Math.max(0, Math.round(item.subtotal))
          : 0,
      discount:
        typeof item.discount === 'number' && Number.isFinite(item.discount)
          ? Math.max(0, Math.round(item.discount))
          : 0,
      promoCode: typeof item.promoCode === 'string' ? sanitizePlainText(item.promoCode, 24) : undefined,
      deliveryFee:
        typeof item.deliveryFee === 'number' && Number.isFinite(item.deliveryFee)
          ? Math.max(0, Math.round(item.deliveryFee))
          : 0,
      total:
        typeof item.total === 'number' && Number.isFinite(item.total)
          ? Math.max(0, Math.round(item.total))
          : 0,
      status,
    });
  }

  return orders.slice(0, 500);
}

export function validateAdminCredentialSchema(raw: unknown): StoredAdminCredential | null {
  if (!isRecord(raw)) return null;
  if (
    raw.version === 2 &&
    raw.algorithm === 'PBKDF2-SHA256' &&
    typeof raw.iterations === 'number' &&
    Number.isInteger(raw.iterations) &&
    raw.iterations >= 100_000 &&
    typeof raw.saltHex === 'string' &&
    /^[0-9a-f]{32,128}$/i.test(raw.saltHex) &&
    typeof raw.hashHex === 'string' &&
    /^[0-9a-f]{64}$/i.test(raw.hashHex)
  ) {
    return {
      version: 2,
      algorithm: 'PBKDF2-SHA256',
      iterations: raw.iterations,
      saltHex: raw.saltHex,
      hashHex: raw.hashHex,
    };
  }
  return null;
}

export function validateLockoutSchema(raw: unknown): LockoutState {
  if (!isRecord(raw)) return clearLockoutState();
  const failedAttempts =
    typeof raw.failedAttempts === 'number' && Number.isInteger(raw.failedAttempts)
      ? Math.max(0, Math.min(100, raw.failedAttempts))
      : 0;
  const lockedUntil =
    typeof raw.lockedUntil === 'number' && Number.isFinite(raw.lockedUntil)
      ? raw.lockedUntil
      : null;
  return { failedAttempts, lockedUntil };
}

export function loadProducts(): Product[] {
  const parsed = readLocalRaw(STORAGE_KEYS.products);
  const validated = validateProductsSchema(parsed);
  if (validated) return validated;
  writeLocalSafe(STORAGE_KEYS.products, SEED_PRODUCTS);
  return SEED_PRODUCTS;
}

export function saveProducts(products: Product[]): void {
  writeLocalSafe(STORAGE_KEYS.products, products);
}

export function loadCoupons(): PromoCoupon[] {
  const parsed = readLocalRaw(STORAGE_KEYS.coupons);
  const validated = validateCouponsSchema(parsed);
  if (validated) return validated;
  writeLocalSafe(STORAGE_KEYS.coupons, DEFAULT_COUPONS);
  return DEFAULT_COUPONS;
}

export function saveCoupons(coupons: PromoCoupon[]): void {
  writeLocalSafe(STORAGE_KEYS.coupons, coupons);
}

export function loadOffers(): OfferNotification[] {
  const parsed = readLocalRaw(STORAGE_KEYS.offers);
  const validated = validateOffersSchema(parsed);
  if (validated) return validated;
  writeLocalSafe(STORAGE_KEYS.offers, STORE_NOTIFICATIONS);
  return STORE_NOTIFICATIONS;
}

export function saveOffers(offers: OfferNotification[]): void {
  writeLocalSafe(STORAGE_KEYS.offers, offers);
}

export function loadReviews(): ProductReview[] {
  return validateReviewsSchema(readLocalRaw(STORAGE_KEYS.reviews));
}

export function saveReviews(reviews: ProductReview[]): void {
  writeLocalSafe(STORAGE_KEYS.reviews, reviews);
}

export function loadCart(): CartItem[] {
  return validateCartSchema(readLocalRaw(STORAGE_KEYS.cart));
}

export function saveCart(cart: CartItem[]): void {
  writeLocalSafe(STORAGE_KEYS.cart, cart);
}

export function loadWishlist(): string[] {
  return validateWishlistSchema(readLocalRaw(STORAGE_KEYS.wishlist));
}

export function saveWishlist(wishlist: string[]): void {
  writeLocalSafe(STORAGE_KEYS.wishlist, wishlist);
}

export function loadSettings(): StoreSettings {
  return validateSettingsSchema(readLocalRaw(STORAGE_KEYS.settings));
}

export function saveSettings(settings: StoreSettings): void {
  writeLocalSafe(STORAGE_KEYS.settings, settings);
}

export function loadOrders(): Order[] {
  return validateOrdersSchema(readLocalRaw(STORAGE_KEYS.orders));
}

export function saveOrders(orders: Order[]): void {
  writeLocalSafe(STORAGE_KEYS.orders, orders);
}

export function loadAdminCredential(): StoredAdminCredential | null {
  try {
    if (window.localStorage.getItem('lilas_store_admin_pin_hash_v1')) {
      window.localStorage.removeItem('lilas_store_admin_pin_hash_v1');
    }
  } catch {
    // Ignore storage access errors
  }
  return validateAdminCredentialSchema(readLocalRaw(STORAGE_KEYS.adminCredential));
}

export function saveAdminCredential(credential: StoredAdminCredential): void {
  writeLocalSafe(STORAGE_KEYS.adminCredential, credential);
}

export function loadAdminLockout(): LockoutState {
  return validateLockoutSchema(readLocalRaw(STORAGE_KEYS.adminLockout));
}

export function saveAdminLockout(state: LockoutState): void {
  writeLocalSafe(STORAGE_KEYS.adminLockout, state);
}

export function loadAdminSession(): AdminSessionToken | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEYS.adminSession);
    if (!raw) return null;
    const parsed = safeJsonParse(raw);
    if (
      !isRecord(parsed) ||
      typeof parsed.token !== 'string' ||
      typeof parsed.createdAt !== 'number' ||
      typeof parsed.lastActivityAt !== 'number'
    ) {
      return null;
    }
    const token: AdminSessionToken = {
      token: parsed.token,
      createdAt: parsed.createdAt,
      lastActivityAt: parsed.lastActivityAt,
    };
    if (!isAdminSessionValid(token)) {
      clearAdminSession();
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AdminSessionToken): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEYS.adminSession, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

export function clearAdminSession(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEYS.adminSession);
  } catch {
    // Ignore storage errors
  }
}
