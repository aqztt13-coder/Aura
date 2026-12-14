import {
  DEFAULT_BRANDS,
  DEFAULT_CATEGORIES,
  DEFAULT_COUPONS,
  DEFAULT_SITE_CONTENT,
  DEFAULT_STORE_SETTINGS,
  DEFAULT_THEME,
  SEED_PRODUCTS,
  STORE_NOTIFICATIONS,
} from '../data/seedProducts';
import {
  BeautyConcern,
  BrandRecord,
  CartItem,
  CategoryIconName,
  CategoryRecord,
  FeaturedSectionsConfig,
  HeroBanner,
  InfoPageContent,
  InfoPageId,
  OfferNotification,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductReview,
  ProductVariant,
  PromoBanner,
  PromoCoupon,
  QuickFilterId,
  ReviewStatus,
  SiteContentConfig,
  SkinHairType,
  StoreSettings,
} from '../types';
import {
  clearLockoutState,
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
  sanitizeSafeExternalUrl,
  sanitizeSlugId,
} from './security';
import { BEAUTY_CONCERNS, SKIN_HAIR_TYPES } from './storeLogic';

export const STORAGE_KEYS = {
  products: 'aura_store_products_v3',
  categories: 'aura_store_categories_v1',
  brands: 'aura_store_brands_v1',
  siteContent: 'aura_store_site_content_v1',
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

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'قيد الانتظار',
  'تم التجهيز',
  'تم التوصيل',
  'ملغي',
]);

const VALID_CATEGORY_ICONS = new Set<CategoryIconName>([
  'sparkles',
  'spray',
  'droplets',
  'wind',
  'palette',
  'gift',
  'heart',
  'star',
]);

const VALID_QUICK_FILTERS = new Set<QuickFilterId>([
  'all',
  'bestsellers',
  'newest',
  'offers',
  'gifts',
]);

const VALID_REVIEW_STATUSES = new Set<ReviewStatus>(['approved', 'pending', 'hidden']);
const VALID_INFO_PAGE_IDS: InfoPageId[] = ['about', 'shipping', 'returns', 'faq', 'privacy'];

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

function writeLocalSafe(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Gracefully handle quota or private-mode restrictions
    return false;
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

export function validateCategoriesSchema(raw: unknown): CategoryRecord[] | null {
  if (!Array.isArray(raw)) return null;
  const categories: CategoryRecord[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.name !== 'string') {
      continue;
    }
    const id = sanitizeSlugId(item.id, 40);
    const name = sanitizePlainText(item.name, 60);
    if (!id || id === 'all' || !name || seenIds.has(id)) continue;
    seenIds.add(id);

    const subtitle =
      typeof item.subtitle === 'string' ? sanitizePlainText(item.subtitle, 120) : '';
    const icon: CategoryIconName =
      typeof item.icon === 'string' && VALID_CATEGORY_ICONS.has(item.icon as CategoryIconName)
        ? (item.icon as CategoryIconName)
        : 'sparkles';
    const parentId =
      typeof item.parentId === 'string' && sanitizeSlugId(item.parentId, 40)
        ? sanitizeSlugId(item.parentId, 40)
        : undefined;
    const order =
      typeof item.order === 'number' && Number.isFinite(item.order)
        ? Math.max(0, Math.min(999, Math.round(item.order)))
        : i + 1;

    categories.push({
      id,
      name,
      subtitle,
      icon,
      parentId: parentId && parentId !== id ? parentId : undefined,
      order,
      isVisible: item.isVisible !== false,
    });
  }

  return categories.length > 0 ? categories.slice(0, 60) : null;
}

