import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { Order, OrderStatus, StoreSettings } from '../types';
import { sanitizeLiveInput, sanitizePlainText } from '../utils/security';
import {
  buildWhatsAppOrderTrackUrl,
  findVerifiedGuestOrder,
  formatIQD,
} from '../utils/storeLogic';

interface OrderTrackingViewProps {
  orders: Order[];
  settings: StoreSettings;
  initialLookup?: { orderId: string; phone: string } | null;
  onExplore: () => void;
}

const ORDER_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'قيد الانتظار', label: 'تم استلام الطلب' },
  { status: 'تم التجهيز', label: 'قيد التجهيز والتغليف' },
  { status: 'تم التوصيل', label: 'تم التوصيل بنجاح' },
];

function getStepIndex(status: OrderStatus): number {
  if (status === 'قيد الانتظار') return 0;
  if (status === 'تم التجهيز') return 1;
  if (status === 'تم التوصيل') return 2;
  return -1;
}

function getStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'تم التوصيل':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'تم التجهيز':
      return 'bg-[#EFE5D4] text-[#5B1B2E] border-[#C6A472]/50';
    case 'ملغي':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-[#F6EAEB] text-[#5B1B2E] border-[#E8D6D8]';
  }
}

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  orders,
  settings,
  initialLookup,
  onExplore,
}) => {
  const [orderIdInput, setOrderIdInput] = useState(initialLookup?.orderId ?? '');
  const [phoneInput, setPhoneInput] = useState(initialLookup?.phone ?? '');
  const [submittedLookup, setSubmittedLookup] = useState<{
    orderId: string;
    phone: string;
  } | null>(initialLookup ?? null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLookup?.orderId && initialLookup?.phone) {
      setOrderIdInput(initialLookup.orderId);
      setPhoneInput(initialLookup.phone);
      setSubmittedLookup(initialLookup);
      setValidationError(null);
    }
  }, [initialLookup]);

  const verifiedOrder = submittedLookup
    ? findVerifiedGuestOrder(orders, submittedLookup.orderId, submittedLookup.phone)
    : null;

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOrderId = sanitizePlainText(orderIdInput, 32).replace(/^#+/, '').toUpperCase();
    const cleanPhone = sanitizePlainText(phoneInput, 20);

    if (cleanOrderId.length < 3) {
      setValidationError('يرجى إدخال رقم الطلب المرجعي بشكل صحيح (مثال: AU-1024).');
      setSubmittedLookup(null);
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 10) {
      setValidationError('يرجى إدخال رقم الهاتف المستخدم عند إتمام الطلب للتحقق من هويتكِ.');
      setSubmittedLookup(null);
      return;
    }

    setValidationError(null);
    setSubmittedLookup({ orderId: cleanOrderId, phone: cleanPhone });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl border border-[#E9DFD6] bg-gradient-to-l from-[#FAF6F2] via-[#FFFDFB] to-[#F6EAEB]/65 p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p
              dir="ltr"
              className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
            >
              GUEST ORDER TRACKING
            </p>
            <h1 className="font-heading mt-1 text-2xl font-extrabold text-[#26171C] sm:text-3xl">
              تتبع حالة طلبكِ
            </h1>
            <p className="mt-1.5 text-sm text-[#6F5B61]">
              أدخلي رقم الطلب المرجعي ورقم الهاتف المستخدم عند الطلب للاطلاع على حالة الشحن والتوصيل مباشرة دون الحاجة لإنشاء حساب.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] px-4 py-2.5 text-xs font-bold text-[#5B1B2E]">
            <ShieldCheck className="h-4 w-4 text-[#C6A472]" />
            <span>تحقق آمن بدون تسجيل دخول</span>
          </div>
        </div>
      </div>

      {/* Verification Lookup Form */}
      <form
        onSubmit={handleTrackSubmit}
        noValidate
        className="mx-auto max-w-3xl rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="track-order-id"
              className="font-label mb-1.5 block text-xs font-bold text-[#26171C]"
            >
              رقم الطلب المرجعي *
            </label>
            <input
              id="track-order-id"
              type="text"
              dir="ltr"
              value={orderIdInput}
              maxLength={32}
              onChange={(e) => {
                setOrderIdInput(sanitizeLiveInput(e.target.value, 32));
                setValidationError(null);
              }}
              placeholder="AU-1024"
              className="h-12 w-full rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-right font-mono text-sm font-bold text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
            />
          </div>

          <div>
            <label
              htmlFor="track-order-phone"
              className="font-label mb-1.5 block text-xs font-bold text-[#26171C]"
            >
              رقم الهاتف المستخدم عند الطلب *
            </label>
            <input
              id="track-order-phone"
              type="tel"
              dir="ltr"
              value={phoneInput}
              maxLength={20}
              onChange={(e) => {
                setPhoneInput(sanitizeLiveInput(e.target.value, 20));
                setValidationError(null);
              }}
              placeholder="0770 123 4567"
              className="h-12 w-full rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-right text-sm text-[#26171C] outline-none focus:border-[#5B1B2E] focus:bg-[#FFFDFB]"
            />
          </div>
        </div>

        {validationError && (
          <p role="alert" className="mt-3 text-xs font-bold text-[#9B2C3E]">
            {validationError}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#6F5B61]">
            لحماية خصوصيتكِ، يُشترط تطابق رقم الطلب مع رقم الهاتف لعرض التفاصيل.
          </p>
          <button
            type="submit"
            className="font-label inline-flex h-11 items-center gap-2 rounded-xl bg-[#5B1B2E] px-6 text-sm font-bold text-[#FAF6F2] transition-colors hover:bg-[#431220]"
          >
            <Search className="h-4 w-4" />
            <span>عرض حالة الطلب</span>
          </button>
        </div>
      </form>

      {/* Verified Order Result */}
      {submittedLookup && !verifiedOrder && (
        <div
          role="status"
          className="mx-auto max-w-3xl rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB] p-8 text-center"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F6EAEB] text-[#5B1B2E]">
            <Package className="h-6 w-6" />
          </div>
          <h2 className="font-heading mt-4 text-lg font-extrabold text-[#26171C]">
            لم نجد طلباً مطابقاً لهذه البيانات
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6F5B61]">
            تأكدي من كتابة رقم الطلب المرجعي (مثل AU-1024) ورقم الهاتف الصحيح المستخدم عند إتمام الطلب، أو تواصلي معنا مباشرة عبر واتساب للمساعدة الفورية.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href={buildWhatsAppOrderTrackUrl(
                settings.whatsappNumber,
                submittedLookup.orderId,
                settings.storeName
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label inline-flex items-center gap-2 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-5 py-2.5 text-xs font-bold text-[#5B1B2E] transition-colors hover:bg-[#F6EAEB]"
            >
              <MessageCircle className="h-4 w-4 text-emerald-700" />
              <span>الاستفسار عبر واتساب</span>
            </a>
            <button
              type="button"
              onClick={onExplore}
              className="font-label rounded-xl bg-[#5B1B2E] px-5 py-2.5 text-xs font-bold text-[#FAF6F2] transition-colors hover:bg-[#431220]"
            >
              تصفح المنتجات
            </button>
          </div>
        </div>
      )}

      {verifiedOrder && (() => {
        const stepIdx = getStepIndex(verifiedOrder.status);
        const trackUrl = buildWhatsAppOrderTrackUrl(
          settings.whatsappNumber,
          verifiedOrder.id,
          settings.storeName
        );
        return (
          <article className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB]">
            {/* Order Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9DFD6] bg-[#FAF6F2]/75 px-6 py-4">
              <div className="flex flex-wrap items-center gap-3">
                <span dir="ltr" className="font-mono text-sm font-extrabold text-[#5B1B2E]">
                  #{verifiedOrder.id}
                </span>
                <span className="font-label text-xs text-[#6F5B61]">
                  {new Date(verifiedOrder.createdAt).toLocaleDateString('ar-IQ', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>

              <span
                className={`font-label inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${getStatusBadgeClass(
                  verifiedOrder.status
                )}`}
              >
                {verifiedOrder.status === 'تم التوصيل' ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : verifiedOrder.status === 'ملغي' ? (
                  <XCircle className="h-3.5 w-3.5" />
                ) : verifiedOrder.status === 'تم التجهيز' ? (
                  <Truck className="h-3.5 w-3.5" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
                <span>{verifiedOrder.status}</span>
              </span>
            </div>

            <div className="space-y-6 p-6">
              {/* Progress Stepper */}
              {verifiedOrder.status !== 'ملغي' && (
                <div className="grid grid-cols-3 gap-2">
                  {ORDER_STEPS.map((step, idx) => {
                    const reached = idx <= stepIdx;
                    return (
                      <div key={step.status} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-colors ${
                            reached ? 'bg-[#5B1B2E]' : 'bg-[#E9DFD6]'
                          }`}
                        />
                        <p
                          className={`font-label text-[11px] font-bold ${
                            reached ? 'text-[#5B1B2E]' : 'text-[#6F5B61]/70'
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Order Items */}
              <div className="space-y-2 border-t border-[#E9DFD6] pt-4">
                <p className="font-label text-xs font-bold text-[#6F5B61]">تفاصيل المنتجات</p>
                {verifiedOrder.items.map((item, idx) => (
                  <div
                    key={`${verifiedOrder.id}-${item.productId}-${idx}`}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="text-[#26171C]">
                      <strong className="font-bold">{item.productName}</strong>{' '}
                      <span className="text-xs text-[#6F5B61]">
                        ({item.variantLabel}) × {item.quantity}
                      </span>
                    </span>
                    <span className="font-label text-xs font-bold text-[#26171C] tabular-nums">
                      {formatIQD(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Summary */}
              <div className="space-y-1.5 rounded-2xl border border-[#E9DFD6] bg-[#FAF6F2] p-4 text-xs">
                <div className="flex justify-between text-[#6F5B61]">
                  <span>مجموع المنتجات</span>
                  <span className="font-label font-bold text-[#26171C] tabular-nums">
                    {formatIQD(verifiedOrder.subtotal)}
                  </span>
                </div>
                {verifiedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>الخصم {verifiedOrder.promoCode ? `(${verifiedOrder.promoCode})` : ''}</span>
                    <span className="font-label font-bold tabular-nums">
                      - {formatIQD(verifiedOrder.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#6F5B61]">
                  <span>أجور التوصيل ({verifiedOrder.governorate})</span>
                  <span className="font-label font-bold text-[#26171C] tabular-nums">
                    {formatIQD(verifiedOrder.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E9DFD6] pt-2 text-sm">
                  <span className="font-heading font-extrabold text-[#26171C]">
                    الإجمالي (الدفع عند الاستلام)
                  </span>
                  <span className="font-label font-extrabold text-[#5B1B2E] tabular-nums">
                    {formatIQD(verifiedOrder.total)}
                  </span>
                </div>
              </div>

              {/* Delivery Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E9DFD6] pt-4">
                <div className="text-xs text-[#6F5B61]">
                  <p className="font-semibold text-[#26171C]">
                    المستلمة: {verifiedOrder.customerName}
                  </p>
                  <p className="mt-0.5">
                    التوصيل إلى: {verifiedOrder.governorate} — {verifiedOrder.address}
                  </p>
                </div>

                <a
                  href={trackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label inline-flex items-center gap-2 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 py-2 text-xs font-bold text-[#5B1B2E] transition-colors hover:bg-[#F6EAEB]"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-700" />
                  <span>متابعة عبر واتساب</span>
                </a>
              </div>
            </div>
          </article>
        );
      })()}
    </div>
  );
};
