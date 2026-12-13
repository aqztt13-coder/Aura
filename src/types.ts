export type CategoryId =
  | 'all'
  | 'perfumes'
  | 'skincare'
  | 'makeup'
  | 'gifts';

export type ProductCategory = Exclude<CategoryId, 'all'>;

export type QuickFilterId = 'all' | 'bestsellers' | 'newest' | 'gifts';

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
  isBestseller: boolean;
  inStock: boolean;
  isNew?: boolean;
  isGiftSuitable?: boolean;
}

export interface CartItem {
  productId: string;
  variantLabel: string;
  quantity: number;
}

export type OrderStatus = 'قيد الانتظار' | 'تم التجهيز' | 'تم التوصيل';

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

export type AppView = 'home' | 'explore' | 'wishlist' | 'cart' | 'admin';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';
