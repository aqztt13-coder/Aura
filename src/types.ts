export type BuiltinCategoryId =
  | 'perfumes'
  | 'skincare'
  | 'haircare'
  | 'makeup'
  | 'gifts';

export type CategoryId = 'all' | string;
export type ProductCategory = string;

export type CategoryIconName =
  | 'sparkles'
  | 'spray'
  | 'droplets'
  | 'wind'
  | 'palette'
  | 'gift'
  | 'heart'
  | 'star';

export interface CategoryRecord {
  id: string;
  name: string;
  subtitle: string;
  icon: CategoryIconName;
  parentId?: string;
  order: number;
  isVisible: boolean;
}

export interface BrandRecord {
  id: string;
  name: string;
  tagline: string;
  specialty: string;
  logo?: string;
  order: number;
  isFeatured: boolean;
  isVisible: boolean;
}

export type QuickFilterId = 'all' | 'bestsellers' | 'newest' | 'offers' | 'gifts';

export type SkinHairType =
  | 'جميع أنواع البشرة'
  | 'بشرة جافة'
  | 'بشرة دهنية'
  | 'بشرة مختلطة'
  | 'بشرة حساسة'
  | 'جميع أنواع الشعر'
  | 'شعر جاف وتالف'
  | 'شعر دهني وخفيف';

export type BeautyConcern =
  | 'ترطيب عميق'
  | 'إشراقة وتوحيد اللون'
  | 'تهدئة البشرة'
  | 'ثبات يومي'
  | 'تقوية وتكثيف'
  | 'تنعيم ولمعان'
  | 'إطلالة طبيعية';

export interface ProductVariant {
  label: string;
  colorHex?: string;
  priceDelta?: number;
}

export interface FragranceNotes {
  top: string;
  heart: string;
  base: string;
}

export interface KeyIngredients {
  first: string;
  second: string;
  third: string;
}

export interface Product {
  id: string;
  sku?: string;
  name: string;
  brand: string;
  category: ProductCategory;
  subcategoryId?: string;
  price: number;
  oldPrice?: number;
  images: string[];
  description: string;
  variants: ProductVariant[];
  detailsType: 'notes' | 'ingredients';
  fragranceNotes?: FragranceNotes;
  keyIngredients?: KeyIngredients;
  usageMethod?: string;
  auraTip?: string;
  skinTypes?: SkinHairType[];
  concerns?: BeautyConcern[];
  stockQuantity: number;
  expiryDate?: string; // YYYY-MM-DD
  isBestseller: boolean;
  inStock: boolean;
  isNew?: boolean;
  isGiftSuitable?: boolean;
}

export type ReviewStatus = 'approved' | 'pending' | 'hidden';

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number; // 1..5
  skinOrHairType?: string;
  comment: string;
  createdAt: string;
  status?: ReviewStatus; // defaults to 'approved' for existing records
  isVerifiedPurchase?: boolean; // strictly derived from matching a real non-cancelled order
  verifiedOrderId?: string;
}

export interface PromoCoupon {
  code: string;
  discountRate: number; // e.g., 0.1 for 10%
  minSubtotal?: number;
  label: string;
  isActive: boolean;
  expiresAt?: string; // YYYY-MM-DD
}

export interface CartItem {
  productId: string;
  variantLabel: string;
  quantity: number;
}

export type OrderStatus = 'قيد الانتظار' | 'تم التجهيز' | 'تم التوصيل' | 'ملغي';

export interface OrderItemSummary {
  productId: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  governorate: string;
  address: string;
  notes?: string;
  items: OrderItemSummary[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  stockDeducted?: boolean;
  stockRestored?: boolean;
}

export interface CustomerSummary {
  phone: string;
  name: string;
  governorate: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export interface StoreThemeSettings {
  primaryColor: string;
  primaryHoverColor: string;
  secondaryColor: string;
  backgroundColor: string;
  accentGoldColor: string;
}

export interface StoreSocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  snapchat?: string;
}

export interface StoreContactInfo {
  phone?: string;
  email?: string;
  city?: string;
  workingHours?: string;
}

export interface StoreSeoSettings {
  homeTitle: string;
  homeDescription: string;
}

export interface StoreSettings {
  storeName: string;
  tagline?: string;
  logo?: string;
  favicon?: string;
  whatsappNumber: string;
  deliveryFees: Record<string, number>;
  theme?: StoreThemeSettings;
  socialLinks?: StoreSocialLinks;
  contact?: StoreContactInfo;
  seo?: StoreSeoSettings;
}

export interface OfferNotification {
  id: string;
  title: string;
  description: string;
  code?: string;
  dateLabel: string;
}

export interface HeroBanner {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  image: string;
  primaryCtaLabel: string;
  primaryCtaFilter: QuickFilterId;
  secondaryCtaLabel: string;
  secondaryCtaFilter: QuickFilterId;
  isVisible: boolean;
  order: number;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  image?: string;
  ctaLabel: string;
  targetFilter: QuickFilterId;
  targetCategory?: CategoryId;
  isVisible: boolean;
  order: number;
}

export interface FeaturedSectionsConfig {
  showCategories: boolean;
  showOffersStrip: boolean;
  showBestSellers: boolean;
  showBrands: boolean;
  showCuratedEdits: boolean;
  showBeautyJournal: boolean;
  showReviewsSpotlight: boolean;
  showFullCatalog: boolean;
}

export interface InfoPageSection {
  heading: string;
  body: string;
}

export interface InfoPageContent {
  kicker: string;
  title: string;
  intro: string;
  sections: InfoPageSection[];
}

export type InfoPageId = 'about' | 'shipping' | 'returns' | 'faq' | 'privacy';

export interface SiteContentConfig {
  heroBanners: HeroBanner[];
  promoBanners: PromoBanner[];
  featuredSections: FeaturedSectionsConfig;
  infoPages: Record<InfoPageId, InfoPageContent>;
}

export interface EditorialArticle {
  id: string;
  categoryLabel: string;
  title: string;
  excerpt: string;
  readTime: string;
  steps: string[];
  recommendedProductIds: string[];
}

export interface StoreDataSnapshot {
  products: Product[];
  categories: CategoryRecord[];
  brands: BrandRecord[];
  orders: Order[];
  settings: StoreSettings;
  siteContent: SiteContentConfig;
  coupons: PromoCoupon[];
  offers: OfferNotification[];
  reviews: ProductReview[];
}

export interface StoreBackupPayload {
  formatVersion: 1;
  app: 'AURA';
  exportedAt: string;
  data: StoreDataSnapshot;
}

export interface BackupPreviewSummary {
  formatVersion: number;
  exportedAt: string;
  productsCount: number;
  categoriesCount: number;
  brandsCount: number;
  ordersCount: number;
  couponsCount: number;
  offersCount: number;
  reviewsCount: number;
  storeName: string;
  embeddedImagesCount: number;
}

export type AppView = 'home' | 'explore' | 'wishlist' | 'cart' | 'track-order' | 'admin';

export type SortOption =
  | 'featured'
  | 'bestsellers'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'rating';
