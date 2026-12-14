export type CategoryId =
  | 'all'
  | 'perfumes'
  | 'skincare'
  | 'haircare'
  | 'makeup'
  | 'gifts';

export type ProductCategory = Exclude<CategoryId, 'all'>;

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

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number; // 1..5
  skinOrHairType?: string;
  comment: string;
  createdAt: string;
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
}

export interface CustomerSummary {
  phone: string;
  name: string;
  governorate: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  deliveryFees: Record<string, number>;
}

export interface OfferNotification {
  id: string;
  title: string;
  description: string;
  code?: string;
  dateLabel: string;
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

export type InfoPageId = 'about' | 'shipping' | 'returns' | 'faq' | 'privacy';

export type AppView = 'home' | 'explore' | 'wishlist' | 'cart' | 'track-order' | 'admin';

export type SortOption =
  | 'featured'
  | 'bestsellers'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'rating';
