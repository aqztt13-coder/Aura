import {
  BackupPreviewSummary,
  BrandRecord,
  CartItem,
  CategoryRecord,
  OfferNotification,
  Order,
  Product,
  ProductReview,
  PromoCoupon,
  SiteContentConfig,
  StoreBackupPayload,
  StoreDataSnapshot,
  StoreSettings,
} from '../types';
import { safeJsonParse } from '../utils/security';
import {
  loadBrands,
  loadCart,
  loadCategories,
  loadCoupons,
  loadOffers,
  loadOrders,
  loadProducts,
  loadReviews,
  loadSettings,
  loadSiteContent,
  loadWishlist,
  saveBrands,
  saveCart,
  saveCategories,
  saveCoupons,
  saveOffers,
  saveOrders,
  saveProducts,
  saveReviews,
  saveSettings,
  saveSiteContent,
  saveWishlist,
  validateBrandsSchema,
  validateCategoriesSchema,
  validateCouponsSchema,
  validateOffersSchema,
  validateOrdersSchema,
  validateProductsSchema,
  validateReviewsSchema,
  validateSettingsSchema,
  validateSiteContentSchema,
} from '../utils/storage';

/**
 * Modular Data Access Layer interface.
 * Currently backed by localStorage for the pre-sale local demo version,
 * and structured cleanly so a future cloud database adapter can replace
 * this implementation without rewriting storefront or admin components.
 */
export interface StoreRepository {
  getSnapshot(): StoreDataSnapshot;
  saveSnapshot(snapshot: StoreDataSnapshot): void;

  getProducts(): Product[];
  saveProducts(products: Product[]): void;

  getCategories(): CategoryRecord[];
  saveCategories(categories: CategoryRecord[]): void;

  getBrands(): BrandRecord[];
  saveBrands(brands: BrandRecord[]): void;

  getOrders(): Order[];
  saveOrders(orders: Order[]): void;

  getSettings(): StoreSettings;
  saveSettings(settings: StoreSettings): void;

  getSiteContent(): SiteContentConfig;
  saveSiteContent(content: SiteContentConfig): void;

  getCoupons(): PromoCoupon[];
  saveCoupons(coupons: PromoCoupon[]): void;

  getOffers(): OfferNotification[];
  saveOffers(offers: OfferNotification[]): void;

  getReviews(): ProductReview[];
  saveReviews(reviews: ProductReview[]): void;

  getCart(): CartItem[];
  saveCart(cart: CartItem[]): void;

  getWishlist(): string[];
  saveWishlist(wishlist: string[]): void;
}

export const localStorageStoreRepository: StoreRepository = {
  getSnapshot(): StoreDataSnapshot {
    return {
      products: loadProducts(),
      categories: loadCategories(),
      brands: loadBrands(),
      orders: loadOrders(),
      settings: loadSettings(),
      siteContent: loadSiteContent(),
      coupons: loadCoupons(),
      offers: loadOffers(),
      reviews: loadReviews(),
    };
  },

  saveSnapshot(snapshot: StoreDataSnapshot): void {
    saveProducts(snapshot.products);
    saveCategories(snapshot.categories);
    saveBrands(snapshot.brands);
    saveOrders(snapshot.orders);
    saveSettings(snapshot.settings);
    saveSiteContent(snapshot.siteContent);
    saveCoupons(snapshot.coupons);
    saveOffers(snapshot.offers);
    saveReviews(snapshot.reviews);
  },

  getProducts: loadProducts,
  saveProducts,
  getCategories: loadCategories,
  saveCategories,
  getBrands: loadBrands,
  saveBrands,
  getOrders: loadOrders,
  saveOrders,
  getSettings: loadSettings,
  saveSettings,
  getSiteContent: loadSiteContent,
  saveSiteContent,
  getCoupons: loadCoupons,
  saveCoupons,
  getOffers: loadOffers,
  saveOffers,
  getReviews: loadReviews,
  saveReviews,
  getCart: loadCart,
  saveCart,
  getWishlist: loadWishlist,
  saveWishlist,
};

export const CURRENT_BACKUP_FORMAT_VERSION = 1 as const;

export function createBackupPayload(snapshot: StoreDataSnapshot): StoreBackupPayload {
  return {
    formatVersion: CURRENT_BACKUP_FORMAT_VERSION,
    app: 'AURA',
    exportedAt: new Date().toISOString(),
    data: snapshot,
  };
}

function countEmbeddedUploadedImages(data: StoreDataSnapshot): number {
  let count = 0;
  const isUploaded = (src?: string) =>
    typeof src === 'string' && src.startsWith('data:image/');

  for (const product of data.products) {
    for (const img of product.images) {
      if (isUploaded(img)) count += 1;
    }
  }
  for (const brand of data.brands) {
    if (isUploaded(brand.logo)) count += 1;
  }
  if (isUploaded(data.settings.logo)) count += 1;
  if (isUploaded(data.settings.favicon)) count += 1;
  for (const hero of data.siteContent.heroBanners) {
    if (isUploaded(hero.image)) count += 1;
  }
  for (const promo of data.siteContent.promoBanners) {
    if (isUploaded(promo.image)) count += 1;
  }
  return count;
}

