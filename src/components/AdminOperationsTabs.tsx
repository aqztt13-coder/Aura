import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  Check,
  MessageCircle,
  Minus,
  Plus,
  Star,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import {
  OfferNotification,
  Order,
  Product,
  ProductReview,
  PromoCoupon,
} from '../types';
import {
  sanitizeLiveInput,
  sanitizePlainText,
  sanitizePromoCodeInput,
} from '../utils/security';
import {
  aggregateCustomersFromOrders,
  buildWhatsAppUrl,
  CATEGORY_LABELS,
  formatIQD,
  getExpiryStatus,
} from '../utils/storeLogic';

interface ReportsTabProps {
  products: Product[];
  orders: Order[];
  reviews: ProductReview[];
}

export const AdminReportsTab: React.FC<ReportsTabProps> = ({
  products,
  orders,
  reviews,
}) => {
  const validOrders = orders.filter((o) => o.status !== 'ملغي');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue =
    validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const lowStockProducts = products.filter((p) => p.stockQuantity <= 5);
  const expiryAlertProducts = products.filter((p) => {
    const st = getExpiryStatus(p.expiryDate).status;
    return st === 'expired' || st === 'expiring-soon';
  });

  // Revenue by governorate
  const govTotals = new Map<string, { orders: number; revenue: number }>();
  for (const order of validOrders) {
    const current = govTotals.get(order.governorate) ?? { orders: 0, revenue: 0 };
    current.orders += 1;
    current.revenue += order.total;
    govTotals.set(order.governorate, current);
  }
  const topGovernorates = Array.from(govTotals.entries()).sort(
    (a, b) => b[1].revenue - a[1].revenue
  );

  // Top ordered products from real orders
  const productSales = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const order of validOrders) {
    for (const item of order.items) {
      const curr = productSales.get(item.productId) ?? {
        name: item.productName,
        qty: 0,
        revenue: 0,
      };
      curr.qty += item.quantity;
      curr.revenue += item.unitPrice * item.quantity;
      productSales.set(item.productId, curr);
    }
  }
  const topOrderedProducts = Array.from(productSales.values())
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const statusCounts = {
    pending: orders.filter((o) => o.status === 'قيد الانتظار').length,
    preparing: orders.filter((o) => o.status === 'تم التجهيز').length,
    delivered: orders.filter((o) => o.status === 'تم التوصيل').length,
    cancelled: orders.filter((o) => o.status === 'ملغي').length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
          <p className="font-label text-xs font-bold text-[#6C5F7A]">إجمالي المبيعات</p>
          <p className="font-label mt-2 text-lg font-extrabold text-[#8B6BB1] tabular-nums sm:text-xl">
            {formatIQD(totalRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-[#6C5F7A] tabular-nums">
            من {validOrders.length} طلب فعّال
          </p>
        </div>

        <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
          <p className="font-label text-xs font-bold text-[#6C5F7A]">متوسط قيمة الطلب</p>
          <p className="font-label mt-2 text-lg font-extrabold text-[#2D2338] tabular-nums sm:text-xl">
            {formatIQD(avgOrderValue)}
          </p>
          <p className="mt-1 text-[11px] text-[#6C5F7A] tabular-nums">
            {reviews.length} تقييم مسجّل من الزبونات
          </p>
        </div>

        <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
          <p className="font-label text-xs font-bold text-[#6C5F7A]">تنبيهات المخزون</p>
          <p className="font-label mt-2 text-lg font-extrabold text-amber-700 tabular-nums sm:text-xl">
            {lowStockProducts.length} منتج
          </p>
          <p className="mt-1 text-[11px] text-[#6C5F7A]">
            مخزون 5 قطع أو أقل
          </p>
        </div>

        <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
          <p className="font-label text-xs font-bold text-[#6C5F7A]">تنبيهات الصلاحية</p>
          <p className="font-label mt-2 text-lg font-extrabold text-rose-700 tabular-nums sm:text-xl">
            {expiryAlertProducts.length} منتج
          </p>
          <p className="mt-1 text-[11px] text-[#6C5F7A]">
            ينتهي خلال 90 يوماً أو منتهٍ
          </p>
        </div>
      </div>

      {/* Order Status Summary */}
      <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#8B6BB1]" />
          <h2 className="font-heading text-base font-extrabold text-[#2D2338]">
            توزيع حالات الطلبات
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-[#F4EFF8]/70 p-3.5 text-center">
            <p className="text-xs font-bold text-[#6C5F7A]">قيد الانتظار</p>
            <p className="font-label mt-1 text-xl font-extrabold text-[#2D2338] tabular-nums">
              {statusCounts.pending}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-3.5 text-center">
            <p className="text-xs font-bold text-amber-800">تم التجهيز</p>
            <p className="font-label mt-1 text-xl font-extrabold text-amber-900 tabular-nums">
              {statusCounts.preparing}
            </p>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-3.5 text-center">
            <p className="text-xs font-bold text-emerald-800">تم التوصيل</p>
            <p className="font-label mt-1 text-xl font-extrabold text-emerald-900 tabular-nums">
              {statusCounts.delivered}
            </p>
          </div>
          <div className="rounded-2xl bg-rose-50 p-3.5 text-center">
            <p className="text-xs font-bold text-rose-800">ملغي</p>
            <p className="font-label mt-1 text-xl font-extrabold text-rose-900 tabular-nums">
              {statusCounts.cancelled}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
          <h3 className="font-heading text-sm font-extrabold text-[#2D2338]">
            أكثر المنتجات طلباً (من الطلبات الفعلية)
          </h3>
          {topOrderedProducts.length === 0 ? (
            <p className="mt-3 text-xs text-[#6C5F7A]">
              ستظهر هنا الإحصائيات تلقائياً فور استلام أول طلب فعلي من السلة.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {topOrderedProducts.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF8F5] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-bold text-[#2D2338]">{item.name}</span>
                  <div className="font-label flex items-center gap-3 tabular-nums">
                    <span className="text-[#6C5F7A]">{item.qty} قطعة</span>
                    <span className="font-extrabold text-[#8B6BB1]">
                      {formatIQD(item.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
          <h3 className="font-heading text-sm font-extrabold text-[#2D2338]">
            المبيعات حسب المحافظات العراقية
          </h3>
          {topGovernorates.length === 0 ? (
            <p className="mt-3 text-xs text-[#6C5F7A]">
              لا توجد بيانات مبيعات مسجلة بعد — تُحتسب تلقائياً عند تسجيل الطلبات.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {topGovernorates.map(([gov, data]) => (
                <div
                  key={gov}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF8F5] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-bold text-[#2D2338]">{gov}</span>
                  <div className="font-label flex items-center gap-3 tabular-nums">
                    <span className="text-[#6C5F7A]">{data.orders} طلب</span>
                    <span className="font-extrabold text-[#8B6BB1]">
                      {formatIQD(data.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface InventoryTabProps {
  products: Product[];
  onSaveProducts: (products: Product[]) => void;
}

export const AdminInventoryTab: React.FC<InventoryTabProps> = ({
  products,
  onSaveProducts,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'low-stock' | 'expiry'>('all');

  const filtered = products.filter((p) => {
    if (filterMode === 'low-stock') return p.stockQuantity <= 5;
    if (filterMode === 'expiry') {
      const st = getExpiryStatus(p.expiryDate).status;
      return st === 'expired' || st === 'expiring-soon';
    }
    return true;
  });

  const handleAdjustStock = (productId: string, nextQty: number) => {
    const safeQty = Math.max(0, Math.min(100_000, Math.round(nextQty)));
    onSaveProducts(
      products.map((p) =>
        p.id === productId
          ? { ...p, stockQuantity: safeQty, inStock: safeQty > 0 }
          : p
      )
    );
  };

  const handleUpdateExpiry = (productId: string, expiryDate: string) => {
    onSaveProducts(
      products.map((p) =>
        p.id === productId
          ? { ...p, expiryDate: expiryDate || undefined }
          : p
      )
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-extrabold text-[#2D2338]">
            إدارة المخزون وتواريخ الصلاحية
          </h2>
          <p className="text-xs text-[#6C5F7A]">
            عدّلي الكميات المتوفرة وراقبي تواريخ انتهاء الصلاحية مباشرة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold ${
              filterMode === 'all'
                ? 'bg-[#2D2338] text-white'
                : 'bg-[#F4EFF8] text-[#2D2338]'
            }`}
          >
            الكل ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('low-stock')}
            className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold ${
              filterMode === 'low-stock'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            مخزون منخفض ({products.filter((p) => p.stockQuantity <= 5).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('expiry')}
            className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold ${
              filterMode === 'expiry'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-800'
            }`}
          >
            تنبيهات الصلاحية (
            {
              products.filter((p) => {
                const s = getExpiryStatus(p.expiryDate).status;
                return s === 'expired' || s === 'expiring-soon';
              }).length
            }
            )
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#EAE4DC] bg-white p-10 text-center">
          <p className="font-heading text-sm font-bold text-[#2D2338]">
            ممتاز! لا توجد تنبيهات ضمن هذا الفلتر حالياً.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((product) => {
            const expiry = getExpiryStatus(product.expiryDate);
            return (
              <div
                key={product.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#EAE4DC] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-sm font-extrabold text-[#2D2338]">
                      {product.name}
                    </p>
                    {product.sku && (
                      <span className="font-label rounded-lg bg-[#F4EFF8] px-2 py-0.5 text-[10px] font-bold text-[#6C5F7A]">
                        {product.sku}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#6C5F7A]">
                    {product.brand} · {CATEGORY_LABELS[product.category]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Quick Stock Adjuster */}
                  <div className="flex items-center gap-1.5 rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] p-1">
                    <button
                      type="button"
                      onClick={() => handleAdjustStock(product.id, product.stockQuantity - 1)}
                      aria-label={`إنقاص مخزون ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#2D2338] hover:bg-[#F4EFF8]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={100000}
                      aria-label={`مخزون ${product.name}`}
                      value={product.stockQuantity}
                      onChange={(e) =>
                        handleAdjustStock(product.id, Number(e.target.value) || 0)
                      }
                      className="font-label h-8 w-14 rounded-lg bg-white text-center text-xs font-extrabold text-[#2D2338] tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAdjustStock(product.id, product.stockQuantity + 1)}
                      aria-label={`زيادة مخزون ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#2D2338] hover:bg-[#F4EFF8]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Expiry Date Picker + Status Badge */}
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-[#6C5F7A]" />
                    <input
                      type="date"
                      aria-label={`تاريخ صلاحية ${product.name}`}
                      value={product.expiryDate ?? ''}
                      onChange={(e) => handleUpdateExpiry(product.id, e.target.value)}
                      className="h-10 rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-2.5 text-xs font-semibold text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
                    />
                    {expiry.status === 'expired' && (
                      <span className="font-label inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">
                        <AlertTriangle className="h-3 w-3" />
                        منتهي
                      </span>
                    )}
                    {expiry.status === 'expiring-soon' && (
                      <span className="font-label inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 tabular-nums">
                        <AlertTriangle className="h-3 w-3" />
                        خلال {expiry.daysRemaining} يوم
                      </span>
                    )}
                    {expiry.status === 'valid' && (
                      <span className="font-label rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                        ساري
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface CustomersTabProps {
  orders: Order[];
  storeName: string;
}

export const AdminCustomersTab: React.FC<CustomersTabProps> = ({ orders, storeName }) => {
  const customers = aggregateCustomersFromOrders(orders);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-base font-extrabold text-[#2D2338]">
            سجل الزبونات الفعلي ({customers.length})
          </h2>
          <p className="text-xs text-[#6C5F7A]">
            يُحدّث تلقائياً من الطلبات المسجلة لمتابعة الزبونات الدائمات بسهولة
          </p>
        </div>
      </div>

      {customers.length === 0 ? (
        <div className="rounded-3xl border border-[#EAE4DC] bg-[#F4EFF8]/50 p-10 text-center">
          <Users className="mx-auto h-8 w-8 text-[#8B6BB1]" />
          <p className="font-heading mt-3 text-sm font-bold text-[#2D2338]">
            لا توجد بيانات زبونات بعد
          </p>
          <p className="mt-1 text-xs text-[#6C5F7A]">
            عند استلام الطلبات من المتجر ستظهر هنا قائمة الزبونات مع إجمالي مشترياتهن وعدد الطلبات.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {customers.map((customer) => {
            const digits = customer.phone.replace(/[^\d]/g, '');
            const normalizedPhone = digits.startsWith('07')
              ? `964${digits.slice(1)}`
              : digits;
            const waLink = buildWhatsAppUrl(
              normalizedPhone,
              `مرحباً ${customer.name}، معكِ فريق ${storeName}. نود الاطمئنان على تجربتكِ مع طلبكِ الأخير.`
            );

            return (
              <div
                key={customer.phone}
                className="flex flex-col gap-3 rounded-2xl border border-[#EAE4DC] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-heading text-sm font-extrabold text-[#2D2338]">
                    {customer.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6C5F7A]">
                    <span dir="ltr" className="tabular-nums">
                      {customer.phone}
                    </span>{' '}
                    · {customer.governorate}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-label rounded-xl bg-[#F4EFF8] px-3 py-1.5 text-xs font-bold text-[#2D2338] tabular-nums">
                    {customer.ordersCount} طلب
                  </span>
                  <span className="font-label text-sm font-extrabold text-[#8B6BB1] tabular-nums">
                    {formatIQD(customer.totalSpent)}
                  </span>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label inline-flex items-center gap-1.5 rounded-xl bg-[#2D2338] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#413350]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>تواصل</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface OffersCouponsTabProps {
  coupons: PromoCoupon[];
  offers: OfferNotification[];
  reviews: ProductReview[];
  products: Product[];
  onSaveCoupons: (coupons: PromoCoupon[]) => void;
  onSaveOffers: (offers: OfferNotification[]) => void;
  onDeleteReview: (reviewId: string) => void;
}

export const AdminOffersCouponsTab: React.FC<OffersCouponsTabProps> = ({
  coupons,
  offers,
  reviews,
  products,
  onSaveCoupons,
  onSaveOffers,
  onDeleteReview,
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [couponPercent, setCouponPercent] = useState('10');
  const [couponMin, setCouponMin] = useState('');
  const [couponExpiry, setCouponExpiry] = useState('2027-12-31');
  const [couponLabel, setCouponLabel] = useState('');
  const [couponErr, setCouponErr] = useState<string | null>(null);

  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerCode, setOfferCode] = useState('');
  const [offerDateLabel, setOfferDateLabel] = useState('عرض جديد');

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponErr(null);
    const cleanCode = sanitizePromoCodeInput(couponCode);
    if (cleanCode.length < 3) {
      setCouponErr('رمز الكوبون يجب أن يكون 3 أحرف/أرقام على الأقل.');
      return;
    }
    if (coupons.some((c) => c.code.toUpperCase() === cleanCode)) {
      setCouponErr('هذا الكوبون موجود مسبقاً.');
      return;
    }
    const pct = Math.max(1, Math.min(80, Number(couponPercent) || 10));
    const minVal = couponMin ? Math.max(0, Math.min(50_000_000, Number(couponMin) || 0)) : undefined;
    const label = sanitizePlainText(couponLabel, 80) || `خصم ${pct}%`;

    onSaveCoupons([
      {
        code: cleanCode,
        discountRate: pct / 100,
        minSubtotal: minVal,
        label,
        isActive: true,
        expiresAt: couponExpiry || undefined,
      },
      ...coupons,
    ]);
    setCouponCode('');
    setCouponPercent('10');
    setCouponMin('');
    setCouponLabel('');
  };

  const handleToggleCoupon = (code: string) => {
    onSaveCoupons(
      coupons.map((c) => (c.code === code ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const handleDeleteCoupon = (code: string) => {
    onSaveCoupons(coupons.filter((c) => c.code !== code));
  };

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizePlainText(offerTitle, 120);
    const cleanDesc = sanitizePlainText(offerDesc, 320);
    if (cleanTitle.length < 3 || cleanDesc.length < 5) return;

    onSaveOffers([
      {
        id: `offer-${Date.now()}`,
        title: cleanTitle,
        description: cleanDesc,
        code: sanitizePromoCodeInput(offerCode) || undefined,
        dateLabel: sanitizePlainText(offerDateLabel, 40) || 'عرض حالي',
      },
      ...offers,
    ]);
    setOfferTitle('');
    setOfferDesc('');
    setOfferCode('');
  };

  const handleDeleteOffer = (id: string) => {
    onSaveOffers(offers.filter((o) => o.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Coupons CRUD */}
        <div className="space-y-4 rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#8B6BB1]" />
            <h2 className="font-heading text-base font-extrabold text-[#2D2338]">
              إدارة كوبونات الخصم ({coupons.length})
            </h2>
          </div>

          <form onSubmit={handleAddCoupon} className="space-y-3 rounded-2xl bg-[#FAF8F5] p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                maxLength={24}
                value={couponCode}
                onChange={(e) => setCouponCode(sanitizePromoCodeInput(e.target.value))}
                placeholder="الكود (مثل EID20)"
                className="h-10 rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs font-bold uppercase"
              />
              <input
                type="number"
                min={1}
                max={80}
                value={couponPercent}
                onChange={(e) => setCouponPercent(e.target.value)}
                placeholder="نسبة الخصم %"
                className="h-10 rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs tabular-nums"
              />
              <input
                type="number"
                min={0}
                step={5000}
                value={couponMin}
                onChange={(e) => setCouponMin(e.target.value)}
                placeholder="حد أدنى للطلب د.ع (اختياري)"
                className="h-10 rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs tabular-nums"
              />
              <input
                type="date"
                value={couponExpiry}
                onChange={(e) => setCouponExpiry(e.target.value)}
                className="h-10 rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs"
              />
            </div>
            <input
              type="text"
              maxLength={80}
              value={couponLabel}
              onChange={(e) => setCouponLabel(sanitizeLiveInput(e.target.value, 80))}
              placeholder="وصف الكوبون (مثال: خصم العيد 20%)"
              className="h-10 w-full rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs"
            />
            {couponErr && <p className="text-xs font-bold text-rose-700">{couponErr}</p>}
            <button
              type="submit"
              className="font-label inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#8B6BB1] px-4 text-xs font-bold text-white hover:bg-[#74559A]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>إضافة كوبون</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {coupons.map((coupon) => (
              <div
                key={coupon.code}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAE4DC] p-3.5"
              >
                <div>
                  <span className="font-label text-sm font-extrabold text-[#8B6BB1]">
                    {coupon.code}
                  </span>
                  <span className="mx-2 text-xs text-[#6C5F7A]">·</span>
                  <span className="text-xs font-bold text-[#2D2338]">
                    {Math.round(coupon.discountRate * 100)}%
                  </span>
                  <p className="mt-0.5 text-[11px] text-[#6C5F7A]">
                    {coupon.label}
                    {coupon.expiresAt ? ` · ينتهي ${coupon.expiresAt}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleCoupon(coupon.code)}
                    className={`font-label rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                      coupon.isActive
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-[#EAE4DC] bg-[#FAF8F5] text-[#6C5F7A]'
                    }`}
                  >
                    {coupon.isActive ? 'مفعّل' : 'متوقف'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCoupon(coupon.code)}
                    aria-label={`حذف كوبون ${coupon.code}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Storefront Offers / Announcements CRUD */}
        <div className="space-y-4 rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
          <h2 className="font-heading text-base font-extrabold text-[#2D2338]">
            إدارة إعلانات العروض بالواجهة ({offers.length})
          </h2>

          <form onSubmit={handleAddOffer} className="space-y-3 rounded-2xl bg-[#FAF8F5] p-4">
            <input
              type="text"
              maxLength={120}
              value={offerTitle}
              onChange={(e) => setOfferTitle(sanitizeLiveInput(e.target.value, 120))}
              placeholder="عنوان العرض"
              className="h-10 w-full rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs font-bold"
            />
            <textarea
              rows={2}
              maxLength={320}
              value={offerDesc}
              onChange={(e) => setOfferDesc(sanitizeLiveInput(e.target.value, 320))}
              placeholder="تفاصيل العرض..."
              className="w-full rounded-xl border border-[#EAE4DC] bg-white p-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                maxLength={24}
                value={offerCode}
                onChange={(e) => setOfferCode(sanitizePromoCodeInput(e.target.value))}
                placeholder="كود مرتبط (اختياري)"
                className="h-10 rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs uppercase"
              />
              <input
                type="text"
                maxLength={40}
                value={offerDateLabel}
                onChange={(e) => setOfferDateLabel(sanitizeLiveInput(e.target.value, 40))}
                placeholder="وسم (مثل عرض الأسبوع)"
                className="h-10 rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs"
              />
            </div>
            <button
              type="submit"
              className="font-label inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#2D2338] px-4 text-xs font-bold text-white hover:bg-[#413350]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>نشر العرض</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[#EAE4DC] p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#2D2338]">{offer.title}</p>
                  <p className="mt-1 text-[11px] text-[#6C5F7A]">{offer.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteOffer(offer.id)}
                  aria-label={`حذف العرض ${offer.title}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Genuine Reviews Moderation */}
      <div className="rounded-3xl border border-[#EAE4DC] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-[#8B6BB1]" />
          <h2 className="font-heading text-base font-extrabold text-[#2D2338]">
            إدارة تقييمات الزبونات ({reviews.length})
          </h2>
        </div>
        {reviews.length === 0 ? (
          <p className="mt-3 text-xs text-[#6C5F7A]">
            لا توجد تقييمات منشورة بعد — عند إضافة الزبونات تقييماتهن على صفحات المنتجات ستظهر هنا للمراجعة.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {reviews.map((rev) => {
              const prodName =
                products.find((p) => p.id === rev.productId)?.name ?? 'منتج محذوف';
              return (
                <div
                  key={rev.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] p-3.5"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#2D2338]">
                      {rev.authorName} · {prodName} ·{' '}
                      <span className="text-[#8B6BB1]">{rev.rating}/5</span>
                    </p>
                    <p className="mt-1 text-xs text-[#6C5F7A]">{rev.comment}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteReview(rev.id)}
                    aria-label="حذف التقييم"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
