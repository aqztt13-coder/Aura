import React, { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  CartItem,
  Order,
  Product,
  PromoCoupon,
  StoreSettings,
} from '../types';
import {
  isSafeRenderableImageSrc,
  sanitizeLiveInput,
  sanitizePlainText,
  sanitizePromoCodeInput,
} from '../utils/security';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderTrackUrl,
  buildWhatsAppUrl,
  calculateCartTotals,
  CheckoutValidationErrors,
  formatIQD,
  generateUniqueOrderId,
  validateCartStockAvailability,
  validateCheckoutForm,
} from '../utils/storeLogic';

interface CartCheckoutViewProps {
  cart: CartItem[];
  products: Product[];
  existingOrders: Order[];
  coupons: PromoCoupon[];
  settings: StoreSettings;
  onUpdateQuantity: (productId: string, variantLabel: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantLabel: string) => void;
  onCreateOrder: (order: Order) => void;
  onExplore: () => void;
  onTrackOrder: (orderId: string, phone: string) => void;
}

export const CartCheckoutView: React.FC<CartCheckoutViewProps> = ({
  cart,
  products,
  existingOrders,
  coupons,
  settings,
  onUpdateQuantity,
  onRemoveItem,
  onCreateOrder,
  onExplore,
  onTrackOrder,
}) => {
  const governorates = Object.keys(settings.deliveryFees);
  const defaultGov = governorates[0] ?? 'بغداد';

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [governorate, setGovernorate] = useState(defaultGov);
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<CheckoutValidationErrors & { area?: string }>({});
  const [stockErrors, setStockErrors] = useState<string[]>([]);
  const [completedOrder, setCompletedOrder] = useState<{
    order: Order;
    whatsappUrl: string;
    trackUrl: string;
  } | null>(null);

  const deliveryFee = settings.deliveryFees[governorate] ?? 5000;
  const totals = calculateCartTotals(cart, products, appliedPromo, deliveryFee, coupons);
  const activeCouponsHint = coupons.filter((c) => c.isActive).slice(0, 2);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedPromo(sanitizePromoCodeInput(promoInput));
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (totals.resolvedItems.length === 0) return;

    const stockCheck = validateCartStockAvailability(cart, products);
    if (!stockCheck.valid) {
      setStockErrors(stockCheck.errors);
      return;
    }
    setStockErrors([]);

    const cleanName = sanitizePlainText(customerName, 80);
    const cleanPhone = sanitizePlainText(customerPhone, 20);
    const cleanArea = sanitizePlainText(area, 60);
    const cleanAddress = sanitizePlainText(address, 150);
    const fullDeliveryAddress = cleanArea
      ? sanitizePlainText(`${cleanArea} — ${cleanAddress}`, 200)
      : cleanAddress;
    const cleanNotes = sanitizePlainText(notes, 200);

    const validationErrors: CheckoutValidationErrors & { area?: string } = validateCheckoutForm({
      customerName: cleanName,
      customerPhone: cleanPhone,
      governorate,
      address: fullDeliveryAddress,
    });
    if (cleanArea.length < 2) {
      validationErrors.area = 'يرجى كتابة اسم المنطقة أو الحي لتسهيل التوصيل.';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const orderId = generateUniqueOrderId(existingOrders);
    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: cleanName,
      customerPhone: cleanPhone,
      governorate,
      address: fullDeliveryAddress,
      notes: cleanNotes || undefined,
      items: totals.resolvedItems.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      promoCode: totals.appliedPromoCode ?? undefined,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      status: 'قيد الانتظار',
      stockDeducted: true,
      stockRestored: false,
    };

    const message = buildWhatsAppOrderMessage(newOrder, settings.storeName);
    const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, message);
    const trackUrl = buildWhatsAppOrderTrackUrl(
      settings.whatsappNumber,
      settings.storeName,
      newOrder.id
    );

    onCreateOrder(newOrder);
    setCompletedOrder({ order: newOrder, whatsappUrl, trackUrl });
  };

  if (completedOrder) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB] p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p
            dir="ltr"
            className="font-editorial mt-4 text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
          >
            ORDER CONFIRMED
          </p>
          <h1 className="font-heading mt-1 text-2xl font-extrabold text-[#26171C]">
            تم استلام طلبكِ بكل عناية
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6F5B61]">
            رقم الطلب{' '}
            <span dir="ltr" className="font-mono font-bold text-[#5B1B2E]">
              #{completedOrder.order.id}
            </span>{' '}
            — اضغطي على الزر أدناه لإرسال ملخص الطلب إلى واتساب أورا لتأكيد التوصيل فوراً.
          </p>

          <div className="mt-6 space-y-2.5 rounded-2xl border border-[#E9DFD6] bg-[#FAF6F2] p-5 text-right text-sm">
            <div className="flex justify-between">
              <span className="text-[#6F5B61]">الاسم</span>
              <span className="font-bold text-[#26171C]">
                {completedOrder.order.customerName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6F5B61]">المحافظة</span>
              <span className="font-bold text-[#26171C]">
                {completedOrder.order.governorate}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6F5B61]">طريقة الدفع</span>
              <span className="font-bold text-[#26171C]">الدفع عند الاستلام</span>
            </div>
            <div className="flex justify-between border-t border-[#E9DFD6] pt-2.5">
              <span className="font-bold text-[#26171C]">المبلغ النهائي</span>
              <span className="font-label text-base font-extrabold text-[#5B1B2E] tabular-nums">
                {formatIQD(completedOrder.order.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={completedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
            >
              <MessageCircle className="h-5 w-5" />
              <span>إرسال الطلب عبر واتساب</span>
            </a>

            <button
              type="button"
              onClick={() =>
                onTrackOrder(completedOrder.order.id, completedOrder.order.customerPhone)
              }
              className="font-label inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-5 py-3 text-sm font-bold text-[#5B1B2E] transition-colors hover:bg-[#F6EAEB]"
            >
              <Package className="h-4 w-4" />
              <span>تتبع طلبي</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCompletedOrder(null);
                onExplore();
              }}
              className="font-label min-h-[48px] rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-5 py-3 text-sm font-bold text-[#26171C] transition-colors hover:bg-[#FAF6F2]"
            >
              متابعة التسوق
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (totals.resolvedItems.length === 0) {
    return (
      <div className="space-y-8 pb-10">
        <div className="border-b border-[#E9DFD6] pb-5">
          <p
            dir="ltr"
            className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
          >
            SHOPPING BAG
          </p>
          <h1 className="font-heading mt-1 text-2xl font-extrabold text-[#26171C] sm:text-3xl">
            حقيبة التسوق
          </h1>
        </div>

        <div className="rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB] p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F6EAEB] text-[#5B1B2E]">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="font-heading mt-5 text-lg font-extrabold text-[#26171C]">
            حقيبة التسوق فارغة حالياً
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#6F5B61]">
            اكتشفي عطور أورا ومستحضرات العناية بالبشرة والشعر وأضيفي ما يناسب روتينكِ اليومي.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="font-label mt-6 rounded-xl bg-[#5B1B2E] px-7 py-3 text-sm font-bold text-[#FAF6F2] transition-colors hover:bg-[#431220]"
          >
            تصفحي التشكيلة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="border-b border-[#E9DFD6] pb-5">
        <p
          dir="ltr"
          className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
        >
          GUEST CHECKOUT · BAG
        </p>
        <h1 className="font-heading mt-1 text-2xl font-extrabold text-[#26171C] sm:text-3xl">
          حقيبة التسوق وإتمام الطلب
        </h1>
        <p className="font-label mt-1 text-sm text-[#6F5B61]">
          {totals.itemCount} منتجات مختارة · إتمام سريع دون الحاجة للتسجيل · الدفع عند الاستلام
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Right Column: Bag Items + Promo Code */}
        <div className="space-y-4 lg:col-span-7">
          {totals.resolvedItems.map((item) => {
            const safeImg =
              item.image && isSafeRenderableImageSrc(item.image) ? item.image : '';
            const productObj = products.find((p) => p.id === item.productId);
            const totalForProductInCart = totals.resolvedItems
              .filter((r) => r.productId === item.productId)
              .reduce((sum, r) => sum + r.quantity, 0);
            const isAtMaxStock =
              !item.inStock || totalForProductInCart >= item.availableStock;
            const exceedsStock =
              !item.inStock || totalForProductInCart > item.availableStock;
            return (
              <div
                key={`${item.productId}-${item.variantLabel}`}
                className="flex gap-4 rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] p-4"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F5EEE6]">
                  {safeImg && (
                    <img
                      src={safeImg}
                      alt={item.productName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {productObj && (
                        <p className="font-label text-[11px] font-bold text-[#6F5B61]">
                          {productObj.brand}
                        </p>
                      )}
                      <h3 className="font-heading text-sm font-extrabold text-[#26171C] sm:text-base">
                        {item.productName}
                      </h3>
                      <p className="font-label mt-0.5 text-xs text-[#6F5B61]">
                        الخيار:{' '}
                        <span className="font-bold text-[#5B1B2E]">
                          {item.variantLabel}
                        </span>
                      </p>
                      {exceedsStock ? (
                        <p className="mt-1 text-[11px] font-bold text-[#9B2C3E]">
                          {!item.inStock || item.availableStock <= 0
                            ? 'نفد هذا المنتج من المخزون — يرجى حذفه لإتمام الطلب.'
                            : `الكمية المتوفرة حالياً: ${item.availableStock} فقط.`}
                        </p>
                      ) : item.availableStock <= 5 ? (
                        <p className="mt-1 text-[11px] font-semibold text-amber-700">
                          المتوفر بالمخزون: {item.availableStock} قطع
                        </p>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.variantLabel)}
                      aria-label={`حذف ${item.productName}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6F5B61] transition-colors hover:bg-rose-50 hover:text-[#9B2C3E]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex items-center rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(
                            item.productId,
                            item.variantLabel,
                            item.quantity - 1
                          )
                        }
                        aria-label="تقليل الكمية"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#26171C] hover:bg-[#F6EAEB]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-label w-8 text-center text-xs font-extrabold text-[#26171C] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isAtMaxStock}
                        onClick={() =>
                          onUpdateQuantity(
                            item.productId,
                            item.variantLabel,
                            item.quantity + 1
                          )
                        }
                        aria-label="زيادة الكمية"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#26171C] hover:bg-[#F6EAEB] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="font-label text-sm font-extrabold text-[#5B1B2E] tabular-nums sm:text-base">
                      {formatIQD(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Promo Code Card */}
          <form
            onSubmit={handleApplyPromo}
            className="rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] p-5"
          >
            <label
              htmlFor="promo-code-input"
              className="font-heading flex items-center gap-2 text-sm font-extrabold text-[#26171C]"
            >
              <Tag className="h-4 w-4 text-[#C6A472]" />
              <span>هل لديكِ كود خصم من أورا؟</span>
            </label>
            <div className="mt-3 flex gap-2">
              <input
                id="promo-code-input"
                type="text"
                value={promoInput}
                maxLength={24}
                onChange={(e) => setPromoInput(sanitizePromoCodeInput(e.target.value))}
                placeholder="أدخلي الكود (مثال: WELCOME10)"
                className="h-11 flex-1 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-sm text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
              />
              <button
                type="submit"
                className="font-label rounded-xl bg-[#2A1219] px-5 text-xs font-bold text-[#FAF6F2] transition-colors hover:bg-[#5B1B2E] whitespace-nowrap shrink-0"
              >
                تطبيق الكود
              </button>
            </div>
            {totals.promoError && (
              <p className="mt-2 text-xs font-semibold text-[#9B2C3E]">
                {totals.promoError}
              </p>
            )}
            {totals.appliedPromoCode && (
              <p className="mt-2 text-xs font-bold text-emerald-700">
                تم تفعيل الكود {totals.appliedPromoCode} بنجاح!
              </p>
            )}
            {activeCouponsHint.length > 0 && !totals.appliedPromoCode && (
              <p className="font-label mt-2 text-[11px] text-[#6F5B61]">
                أكواد متوفرة حالياً:{' '}
                {activeCouponsHint.map((c) => c.code).join(' · ')}
              </p>
            )}
          </form>
        </div>

        {/* Left Column: Customer Delivery Form + Order Summary */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmitOrder}
            noValidate
            className="space-y-5 rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB] p-6"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E9DFD6] pb-4">
              <Truck className="h-5 w-5 text-[#5B1B2E]" />
              <div>
                <h2 className="font-heading text-base font-extrabold text-[#26171C]">
                  تفاصيل التوصيل والدفع عند الاستلام
                </h2>
                <p className="text-[11px] text-[#6F5B61]">
                  توصيل آمن ومغلف بعناية لجميع المحافظات العراقية
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="font-label mb-1 block text-xs font-bold text-[#26171C]">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  value={customerName}
                  maxLength={80}
                  onChange={(e) =>
                    setCustomerName(sanitizeLiveInput(e.target.value, 80))
                  }
                  placeholder="الاسم الثلاثي أو الثنائي"
                  className="h-11 w-full rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-sm text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs font-semibold text-[#9B2C3E]">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label className="font-label mb-1 block text-xs font-bold text-[#26171C]">
                  رقم الهاتف (واتساب / اتصال) *
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={customerPhone}
                  maxLength={20}
                  onChange={(e) =>
                    setCustomerPhone(sanitizeLiveInput(e.target.value, 20))
                  }
                  placeholder="0770 123 4567"
                  className="h-11 w-full rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-right text-sm text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-xs font-semibold text-[#9B2C3E]">
                    {errors.customerPhone}
                  </p>
                )}
              </div>

              <div>
                <label className="font-label mb-1 block text-xs font-bold text-[#26171C]">
                  المحافظة العراقية *
                </label>
                <select
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-sm text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
                >
                  {governorates.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov} — التوصيل {formatIQD(settings.deliveryFees[gov])}
                    </option>
                  ))}
                </select>
                {errors.governorate && (
                  <p className="mt-1 text-xs font-semibold text-[#9B2C3E]">
                    {errors.governorate}
                  </p>
                )}
              </div>

              <div>
                <label className="font-label mb-1 block text-xs font-bold text-[#26171C]">
                  المنطقة / الحي *
                </label>
                <input
                  type="text"
                  value={area}
                  maxLength={60}
                  onChange={(e) => setArea(sanitizeLiveInput(e.target.value, 60))}
                  placeholder="مثال: المنصور، الكرادة، العشار..."
                  className="h-11 w-full rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-sm text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
                />
                {errors.area && (
                  <p className="mt-1 text-xs font-semibold text-[#9B2C3E]">
                    {errors.area}
                  </p>
                )}
              </div>

              <div>
                <label className="font-label mb-1 block text-xs font-bold text-[#26171C]">
                  العنوان التفصيلي وأقرب نقطة دالة *
                </label>
                <textarea
                  rows={2}
                  value={address}
                  maxLength={150}
                  onChange={(e) =>
                    setAddress(sanitizeLiveInput(e.target.value, 150))
                  }
                  placeholder="مثال: شارع الأميرات، قرب ساحة اللقاء، بناية رقم..."
                  className="w-full rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-3 text-sm text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
                />
                {errors.address && (
                  <p className="mt-1 text-xs font-semibold text-[#9B2C3E]">
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label className="font-label mb-1 block text-xs font-bold text-[#26171C]">
                  ملاحظات إضافية أو رسالة إهداء (اختياري)
                </label>
                <input
                  type="text"
                  value={notes}
                  maxLength={200}
                  onChange={(e) => setNotes(sanitizeLiveInput(e.target.value, 200))}
                  placeholder="مثال: تغليف هدية مع بطاقة باسم..."
                  className="h-11 w-full rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-sm text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
                />
              </div>
            </div>

            {/* Summary Breakdown */}
            <div className="space-y-2.5 rounded-2xl border border-[#E9DFD6] bg-[#FAF6F2] p-4 text-sm">
              <div className="flex justify-between text-[#6F5B61]">
                <span>مجموع المنتجات</span>
                <span className="font-label font-bold text-[#26171C] tabular-nums">
                  {formatIQD(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>خصم الكود ({totals.appliedPromoCode})</span>
                  <span className="font-label font-bold tabular-nums">
                    - {formatIQD(totals.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#6F5B61]">
                <span>أجور التوصيل ({governorate})</span>
                <span className="font-label font-bold text-[#26171C] tabular-nums">
                  {formatIQD(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E9DFD6] pt-3">
                <span className="font-heading text-base font-extrabold text-[#26171C]">
                  الإجمالي عند الاستلام
                </span>
                <span className="font-label text-lg font-extrabold text-[#5B1B2E] tabular-nums">
                  {formatIQD(totals.total)}
                </span>
              </div>
            </div>

            {stockErrors.length > 0 && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-bold text-[#9B2C3E] space-y-1"
              >
                {stockErrors.map((msg, idx) => (
                  <p key={idx}>• {msg}</p>
                ))}
              </div>
            )}

            <button
              type="submit"
              className="font-label flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#5B1B2E] px-6 text-sm font-bold text-[#FAF6F2] transition-all hover:bg-[#431220] active:scale-[0.99]"
            >
              <MessageCircle className="h-5 w-5 text-[#EFE5D4]" />
              <span>تأكيد الطلب وإرساله عبر واتساب</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
