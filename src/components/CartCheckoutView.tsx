import React, { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { CartItem, Order, Product, PromoCoupon, StoreSettings } from '../types';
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
  validateCheckoutForm,
} from '../utils/storeLogic';

interface CartCheckoutViewProps {
  cart: CartItem[];
  products: Product[];
  coupons: PromoCoupon[];
  settings: StoreSettings;
  onUpdateQuantity: (productId: string, variantLabel: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantLabel: string) => void;
  onCreateOrder: (order: Order) => void;
  onExplore: () => void;
}

export const CartCheckoutView: React.FC<CartCheckoutViewProps> = ({
  cart,
  products,
  coupons,
  settings,
  onUpdateQuantity,
  onRemoveItem,
  onCreateOrder,
  onExplore,
}) => {
  const governorates = Object.keys(settings.deliveryFees);
  const [governorate, setGovernorate] = useState<string>(governorates[0] ?? 'بغداد');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoInput, setAppliedPromoInput] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order: Order;
    whatsappUrl: string;
    trackUrl: string;
  } | null>(null);

  const deliveryFee = settings.deliveryFees[governorate] ?? 5000;
  const totals = calculateCartTotals(cart, products, appliedPromoInput, deliveryFee, coupons);
  const activeCouponHints = coupons
    .filter((c) => c.isActive)
    .map((c) => c.code)
    .slice(0, 3);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedPromoInput(promoInput.trim());
  };

  const handleClearPromo = () => {
    setPromoInput('');
    setAppliedPromoInput('');
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm({
      customerName,
      customerPhone,
      governorate,
      address,
      notes,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || totals.resolvedItems.length === 0) {
      return;
    }

    const orderId = `AU-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: sanitizePlainText(customerName, 80),
      customerPhone: sanitizePlainText(customerPhone, 20),
      governorate: sanitizePlainText(governorate, 40),
      address: sanitizePlainText(address, 200),
      notes: sanitizePlainText(notes, 200) || undefined,
      items: totals.resolvedItems.map(({ productId, productName, variantLabel, quantity, unitPrice }) => ({
        productId,
        productName,
        variantLabel,
        quantity,
        unitPrice,
      })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      promoCode: totals.appliedPromoCode ?? undefined,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      status: 'قيد الانتظار',
    };

    const message = buildWhatsAppOrderMessage(newOrder, settings.storeName);
    const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, message);
    const trackUrl = buildWhatsAppOrderTrackUrl(
      settings.whatsappNumber,
      settings.storeName,
      newOrder.id
    );

    onCreateOrder(newOrder);
    setConfirmedOrder({ order: newOrder, whatsappUrl, trackUrl });

    if (whatsappUrl.startsWith('https://wa.me/')) {
      const anchor = document.createElement('a');
      anchor.href = whatsappUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    }
  };

  if (confirmedOrder) {
    const { order, whatsappUrl, trackUrl } = confirmedOrder;
    return (
      <div className="mx-auto max-w-2xl py-6">
        <div className="rounded-3xl border border-[#EAE4DC] bg-white p-6 shadow-sm sm:p-9">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F4EFF8] text-[#8B6BB1]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="font-heading mt-4 text-xl font-extrabold text-[#2D2338] sm:text-2xl">
              سعدنا بطلبكِ.. تم تسجيله بنجاح
            </h1>
            <p className="mt-1.5 text-sm text-[#6C5F7A]">
              رقم الطلب:{' '}
              <span className="font-label font-extrabold text-[#8B6BB1] tabular-nums">
                #{order.id}
              </span>{' '}
              · الدفع عند الاستلام
            </p>
          </div>

          <div className="mt-6 space-y-3 rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] p-5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#6C5F7A]">الاسم:</span>
              <span className="font-bold text-[#2D2338]">{order.customerName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#6C5F7A]">العنوان:</span>
              <span className="text-left font-bold text-[#2D2338]">
                {order.governorate} — {order.address}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#EAE4DC] pt-3">
              <span className="font-bold text-[#2D2338]">المبلغ الإجمالي:</span>
              <span className="font-label text-base font-extrabold text-[#8B6BB1] tabular-nums">
                {formatIQD(order.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#8B6BB1] px-5 py-3.5 text-sm font-bold text-white transition-all hover:bg-[#74559A] active:scale-[0.98]"
            >
              <MessageCircle className="h-5 w-5" />
              <span>أرسلي الطلب عبر واتساب</span>
            </a>
            <a
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label flex items-center justify-center gap-1.5 rounded-2xl border border-[#EAE4DC] bg-[#F4EFF8] px-4 py-3.5 text-xs font-bold text-[#8B6BB1] transition-colors hover:bg-[#EAE1F3]"
            >
              <span>متابعة حالة الطلب</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                onExplore();
              }}
              className="font-label rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] px-5 py-3.5 text-sm font-bold text-[#2D2338] transition-colors hover:bg-[#F4EFF8]"
            >
              العودة للتسوق
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (totals.resolvedItems.length === 0) {
    return (
      <div className="space-y-7 pb-10">
        <div className="border-b border-[#EAE4DC] pb-5">
          <h1 className="font-heading text-2xl font-extrabold text-[#2D2338] sm:text-3xl">
            سلة مشترياتكِ
          </h1>
        </div>

        <div className="rounded-3xl border border-[#EAE4DC] bg-white px-6 py-16 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F4EFF8] text-[#8B6BB1]">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="font-heading mt-4 text-lg font-extrabold text-[#2D2338]">
            سلتكِ فارغة الآن
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6C5F7A]">
            خذي وقتكِ في اختيار عطركِ الهادي أو روتين العناية الذي يناسبكِ، ونجهّزه لكِ بكل حب.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="font-label mt-6 rounded-2xl bg-[#8B6BB1] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#74559A] active:scale-[0.98]"
          >
            اكتشفي التشكيلة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      <div className="border-b border-[#EAE4DC] pb-5">
        <h1 className="font-heading text-2xl font-extrabold text-[#2D2338] sm:text-3xl">
          سلة مشترياتكِ وإتمام الطلب
        </h1>
        <p className="mt-1 text-sm text-[#6C5F7A]">
          لديكِ {totals.itemCount} قطعة في السلة · طلب سريع من دون الحاجة للتسجيل · الدفع عند الاستلام
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Items + Promo Code Column */}
        <div className="space-y-4 lg:col-span-7">
          {totals.resolvedItems.map((item) => (
            <div
              key={`${item.productId}-${item.variantLabel}`}
              className="flex items-center gap-4 rounded-3xl border border-[#EAE4DC] bg-white p-4 shadow-[0_6px_24px_-14px_rgba(45,35,56,0.08)] sm:p-5"
            >
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F4EFF8] sm:h-24 sm:w-24">
                {item.image && isSafeRenderableImageSrc(item.image) && (
                  <img
                    src={item.image}
                    alt={item.productName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="font-heading truncate text-sm font-extrabold text-[#2D2338] sm:text-base">
                  {item.productName}
                </h2>
                <p className="mt-0.5 text-xs text-[#6C5F7A]">
                  الاختيار: {item.variantLabel}
                </p>
                <p className="font-label mt-1.5 text-sm font-extrabold text-[#8B6BB1] tabular-nums">
                  {formatIQD(item.unitPrice * item.quantity)}
                </p>
              </div>

              <div className="flex flex-col items-end gap-2">
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.productId, item.variantLabel)}
                  aria-label={`حذف ${item.productName} من السلة`}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6C5F7A] transition-colors hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="flex items-center rounded-xl border border-[#EAE4DC] bg-[#FAF8F5]">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQuantity(item.productId, item.variantLabel, item.quantity - 1)
                    }
                    aria-label={`إنقاص كمية ${item.productName}`}
                    className="flex h-9 w-9 items-center justify-center rounded-r-xl text-[#2D2338] hover:bg-white"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-label w-7 text-center text-xs font-extrabold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQuantity(item.productId, item.variantLabel, item.quantity + 1)
                    }
                    aria-label={`زيادة كمية ${item.productName}`}
                    className="flex h-9 w-9 items-center justify-center rounded-l-xl text-[#2D2338] hover:bg-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Promo Code Box */}
          <form
            onSubmit={handleApplyPromo}
            className="rounded-3xl border border-[#EAE4DC] bg-[#F4EFF8]/70 p-5"
          >
            <label
              htmlFor="promo-code-input"
              className="font-label flex items-center gap-1.5 text-xs font-bold text-[#2D2338]"
            >
              <Tag className="h-4 w-4 text-[#8B6BB1]" />
              <span>
                هل لديكِ رمز خصم؟{' '}
                {activeCouponHints.length > 0
                  ? `(جرّبي ${activeCouponHints.join(' أو ')})`
                  : ''}
              </span>
            </label>
            <div className="mt-3 flex gap-2">
              <input
                id="promo-code-input"
                type="text"
                maxLength={24}
                value={promoInput}
                onChange={(e) => setPromoInput(sanitizePromoCodeInput(e.target.value))}
                placeholder="اكتبي الرمز هنا مثل WELCOME10"
                className="h-11 flex-1 rounded-2xl border border-[#EAE4DC] bg-white px-4 text-sm font-semibold uppercase text-[#2D2338] placeholder:normal-case placeholder:font-normal focus:border-[#8B6BB1] focus:outline-none"
              />
              {totals.appliedPromoCode ? (
                <button
                  type="button"
                  onClick={handleClearPromo}
                  className="font-label rounded-2xl border border-[#EAE4DC] bg-white px-4 text-xs font-bold text-[#2D2338] hover:bg-[#FAF8F5]"
                >
                  إلغاء
                </button>
              ) : (
                <button
                  type="submit"
                  className="font-label rounded-2xl bg-[#2D2338] px-5 text-xs font-bold text-white transition-colors hover:bg-[#413350]"
                >
                  تطبيق
                </button>
              )}
            </div>
            {totals.appliedPromoCode && (
              <p className="mt-2.5 text-xs font-bold text-emerald-700">
                مبارك! تم تفعيل {totals.appliedPromoCode} ({totals.appliedPromoLabel}) — وفّرتِ{' '}
                {formatIQD(totals.discount)}
              </p>
            )}
            {totals.promoError && (
              <p className="mt-2.5 text-xs font-semibold text-rose-700">{totals.promoError}</p>
            )}
          </form>
        </div>

        {/* Customer Details & Summary Column */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmitOrder}
            noValidate
            className="space-y-4 rounded-3xl border border-[#EAE4DC] bg-white p-6 shadow-[0_6px_24px_-14px_rgba(45,35,56,0.08)] sm:p-7"
          >
            <h2 className="font-heading text-lg font-extrabold text-[#2D2338]">
              بيانات التوصيل والدفع
            </h2>

            <div>
              <label htmlFor="checkout-name" className="font-label block text-xs font-bold text-[#2D2338]">
                الاسم الكامل *
              </label>
              <input
                id="checkout-name"
                type="text"
                maxLength={80}
                value={customerName}
                onChange={(e) => setCustomerName(sanitizeLiveInput(e.target.value, 80))}
                placeholder="مثال: مريم علي حسن"
                className="mt-1.5 h-11 w-full rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] px-4 text-sm text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              />
              {errors.customerName && (
                <p className="mt-1 text-xs font-semibold text-rose-700">{errors.customerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="font-label block text-xs font-bold text-[#2D2338]">
                رقم الهاتف (واتساب أو اتصال) *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                dir="ltr"
                maxLength={20}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(sanitizeLiveInput(e.target.value, 20))}
                placeholder="07701234567"
                className="mt-1.5 h-11 w-full rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] px-4 text-right text-sm text-[#2D2338] tabular-nums focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              />
              {errors.customerPhone && (
                <p className="mt-1 text-xs font-semibold text-rose-700">{errors.customerPhone}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-governorate" className="font-label block text-xs font-bold text-[#2D2338]">
                المحافظة *
              </label>
              <select
                id="checkout-governorate"
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] px-4 text-sm font-semibold text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              >
                {governorates.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov} ({formatIQD(settings.deliveryFees[gov] ?? 5000)})
                  </option>
                ))}
              </select>
              {errors.governorate && (
                <p className="mt-1 text-xs font-semibold text-rose-700">{errors.governorate}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-address" className="font-label block text-xs font-bold text-[#2D2338]">
                العنوان التفصيلي *
              </label>
              <textarea
                id="checkout-address"
                rows={2}
                maxLength={200}
                value={address}
                onChange={(e) => setAddress(sanitizeLiveInput(e.target.value, 200))}
                placeholder="المنطقة، الشارع، وأقرب نقطة دالة"
                className="mt-1.5 w-full rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] p-3.5 text-sm text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              />
              {errors.address && (
                <p className="mt-1 text-xs font-semibold text-rose-700">{errors.address}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-notes" className="font-label block text-xs font-bold text-[#2D2338]">
                ملاحظة لطيفة أو طلب تغليف هدية (اختياري)
              </label>
              <input
                id="checkout-notes"
                type="text"
                maxLength={200}
                value={notes}
                onChange={(e) => setNotes(sanitizeLiveInput(e.target.value, 200))}
                placeholder="مثال: أريد تغليف هدية أو وقت الاتصال المسائي"
                className="mt-1.5 h-11 w-full rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] px-4 text-sm text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              />
              {errors.notes && (
                <p className="mt-1 text-xs font-semibold text-rose-700">{errors.notes}</p>
              )}
            </div>

            {/* Payment Method & Totals Summary */}
            <div className="space-y-2.5 rounded-2xl border border-[#EAE4DC] bg-[#F4EFF8]/70 p-4 text-sm">
              <div className="font-label flex items-center gap-2 border-b border-[#EAE4DC] pb-2.5 text-xs font-bold text-[#8B6BB1]">
                <Truck className="h-4 w-4" />
                <span>الدفع عند الاستلام — بكل أمان وراحة</span>
              </div>
              <div className="flex justify-between text-[#6C5F7A]">
                <span>المجموع الفرعي</span>
                <span className="font-label font-bold text-[#2D2338] tabular-nums">
                  {formatIQD(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>الخصم ({totals.appliedPromoCode})</span>
                  <span className="font-label font-bold tabular-nums">
                    -{formatIQD(totals.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#6C5F7A]">
                <span>أجور التوصيل ({governorate})</span>
                <span className="font-label font-bold text-[#2D2338] tabular-nums">
                  {formatIQD(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EAE4DC] pt-2.5 text-base font-extrabold text-[#2D2338]">
                <span>الإجمالي النهائي</span>
                <span className="font-label text-[#8B6BB1] tabular-nums">
                  {formatIQD(totals.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="font-label flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#8B6BB1] px-5 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#74559A] active:scale-[0.98]"
            >
              <MessageCircle className="h-5 w-5" />
              <span>إرسال الطلب عبر واتساب</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