export interface BackupValidationResult {
  valid: boolean;
  payload?: StoreBackupPayload;
  preview?: BackupPreviewSummary;
  errors: string[];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Strictly validates an uploaded backup JSON text before restoration.
 * Never mutates existing store state; returns parsed payload + preview summary on success,
 * or clear Arabic error messages on invalid/incomplete/corrupted backups.
 */
export function validateAndPreviewBackup(rawJsonText: string): BackupValidationResult {
  if (!rawJsonText || rawJsonText.trim().length < 2) {
    return {
      valid: false,
      errors: ['الملف فارغ ولا يحتوي على بيانات صالحة للاستعادة.'],
    };
  }

  // Guard against excessively large files (> 25MB)
  if (rawJsonText.length > 25 * 1024 * 1024) {
    return {
      valid: false,
      errors: ['حجم ملف النسخة الاحتياطية كبير جداً ولا يمكن معالجته.'],
    };
  }

  const parsed = safeJsonParse(rawJsonText);
  if (!isPlainObject(parsed)) {
    return {
      valid: false,
      errors: ['صيغة الملف غير صالحة (ليس ملف JSON صحيحاً). لم يتم تعديل أي بيانات حالية.'],
    };
  }

  const errors: string[] = [];

  if (parsed.app !== 'AURA') {
    errors.push('هذا الملف لا يخص متجر أورا (AURA) أو يفتقد معرّف النسخة الاحتياطية.');
  }

  if (parsed.formatVersion !== CURRENT_BACKUP_FORMAT_VERSION) {
    errors.push('إصدار ملف النسخة الاحتياطية غير مدعوم.');
  }

  if (typeof parsed.exportedAt !== 'string' || Number.isNaN(Date.parse(parsed.exportedAt))) {
    errors.push('تاريخ إنشاء النسخة الاحتياطية غير صالح أو مفقود.');
  }

  if (!isPlainObject(parsed.data)) {
    errors.push('محتوى البيانات الرئيسي (data) مفقود في ملف النسخة الاحتياطية.');
    return { valid: false, errors };
  }

  const rawData = parsed.data;

  // Require core structural sections to be present with expected types
  const validatedProducts = validateProductsSchema(rawData.products);
  if (!validatedProducts) {
    errors.push('قائمة المنتجات مفقودة أو تالفة ولا تحتوي على منتجات صالحة.');
  }

  const validatedCategories = validateCategoriesSchema(rawData.categories);
  if (!validatedCategories) {
    errors.push('قائمة الأقسام مفقودة أو غير صالحة.');
  }

  const validatedBrands = validateBrandsSchema(rawData.brands);
  if (!validatedBrands) {
    errors.push('قائمة الماركات مفقودة أو غير صالحة.');
  }

  if (!Array.isArray(rawData.orders)) {
    errors.push('سجل الطلبات مفقود أو بصيغة غير صحيحة.');
  }
  const validatedOrders = validateOrdersSchema(rawData.orders);

  if (!isPlainObject(rawData.settings)) {
    errors.push('إعدادات المتجر مفقودة أو بصيغة غير صحيحة.');
  }
  const validatedSettings = validateSettingsSchema(rawData.settings);

  const validatedSiteContent = validateSiteContentSchema(rawData.siteContent);
  if (!validatedSiteContent) {
    errors.push('محتوى صفحات المتجر والبنرات مفقود أو بصيغة غير صالحة.');
  }

  const validatedCoupons = Array.isArray(rawData.coupons)
    ? validateCouponsSchema(rawData.coupons) ?? []
    : null;
  if (validatedCoupons === null) {
    errors.push('قائمة كوبونات الخصم بصيغة غير صحيحة.');
  }

  const validatedOffers = Array.isArray(rawData.offers)
    ? validateOffersSchema(rawData.offers) ?? []
    : null;
  if (validatedOffers === null) {
    errors.push('قائمة العروض والإشعارات بصيغة غير صحيحة.');
  }

  if (!Array.isArray(rawData.reviews)) {
    errors.push('قائمة التقييمات بصيغة غير صحيحة.');
  }
  const validatedReviews = validateReviewsSchema(rawData.reviews);

  if (
    errors.length > 0 ||
    !validatedProducts ||
    !validatedCategories ||
    !validatedBrands ||
    !validatedSiteContent ||
    validatedCoupons === null ||
    validatedOffers === null
  ) {
    return { valid: false, errors };
  }

  const snapshot: StoreDataSnapshot = {
    products: validatedProducts,
    categories: validatedCategories,
    brands: validatedBrands,
    orders: validatedOrders,
    settings: validatedSettings,
    siteContent: validatedSiteContent,
    coupons: validatedCoupons,
    offers: validatedOffers,
    reviews: validatedReviews,
  };

  const payload: StoreBackupPayload = {
    formatVersion: CURRENT_BACKUP_FORMAT_VERSION,
    app: 'AURA',
    exportedAt: parsed.exportedAt as string,
    data: snapshot,
  };

  const preview: BackupPreviewSummary = {
    formatVersion: payload.formatVersion,
    exportedAt: payload.exportedAt,
    productsCount: snapshot.products.length,
    categoriesCount: snapshot.categories.length,
    brandsCount: snapshot.brands.length,
    ordersCount: snapshot.orders.length,
    couponsCount: snapshot.coupons.length,
    offersCount: snapshot.offers.length,
    reviewsCount: snapshot.reviews.length,
    storeName: snapshot.settings.storeName,
    embeddedImagesCount: countEmbeddedUploadedImages(snapshot),
  };

  return {
    valid: true,
    payload,
    preview,
    errors: [],
  };
}