export function validateBrandsSchema(raw: unknown): BrandRecord[] | null {
  if (!Array.isArray(raw)) return null;
  const brands: BrandRecord[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.name !== 'string') {
      continue;
    }
    const id = sanitizeSlugId(item.id, 40);
    const name = sanitizePlainText(item.name, 60);
    if (!id || !name || seenIds.has(id)) continue;
    seenIds.add(id);

    const tagline =
      typeof item.tagline === 'string' ? sanitizePlainText(item.tagline, 100) : '';
    const specialty =
      typeof item.specialty === 'string' ? sanitizePlainText(item.specialty, 60) : '';
    const logo =
      typeof item.logo === 'string' && isSafeRenderableImageSrc(item.logo)
        ? item.logo.trim()
        : undefined;
    const order =
      typeof item.order === 'number' && Number.isFinite(item.order)
        ? Math.max(0, Math.min(999, Math.round(item.order)))
        : i + 1;

    brands.push({
      id,
      name,
      tagline,
      specialty,
      logo,
      order,
      isFeatured: item.isFeatured !== false,
      isVisible: item.isVisible !== false,
    });
  }

  return brands.length > 0 ? brands.slice(0, 60) : null;
}

export function validateSiteContentSchema(raw: unknown): SiteContentConfig | null {
  if (!isRecord(raw)) return null;

  const heroBanners: HeroBanner[] = [];
  if (Array.isArray(raw.heroBanners)) {
    raw.heroBanners.forEach((item, idx) => {
      if (!isRecord(item) || typeof item.id !== 'string' || typeof item.title !== 'string') return;
      const id = sanitizePlainText(item.id, 48);
      const title = sanitizePlainText(item.title, 120);
      if (!id || !title) return;
      const image =
        typeof item.image === 'string' && isSafeRenderableImageSrc(item.image)
          ? item.image.trim()
          : DEFAULT_SITE_CONTENT.heroBanners[0].image;
      const primaryCtaFilter: QuickFilterId =
        typeof item.primaryCtaFilter === 'string' &&
        VALID_QUICK_FILTERS.has(item.primaryCtaFilter as QuickFilterId)
          ? (item.primaryCtaFilter as QuickFilterId)
          : 'all';
      const secondaryCtaFilter: QuickFilterId =
        typeof item.secondaryCtaFilter === 'string' &&
        VALID_QUICK_FILTERS.has(item.secondaryCtaFilter as QuickFilterId)
          ? (item.secondaryCtaFilter as QuickFilterId)
          : 'bestsellers';

      heroBanners.push({
        id,
        kicker:
          typeof item.kicker === 'string'
            ? sanitizePlainText(item.kicker, 80)
            : 'الجمال الفاخر · أورا',
        title,
        subtitle:
          typeof item.subtitle === 'string' ? sanitizePlainText(item.subtitle, 300) : '',
        image,
        primaryCtaLabel:
          typeof item.primaryCtaLabel === 'string' && sanitizePlainText(item.primaryCtaLabel, 40)
            ? sanitizePlainText(item.primaryCtaLabel, 40)
            : 'تسوقي الآن',
        primaryCtaFilter,
        secondaryCtaLabel:
          typeof item.secondaryCtaLabel === 'string'
            ? sanitizePlainText(item.secondaryCtaLabel, 40)
            : '',
        secondaryCtaFilter,
        isVisible: item.isVisible !== false,
        order:
          typeof item.order === 'number' && Number.isFinite(item.order)
            ? Math.max(0, Math.round(item.order))
            : idx + 1,
      });
    });
  }

  const promoBanners: PromoBanner[] = [];
  if (Array.isArray(raw.promoBanners)) {
    raw.promoBanners.forEach((item, idx) => {
      if (!isRecord(item) || typeof item.id !== 'string' || typeof item.title !== 'string') return;
      const id = sanitizePlainText(item.id, 48);
      const title = sanitizePlainText(item.title, 120);
      if (!id || !title) return;
      const image =
        typeof item.image === 'string' && isSafeRenderableImageSrc(item.image)
          ? item.image.trim()
          : undefined;
      const targetFilter: QuickFilterId =
        typeof item.targetFilter === 'string' &&
        VALID_QUICK_FILTERS.has(item.targetFilter as QuickFilterId)
          ? (item.targetFilter as QuickFilterId)
          : 'offers';
      const targetCategory =
        typeof item.targetCategory === 'string' && sanitizeSlugId(item.targetCategory, 40)
          ? sanitizeSlugId(item.targetCategory, 40)
          : undefined;

      promoBanners.push({
        id,
        title,
        subtitle:
          typeof item.subtitle === 'string' ? sanitizePlainText(item.subtitle, 220) : '',
        image,
        ctaLabel:
          typeof item.ctaLabel === 'string' && sanitizePlainText(item.ctaLabel, 40)
            ? sanitizePlainText(item.ctaLabel, 40)
            : 'تصفحي العرض',
        targetFilter,
        targetCategory,
        isVisible: item.isVisible !== false,
        order:
          typeof item.order === 'number' && Number.isFinite(item.order)
            ? Math.max(0, Math.round(item.order))
            : idx + 1,
      });
    });
  }

  const rawFeatured = isRecord(raw.featuredSections) ? raw.featuredSections : {};
  const featuredSections: FeaturedSectionsConfig = {
    showCategories: rawFeatured.showCategories !== false,
    showOffersStrip: rawFeatured.showOffersStrip !== false,
    showBestSellers: rawFeatured.showBestSellers !== false,
    showBrands: rawFeatured.showBrands !== false,
    showCuratedEdits: rawFeatured.showCuratedEdits !== false,
    showBeautyJournal: rawFeatured.showBeautyJournal !== false,
    showReviewsSpotlight: rawFeatured.showReviewsSpotlight !== false,
    showFullCatalog: rawFeatured.showFullCatalog !== false,
  };

  const infoPages = { ...DEFAULT_SITE_CONTENT.infoPages } as Record<InfoPageId, InfoPageContent>;
  if (isRecord(raw.infoPages)) {
    for (const pageId of VALID_INFO_PAGE_IDS) {
      const candidate = raw.infoPages[pageId];
      if (!isRecord(candidate)) continue;
      const fallback = DEFAULT_SITE_CONTENT.infoPages[pageId];
      const sections = Array.isArray(candidate.sections)
        ? candidate.sections
            .filter((s): s is Record<string, unknown> => isRecord(s))
            .map((s) => ({
              heading:
                typeof s.heading === 'string' ? sanitizePlainText(s.heading, 120) : '',
              body: typeof s.body === 'string' ? sanitizePlainText(s.body, 800) : '',
            }))
            .filter((s) => s.heading.length > 0 && s.body.length > 0)
            .slice(0, 12)
        : fallback.sections;

      infoPages[pageId] = {
        kicker:
          typeof candidate.kicker === 'string' && sanitizePlainText(candidate.kicker, 60)
            ? sanitizePlainText(candidate.kicker, 60)
            : fallback.kicker,
        title:
          typeof candidate.title === 'string' && sanitizePlainText(candidate.title, 120)
            ? sanitizePlainText(candidate.title, 120)
            : fallback.title,
        intro:
          typeof candidate.intro === 'string' && sanitizePlainText(candidate.intro, 400)
            ? sanitizePlainText(candidate.intro, 400)
            : fallback.intro,
        sections: sections.length > 0 ? sections : fallback.sections,
      };
    }
  }

  return {
    heroBanners: heroBanners.length > 0 ? heroBanners.slice(0, 8) : DEFAULT_SITE_CONTENT.heroBanners,
    promoBanners: promoBanners.slice(0, 8),
    featuredSections,
    infoPages,
  };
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

    const category = sanitizeSlugId(item.category, 40) as ProductCategory;
    if (!category || category === 'all') continue;

    const subcategoryId =
      typeof item.subcategoryId === 'string' && sanitizeSlugId(item.subcategoryId, 40)
        ? sanitizeSlugId(item.subcategoryId, 40)
        : undefined;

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
      subcategoryId,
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
      typeof item.minSubtotal === 'number' &&
      Number.isFinite(item.minSubtotal) &&
      item.minSubtotal > 0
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
    const status: ReviewStatus =
      typeof item.status === 'string' && VALID_REVIEW_STATUSES.has(item.status as ReviewStatus)
        ? (item.status as ReviewStatus)
        : 'approved';
    const verifiedOrderId =
      typeof item.verifiedOrderId === 'string' && sanitizePlainText(item.verifiedOrderId, 32)
        ? sanitizePlainText(item.verifiedOrderId, 32)
        : undefined;
    // Verified purchase is only valid when tied to a verifiedOrderId
    const isVerifiedPurchase = Boolean(item.isVerifiedPurchase && verifiedOrderId);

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
      status,
      isVerifiedPurchase,
      verifiedOrderId,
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

  const tagline =
    typeof raw.tagline === 'string' && sanitizePlainText(raw.tagline, 260)
      ? sanitizePlainText(raw.tagline, 260)
      : DEFAULT_STORE_SETTINGS.tagline;

  const logo =
    typeof raw.logo === 'string' && isSafeRenderableImageSrc(raw.logo)
      ? raw.logo.trim()
      : undefined;

  const favicon =
    typeof raw.favicon === 'string' && isSafeRenderableImageSrc(raw.favicon)
      ? raw.favicon.trim()
      : undefined;

  const whatsappDigits =
    typeof raw.whatsappNumber === 'string' ? sanitizeDigitsOnly(raw.whatsappNumber, 15) : '';
  const whatsappNumber =
    whatsappDigits.length >= 10 ? whatsappDigits : DEFAULT_STORE_SETTINGS.whatsappNumber;

  const deliveryFees: Record<string, number> = { ...DEFAULT_STORE_SETTINGS.deliveryFees };
  if (isRecord(raw.deliveryFees)) {
    for (const [gov, fee] of Object.entries(raw.deliveryFees)) {
      const cleanGov = sanitizePlainText(gov, 40);
      if (cleanGov && typeof fee === 'number' && Number.isFinite(fee)) {
        deliveryFees[cleanGov] = Math.max(0, Math.min(500_000, Math.round(fee)));
      }
    }
  }

  const rawTheme = isRecord(raw.theme) ? raw.theme : {};
  const theme = {
    primaryColor:
      (typeof rawTheme.primaryColor === 'string' && sanitizeHexColor(rawTheme.primaryColor)) ||
      DEFAULT_THEME.primaryColor,
    primaryHoverColor:
      (typeof rawTheme.primaryHoverColor === 'string' &&
        sanitizeHexColor(rawTheme.primaryHoverColor)) ||
      DEFAULT_THEME.primaryHoverColor,
    secondaryColor:
      (typeof rawTheme.secondaryColor === 'string' && sanitizeHexColor(rawTheme.secondaryColor)) ||
      DEFAULT_THEME.secondaryColor,
    backgroundColor:
      (typeof rawTheme.backgroundColor === 'string' &&
        sanitizeHexColor(rawTheme.backgroundColor)) ||
      DEFAULT_THEME.backgroundColor,
    accentGoldColor:
      (typeof rawTheme.accentGoldColor === 'string' &&
        sanitizeHexColor(rawTheme.accentGoldColor)) ||
      DEFAULT_THEME.accentGoldColor,
  };

  const rawSocial = isRecord(raw.socialLinks) ? raw.socialLinks : {};
  const socialLinks = {
    instagram:
      typeof rawSocial.instagram === 'string' ? sanitizeSafeExternalUrl(rawSocial.instagram) : '',
    facebook:
      typeof rawSocial.facebook === 'string' ? sanitizeSafeExternalUrl(rawSocial.facebook) : '',
    tiktok: typeof rawSocial.tiktok === 'string' ? sanitizeSafeExternalUrl(rawSocial.tiktok) : '',
    snapchat:
      typeof rawSocial.snapchat === 'string' ? sanitizeSafeExternalUrl(rawSocial.snapchat) : '',
  };

  const rawContact = isRecord(raw.contact) ? raw.contact : {};
  const defaultContact = DEFAULT_STORE_SETTINGS.contact ?? {};
  const contact = {
    phone:
      typeof rawContact.phone === 'string'
        ? sanitizePlainText(rawContact.phone, 40)
        : defaultContact.phone,
    email:
      typeof rawContact.email === 'string'
        ? sanitizePlainText(rawContact.email, 100)
        : defaultContact.email,
    city:
      typeof rawContact.city === 'string'
        ? sanitizePlainText(rawContact.city, 80)
        : defaultContact.city,
    workingHours:
      typeof rawContact.workingHours === 'string'
        ? sanitizePlainText(rawContact.workingHours, 120)
        : defaultContact.workingHours,
  };

  const rawSeo = isRecord(raw.seo) ? raw.seo : {};
  const defaultSeo = DEFAULT_STORE_SETTINGS.seo!;
  const seo = {
    homeTitle:
      typeof rawSeo.homeTitle === 'string' && sanitizePlainText(rawSeo.homeTitle, 120)
        ? sanitizePlainText(rawSeo.homeTitle, 120)
        : defaultSeo.homeTitle,
    homeDescription:
      typeof rawSeo.homeDescription === 'string' && sanitizePlainText(rawSeo.homeDescription, 260)
        ? sanitizePlainText(rawSeo.homeDescription, 260)
        : defaultSeo.homeDescription,
  };

  return {
    storeName,
    tagline,
    logo,
    favicon,
    whatsappNumber,
    deliveryFees,
    theme,
    socialLinks,
    contact,
    seo,
  };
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
        productId:
          typeof entry.productId === 'string' ? sanitizePlainText(entry.productId, 64) : '',
        productName:
          typeof entry.productName === 'string' ? sanitizePlainText(entry.productName, 100) : '',
        variantLabel:
          typeof entry.variantLabel === 'string' ? sanitizePlainText(entry.variantLabel, 40) : '',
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
      promoCode:
        typeof item.promoCode === 'string' ? sanitizePlainText(item.promoCode, 24) : undefined,
      deliveryFee:
        typeof item.deliveryFee === 'number' && Number.isFinite(item.deliveryFee)
          ? Math.max(0, Math.round(item.deliveryFee))
          : 0,
      total:
        typeof item.total === 'number' && Number.isFinite(item.total)
          ? Math.max(0, Math.round(item.total))
          : 0,
      status,
      stockDeducted: typeof item.stockDeducted === 'boolean' ? item.stockDeducted : true,
      stockRestored:
        typeof item.stockRestored === 'boolean'
          ? item.stockRestored
          : status === 'ملغي',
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

export function loadCategories(): CategoryRecord[] {
  const parsed = readLocalRaw(STORAGE_KEYS.categories);
  const validated = validateCategoriesSchema(parsed);
  if (validated) return validated;
  writeLocalSafe(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
  return DEFAULT_CATEGORIES;
}

export function saveCategories(categories: CategoryRecord[]): void {
  writeLocalSafe(STORAGE_KEYS.categories, categories);
}

export function loadBrands(): BrandRecord[] {
  const parsed = readLocalRaw(STORAGE_KEYS.brands);
  const validated = validateBrandsSchema(parsed);
  if (validated) return validated;
  writeLocalSafe(STORAGE_KEYS.brands, DEFAULT_BRANDS);
  return DEFAULT_BRANDS;
}

export function saveBrands(brands: BrandRecord[]): void {
  writeLocalSafe(STORAGE_KEYS.brands, brands);
}

export function loadSiteContent(): SiteContentConfig {
  const parsed = readLocalRaw(STORAGE_KEYS.siteContent);
  const validated = validateSiteContentSchema(parsed);
  if (validated) return validated;
  writeLocalSafe(STORAGE_KEYS.siteContent, DEFAULT_SITE_CONTENT);
  return DEFAULT_SITE_CONTENT;
}

export function saveSiteContent(content: SiteContentConfig): void {
  writeLocalSafe(STORAGE_KEYS.siteContent, content);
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

export function clearAdminSession(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEYS.adminSession);
  } catch {
    // Ignore storage errors
  }
}

const LEGACY_CUSTOMER_PROFILE_KEY = 'aura_customer_profile_v1';

/**
 * Removes any legacy browser-only customer profile preference without touching
 * historical orders or any store/admin records.
 */
export function clearLegacyCustomerProfile(): void {
  try {
    window.localStorage.removeItem(LEGACY_CUSTOMER_PROFILE_KEY);
  } catch {
    // Ignore storage errors
  }
}
