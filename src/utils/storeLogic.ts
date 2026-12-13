import {
  CartItem,
  CategoryId,
  Order,
  OrderItemSummary,
  Product,
  ProductCategory,
  QuickFilterId,
  SortOption,
} from '../types';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  all: 'الكل',
  perfumes: 'عطور ناعمة',
  skincare: 'عناية بالبشرة',
  makeup: 'مكياج يومي',
  gifts: 'مجموعات الدلال والهدايا',
};

export const PRODUCT_CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'perfumes', label: 'عطور ناعمة' },
  { id: 'skincare', label: 'عناية بالبشرة' },
  { id: 'makeup', label: 'مكياج يومي' },
  { id: 'gifts', label: 'مجموعات الدلال والهدايا' },
];

export const QUICK_FILTERS: { id: QuickFilterId; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'bestsellers', label: 'الأكثر طلباً' },
  { id: 'newest', label: 'وصل حديثاً' },
  { id: 'gifts', label: 'مناسب للهدايا' },
];

export const PROMO_CODES: Record<string, { discountRate: number; minSubtotal?: number; label: string }> = {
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

export interface ProductFilterOptions {
  category?: CategoryId;
  quickFilter?: QuickFilterId;
  searchQuery?: string;
  brand?: string;
  onlyBestsellers?: boolean;
  sortBy?: SortOption;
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
    onlyBestsellers = false,
    sortBy = 'featured',
  } = options;

  const normalizedQuery = normalizeArabic(searchQuery);

  const filtered = products.filter((product) => {
    if (category !== 'all' && product.category !== category) {
      return false;
    }
    if (brand !== 'all' && product.brand !== brand) {
      return false;
    }
    if (onlyBestsellers && !product.isBestseller) {
      return false;
    }
    if (quickFilter === 'bestsellers' && !product.isBestseller) {
      return false;
    }
    if (quickFilter === 'newest' && !product.isNew) {
      return false;
    }
    if (quickFilter === 'gifts' && !(product.isGiftSuitable || product.category === 'gifts')) {
      return false;
    }
    if (normalizedQuery) {
      const searchable = normalizeArabic(
        `${product.name} ${product.brand} ${product.description} ${CATEGORY_LABELS[product.category]}`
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
  deliveryFee: number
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
      inStock: product.inStock,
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
    const promo = PROMO_CODES[normalizedPromo];
    if (!promo) {
      promoError = 'هذا الرمز غير مفعّل حالياً، جرّبي WELCOME10 لخصم 10% بكل محبة.';
    } else if (promo.minSubtotal && subtotal < promo.minSubtotal) {
      promoError = `هذا الرمز يعمل للطلبات بقيمة ${formatIQD(promo.minSubtotal)} أو أكثر.`;
    } else if (subtotal > 0) {
      discount = Math.round(subtotal * promo.discountRate);
      appliedPromoCode = normalizedPromo;
      appliedPromoLabel = promo.label;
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
