import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  CalendarClock,
  Check,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  MessageCircle,
  Minus,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import {
  CategoryRecord,
  OfferNotification,
  Order,
  Product,
  ProductReview,
  PromoCoupon,
  ReviewStatus,
} from '../types';
import {
  buildCustomersCsv,
  buildOrdersCsv,
  buildProductsCsv,
  buildSalesReportCsv,
  downloadCsvFile,
} from '../utils/csvExport';
import {
  sanitizeLiveInput,
  sanitizePlainText,
  sanitizePromoCodeInput,
} from '../utils/security';
import {
  aggregateCustomersFromOrders,
  buildWhatsAppUrl,
  filterOrdersByDateRange,
  formatIQD,
  getCategoryLabel,
  getExpiryStatus,
  ReportDateRangePreset,
} from '../utils/storeLogic';
import { AdminConfirmModal } from './AdminConfirmModal';

interface ReportsTabProps {
  products: Product[];
  categories: CategoryRecord[];
  orders: Order[];
  reviews: ProductReview[];
  onNotify?: (message: string) => void;
}

export const AdminReportsTab: React.FC<ReportsTabProps> = ({
  products,
  categories,
  orders,
  reviews,
  onNotify,
}) => {
  const [dateRange, setDateRange] = useState<ReportDateRangePreset>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const scopedOrders = useMemo(
    () => filterOrdersByDateRange(orders, dateRange, fromDate, toDate),
    [orders, dateRange, fromDate, toDate]
  );

  const rangeLabel =
    dateRange === '7d'
      ? 'آخر 7 أيام'
      : dateRange === '30d'
        ? 'آخر 30 يوماً'
        : dateRange === 'custom'
          ? `من ${fromDate || 'البداية'} إلى ${toDate || 'اليوم'}`
          : 'كل الفترات';

  const validOrders = scopedOrders.filter((o) => o.status !== 'ملغي');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue =
    validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const totalInventoryUnits = products.reduce((sum, p) => sum + p.stockQuantity, 0);
  const outOfStockProducts = products.filter((p) => !p.inStock || p.stockQuantity <= 0);
  const lowStockProducts = products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= 5);
  const expiryAlertProducts = products.filter((p) => {
    const st = getExpiryStatus(p.expiryDate).status;
    return st === 'expired' || st === 'expiring-soon';
  });

  const scopedCustomers = useMemo(
    () => aggregateCustomersFromOrders(scopedOrders),
    [scopedOrders]
  );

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
    .slice(0, 6);

  const statusCounts = {
    pending: scopedOrders.filter((o) => o.status === 'قيد الانتظار').length,
    preparing: scopedOrders.filter((o) => o.status === 'تم التجهيز').length,
    delivered: scopedOrders.filter((o) => o.status === 'تم التوصيل').length,
    cancelled: scopedOrders.filter((o) => o.status === 'ملغي').length,
  };

  const stamp = new Date().toISOString().slice(0, 10);

  const handleExportOrdersCsv = () => {
    downloadCsvFile(`aura-orders-${stamp}.csv`, buildOrdersCsv(scopedOrders));
    onNotify?.('تم تصدير سجل الطلبات بصيغة CSV متوافقة مع Excel.');
  };

  const handleExportProductsCsv = () => {
    downloadCsvFile(`aura-products-${stamp}.csv`, buildProductsCsv(products, categories));
    onNotify?.('تم تصدير قائمة المنتجات والمخزون بصيغة CSV.');
  };

  const handleExportReportCsv = () => {
    downloadCsvFile(`aura-sales-report-${stamp}.csv`, buildSalesReportCsv(scopedOrders, rangeLabel));
    onNotify?.('تم تصدير ملخص تقرير المبيعات بصيغة CSV.');
  };

  const handleExportCustomersCsv = () => {
    downloadCsvFile(`aura-customers-${stamp}.csv`, buildCustomersCsv(scopedCustomers));
    onNotify?.('تم تصدير ملخص مشتريات الزبونات بصيغة CSV.');
  };

  return (
    <div className="space-y-6">
      {/* Date Range Filter & CSV Export Toolbar */}
      <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-extrabold text-[#26171C]">
              تصفية التقارير حسب الفترة الزمنية
            </h2>
            <p className="text-xs text-[#6F5B61]">
              الفترة المعروضة: <strong className="text-[#5B1B2E]">{rangeLabel}</strong> ({scopedOrders.length} طلب)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'كل الفترات' },
                { id: '7d', label: 'آخر 7 أيام' },
                { id: '30d', label: 'آخر 30 يوماً' },
                { id: 'custom', label: 'فترة مخصصة' },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setDateRange(preset.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  dateRange === preset.id
                    ? 'bg-[#5B1B2E] text-white'
                    : 'bg-[#FAF6F2] text-[#26171C] hover:bg-[#F6EAEB]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {dateRange === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#FAF6F2] p-3">
            <label className="flex items-center gap-2 text-xs font-bold text-[#26171C]">
              <span>من تاريخ:</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-lg border border-[#E9DFD6] bg-white px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-[#26171C]">
              <span>إلى تاريخ:</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-lg border border-[#E9DFD6] bg-white px-2.5 py-1.5 text-xs"
              />
            </label>
          </div>
        )}

        {/* Excel-Compatible CSV Exports */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E9DFD6] pt-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#26171C]">
            <FileSpreadsheet className="h-4 w-4 text-[#5B1B2E]" />
            <span>تصدير البيانات لبرنامج Excel (CSV عربي):</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportOrdersCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-3.5 py-2 text-xs font-bold text-[#26171C] hover:bg-[#F6EAEB]"
            >
              <Download className="h-3.5 w-3.5 text-[#5B1B2E]" />
              تصدير الطلبات
            </button>
            <button
              type="button"
              onClick={handleExportProductsCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-3.5 py-2 text-xs font-bold text-[#26171C] hover:bg-[#F6EAEB]"
            >
              <Download className="h-3.5 w-3.5 text-[#5B1B2E]" />
              تصدير المنتجات
            </button>
            <button
              type="button"
              onClick={handleExportReportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-3.5 py-2 text-xs font-bold text-[#26171C] hover:bg-[#F6EAEB]"
            >
              <Download className="h-3.5 w-3.5 text-[#5B1B2E]" />
              تصدير ملخص المبيعات
            </button>
            <button
              type="button"
              onClick={handleExportCustomersCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-3.5 py-2 text-xs font-bold text-[#26171C] hover:bg-[#F6EAEB]"
            >
              <Download className="h-3.5 w-3.5 text-[#5B1B2E]" />
              تصدير الزبونات
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
          <p className="font-label text-xs font-bold text-[#6F5B61]">إجمالي المبيعات</p>
          <p className="font-label mt-2 text-lg font-extrabold text-[#5B1B2E] tabular-nums sm:text-xl">
            {formatIQD(totalRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-[#6F5B61] tabular-nums">
            من {validOrders.length} طلب فعّال ({scopedCustomers.length} زبونة)
          </p>
        </div>

        <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
          <p className="font-label text-xs font-bold text-[#6F5B61]">متوسط قيمة الطلب</p>
          <p className="font-label mt-2 text-lg font-extrabold text-[#26171C] tabular-nums sm:text-xl">
            {formatIQD(avgOrderValue)}
          </p>
          <p className="mt-1 text-[11px] text-[#6F5B61] tabular-nums">
            {reviews.filter((r) => r.status !== 'hidden').length} تقييم منشور من الزبونات
          </p>
        </div>

        <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
          <p className="font-label text-xs font-bold text-[#6F5B61]">ملخص المخزون</p>
          <p className="font-label mt-2 text-lg font-extrabold text-amber-700 tabular-nums sm:text-xl">
            {totalInventoryUnits} قطعة
          </p>
          <p className="mt-1 text-[11px] text-[#6F5B61]">
            نفد: {outOfStockProducts.length} · منخفض: {lowStockProducts.length}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
          <p className="font-label text-xs font-bold text-[#6F5B61]">تنبيهات الصلاحية</p>
          <p className="font-label mt-2 text-lg font-extrabold text-rose-700 tabular-nums sm:text-xl">
            {expiryAlertProducts.length} منتج
          </p>
          <p className="mt-1 text-[11px] text-[#6F5B61]">
            ينتهي خلال 90 يوماً أو منتهٍ
          </p>
        </div>
      </div>

      {/* Order Status Summary */}
      <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#5B1B2E]" />
          <h2 className="font-heading text-base font-extrabold text-[#26171C]">
            توزيع حالات الطلبات
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-[#F6EAEB]/70 p-3.5 text-center">
            <p className="text-xs font-bold text-[#6F5B61]">قيد الانتظار</p>
            <p className="font-label mt-1 text-xl font-extrabold text-[#26171C] tabular-nums">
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
        <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
          <h3 className="font-heading text-sm font-extrabold text-[#26171C]">
            أكثر المنتجات مبيعاً ({rangeLabel})
          </h3>
          {topOrderedProducts.length === 0 ? (
            <p className="mt-3 text-xs text-[#6F5B61]">
              ستظهر هنا الإحصائيات تلقائياً فور استلام أول طلب فعلي ضمن هذه الفترة.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {topOrderedProducts.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF6F2] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-bold text-[#26171C]">{item.name}</span>
                  <div className="font-label flex items-center gap-3 tabular-nums">
                    <span className="text-[#6F5B61]">{item.qty} قطعة</span>
                    <span className="font-extrabold text-[#5B1B2E]">
                      {formatIQD(item.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
          <h3 className="font-heading text-sm font-extrabold text-[#26171C]">
            المبيعات حسب المحافظات العراقية
          </h3>
          {topGovernorates.length === 0 ? (
            <p className="mt-3 text-xs text-[#6F5B61]">
              لا توجد بيانات مبيعات مسجلة ضمن هذه الفترة بعد.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {topGovernorates.map(([gov, data]) => (
                <div
                  key={gov}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF6F2] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-bold text-[#26171C]">{gov}</span>
                  <div className="font-label flex items-center gap-3 tabular-nums">
                    <span className="text-[#6F5B61]">{data.orders} طلب</span>
                    <span className="font-extrabold text-[#5B1B2E]">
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
  categories: CategoryRecord[];
  onSaveProducts: (products: Product[]) => void;
  onNotify?: (message: string) => void;
}

export const AdminInventoryTab: React.FC<InventoryTabProps> = ({
  products,
  categories,
  onSaveProducts,
  onNotify,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'out-of-stock' | 'low-stock' | 'expiry'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = products.filter((p) => {
    if (filterMode === 'out-of-stock' && p.stockQuantity > 0) return false;
    if (filterMode === 'low-stock' && (p.stockQuantity <= 0 || p.stockQuantity > 5)) return false;
    if (filterMode === 'expiry') {
      const st = getExpiryStatus(p.expiryDate).status;
      if (st !== 'expired' && st !== 'expiring-soon') return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = `${p.name} ${p.brand} ${p.sku ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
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
          <h2 className="font-heading text-base font-extrabold text-[#26171C]">
            إدارة المخزون وتواريخ الصلاحية
          </h2>
          <p className="text-xs text-[#6F5B61]">
            عدّلي الكميات المتوفرة وراقبي تنبيهات النفاد والصلاحية مباشرة
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const stamp = new Date().toISOString().slice(0, 10);
            downloadCsvFile(`aura-inventory-${stamp}.csv`, buildProductsCsv(products, categories));
            onNotify?.('تم تصدير تقرير المخزون بصيغة CSV.');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9DFD6] bg-white px-3.5 py-2 text-xs font-bold text-[#26171C] hover:bg-[#F6EAEB]"
        >
          <Download className="h-3.5 w-3.5 text-[#5B1B2E]" />
          تصدير المخزون CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#6F5B61]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(sanitizeLiveInput(e.target.value, 60))}
            placeholder="بحث بالاسم أو الماركة أو رمز SKU..."
            className="h-10 w-full rounded-xl border border-[#E9DFD6] bg-white pr-9 pl-3 text-xs text-[#26171C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold ${
              filterMode === 'all' ? 'bg-[#26171C] text-white' : 'bg-[#F6EAEB] text-[#26171C]'
            }`}
          >
            الكل ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('out-of-stock')}
            className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold ${
              filterMode === 'out-of-stock' ? 'bg-rose-700 text-white' : 'bg-rose-50 text-rose-800'
            }`}
          >
            نفد ({products.filter((p) => p.stockQuantity <= 0).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('low-stock')}
            className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold ${
              filterMode === 'low-stock' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-800'
            }`}
          >
            منخفض ({products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= 5).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('expiry')}
            className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold ${
              filterMode === 'expiry' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-800'
            }`}
          >
            الصلاحية (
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
        <div className="rounded-3xl border border-[#E9DFD6] bg-white p-10 text-center">
          <p className="font-heading text-sm font-bold text-[#26171C]">
            لا توجد منتجات مطابقة ضمن هذا الفلتر حالياً.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((product) => {
            const expiry = getExpiryStatus(product.expiryDate);
            return (
              <div
                key={product.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#E9DFD6] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-sm font-extrabold text-[#26171C]">
                      {product.name}
                    </p>
                    {product.sku && (
                      <span className="font-label rounded-lg bg-[#F6EAEB] px-2 py-0.5 text-[10px] font-bold text-[#6F5B61]">
                        {product.sku}
                      </span>
                    )}
                    {product.stockQuantity <= 0 && (
                      <span className="rounded-lg bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        نفد المخزون
                      </span>
                    )}
                    {product.stockQuantity > 0 && product.stockQuantity <= 5 && (
                      <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        مخزون منخفض
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#6F5B61]">
                    {product.brand} · {getCategoryLabel(product.category, categories)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-1">
                    <button
                      type="button"
                      onClick={() => handleAdjustStock(product.id, product.stockQuantity - 1)}
                      aria-label={`إنقاص مخزون ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#26171C] hover:bg-[#F6EAEB]"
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
                      className="font-label h-8 w-14 rounded-lg bg-white text-center text-xs font-extrabold text-[#26171C] tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAdjustStock(product.id, product.stockQuantity + 1)}
                      aria-label={`زيادة مخزون ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#26171C] hover:bg-[#F6EAEB]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-[#6F5B61]" />
                    <input
                      type="date"
                      aria-label={`تاريخ صلاحية ${product.name}`}
                      value={product.expiryDate ?? ''}
                      onChange={(e) => handleUpdateExpiry(product.id, e.target.value)}
                      className="h-10 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-2.5 text-xs font-semibold text-[#26171C] focus:border-[#5B1B2E] focus:bg-white focus:outline-none"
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
  onNotify?: (message: string) => void;
}

export const AdminCustomersTab: React.FC<CustomersTabProps> = ({
  orders,
  storeName,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const customers = useMemo(() => aggregateCustomersFromOrders(orders), [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.name} ${c.phone} ${c.governorate}`.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-extrabold text-[#26171C]">
            سجل الزبونات الفعلي ({filtered.length})
          </h2>
          <p className="text-xs text-[#6F5B61]">
            مستخلص تلقائياً من الطلبات المسجلة (دون حسابات زبونات) لمتابعة المشتريات بسهولة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6F5B61]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(sanitizeLiveInput(e.target.value, 60))}
              placeholder="بحث بالاسم أو الهاتف أو المحافظة..."
              className="h-9 rounded-xl border border-[#E9DFD6] bg-white pr-8 pl-3 text-xs text-[#26171C]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              const stamp = new Date().toISOString().slice(0, 10);
              downloadCsvFile(`aura-customers-${stamp}.csv`, buildCustomersCsv(filtered));
              onNotify?.('تم تصدير سجل الزبونات بصيغة CSV.');
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E9DFD6] bg-white px-3.5 text-xs font-bold text-[#26171C] hover:bg-[#F6EAEB]"
          >
            <Download className="h-3.5 w-3.5 text-[#5B1B2E]" />
            تصدير CSV
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E9DFD6] bg-[#F6EAEB]/50 p-10 text-center">
          <Users className="mx-auto h-8 w-8 text-[#5B1B2E]" />
          <p className="font-heading mt-3 text-sm font-bold text-[#26171C]">
            لا توجد بيانات زبونات مطابقة
          </p>
          <p className="mt-1 text-xs text-[#6F5B61]">
            عند استلام الطلبات من المتجر ستظهر هنا قائمة الزبونات مع إجمالي مشترياتهن وعدد الطلبات.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((customer) => {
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
                className="flex flex-col gap-3 rounded-2xl border border-[#E9DFD6] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-heading text-sm font-extrabold text-[#26171C]">
                    {customer.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6F5B61]">
                    <span dir="ltr" className="tabular-nums">
                      {customer.phone}
                    </span>{' '}
                    · {customer.governorate}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-label rounded-xl bg-[#F6EAEB] px-3 py-1.5 text-xs font-bold text-[#26171C] tabular-nums">
                    {customer.ordersCount} طلب
                  </span>
                  <span className="font-label text-sm font-extrabold text-[#5B1B2E] tabular-nums">
                    {formatIQD(customer.totalSpent)}
                  </span>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label inline-flex items-center gap-1.5 rounded-xl bg-[#26171C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#413350]"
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
  onUpdateReviewStatus: (reviewId: string, status: ReviewStatus) => void;
  onDeleteReview: (reviewId: string) => void;
  onNotify?: (message: string) => void;
}

export const AdminOffersCouponsTab: React.FC<OffersCouponsTabProps> = ({
  coupons,
  offers,
  reviews,
  products,
  onSaveCoupons,
  onSaveOffers,
  onUpdateReviewStatus,
  onDeleteReview,
  onNotify,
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

  const [reviewFilter, setReviewFilter] = useState<'all' | ReviewStatus | 'verified'>('all');
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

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
    onNotify?.(`تمت إضافة كوبون الخصم ${cleanCode}.`);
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
    onNotify?.(`تم حذف الكوبون ${code}.`);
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
    onNotify?.('تم نشر إعلان العرض الجديد.');
    setOfferTitle('');
    setOfferDesc('');
    setOfferCode('');
  };

  const handleDeleteOffer = (id: string) => {
    onSaveOffers(offers.filter((o) => o.id !== id));
    onNotify?.('تم حذف العرض.');
  };

  const filteredReviews = reviews.filter((rev) => {
    const status = rev.status ?? 'approved';
    if (reviewFilter === 'verified') return Boolean(rev.isVerifiedPurchase);
    if (reviewFilter !== 'all' && status !== reviewFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Coupons CRUD */}
        <div className="space-y-4 rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#5B1B2E]" />
            <h2 className="font-heading text-base font-extrabold text-[#26171C]">
              إدارة كوبونات الخصم ({coupons.length})
            </h2>
          </div>

          <form onSubmit={handleAddCoupon} className="space-y-3 rounded-2xl bg-[#FAF6F2] p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                maxLength={24}
                value={couponCode}
                onChange={(e) => setCouponCode(sanitizePromoCodeInput(e.target.value))}
                placeholder="الكود (مثل EID20)"
                className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs font-bold uppercase"
              />
              <input
                type="number"
                min={1}
                max={80}
                value={couponPercent}
                onChange={(e) => setCouponPercent(e.target.value)}
                placeholder="نسبة الخصم %"
                className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs tabular-nums"
              />
              <input
                type="number"
                min={0}
                step={5000}
                value={couponMin}
                onChange={(e) => setCouponMin(e.target.value)}
                placeholder="حد أدنى للطلب د.ع (اختياري)"
                className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs tabular-nums"
              />
              <input
                type="date"
                value={couponExpiry}
                onChange={(e) => setCouponExpiry(e.target.value)}
                className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
              />
            </div>
            <input
              type="text"
              maxLength={80}
              value={couponLabel}
              onChange={(e) => setCouponLabel(sanitizeLiveInput(e.target.value, 80))}
              placeholder="وصف الكوبون (مثال: خصم العيد 20%)"
              className="h-10 w-full rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
            />
            {couponErr && <p className="text-xs font-bold text-rose-700">{couponErr}</p>}
            <button
              type="submit"
              className="font-label inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#5B1B2E] px-4 text-xs font-bold text-white hover:bg-[#431220]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>إضافة كوبون</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {coupons.map((coupon) => (
              <div
                key={coupon.code}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E9DFD6] p-3.5"
              >
                <div>
                  <span className="font-label text-sm font-extrabold text-[#5B1B2E]">
                    {coupon.code}
                  </span>
                  <span className="mx-2 text-xs text-[#6F5B61]">·</span>
                  <span className="text-xs font-bold text-[#26171C]">
                    {Math.round(coupon.discountRate * 100)}%
                  </span>
                  <p className="mt-0.5 text-[11px] text-[#6F5B61]">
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
                        : 'border-[#E9DFD6] bg-[#FAF6F2] text-[#6F5B61]'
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
        <div className="space-y-4 rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs">
          <h2 className="font-heading text-base font-extrabold text-[#26171C]">
            إدارة إعلانات العروض بالواجهة ({offers.length})
          </h2>

          <form onSubmit={handleAddOffer} className="space-y-3 rounded-2xl bg-[#FAF6F2] p-4">
            <input
              type="text"
              maxLength={120}
              value={offerTitle}
              onChange={(e) => setOfferTitle(sanitizeLiveInput(e.target.value, 120))}
              placeholder="عنوان العرض"
              className="h-10 w-full rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs font-bold"
            />
            <textarea
              rows={2}
              maxLength={320}
              value={offerDesc}
              onChange={(e) => setOfferDesc(sanitizeLiveInput(e.target.value, 320))}
              placeholder="تفاصيل العرض..."
              className="w-full rounded-xl border border-[#E9DFD6] bg-white p-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                maxLength={24}
                value={offerCode}
                onChange={(e) => setOfferCode(sanitizePromoCodeInput(e.target.value))}
                placeholder="كود مرتبط (اختياري)"
                className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs uppercase"
              />
              <input
                type="text"
                maxLength={40}
                value={offerDateLabel}
                onChange={(e) => setOfferDateLabel(sanitizeLiveInput(e.target.value, 40))}
                placeholder="وسم (مثل عرض الأسبوع)"
                className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
              />
            </div>
            <button
              type="submit"
              className="font-label inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#26171C] px-4 text-xs font-bold text-white hover:bg-[#413350]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>نشر العرض</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[#E9DFD6] p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#26171C]">{offer.title}</p>
                  <p className="mt-1 text-[11px] text-[#6F5B61]">{offer.description}</p>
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

      {/* Customer Reviews Moderation */}
      <div className="rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-[#5B1B2E]" />
            <div>
              <h2 className="font-heading text-base font-extrabold text-[#26171C]">
                إدارة ومراجعة تقييمات الزبونات ({reviews.length})
              </h2>
              <p className="text-[11px] text-[#6F5B61]">
                اعتمادي أو أخفي أو احذفي التقييمات، مع تمييز واضح بين «الشراء الموثّق» والمشاركات
                العامة
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `الكل (${reviews.length})` },
                {
                  id: 'approved',
                  label: `معتمد (${reviews.filter((r) => (r.status ?? 'approved') === 'approved').length})`,
                },
                {
                  id: 'hidden',
                  label: `مخفي (${reviews.filter((r) => r.status === 'hidden').length})`,
                },
                {
                  id: 'verified',
                  label: `شراء موثّق (${reviews.filter((r) => r.isVerifiedPurchase).length})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                  reviewFilter === f.id
                    ? 'bg-[#5B1B2E] text-white'
                    : 'bg-[#FAF6F2] text-[#26171C] hover:bg-[#F6EAEB]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <p className="rounded-2xl bg-[#FAF6F2] p-6 text-center text-xs text-[#6F5B61]">
            لا توجد تقييمات مطابقة ضمن هذا الفلتر حالياً.
          </p>
        ) : (
          <div className="space-y-2.5">
            {filteredReviews.map((rev) => {
              const prodName =
                products.find((p) => p.id === rev.productId)?.name ?? 'منتج محذوف';
              const status = rev.status ?? 'approved';
              const isHidden = status === 'hidden';

              return (
                <div
                  key={rev.id}
                  className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start sm:justify-between ${
                    isHidden
                      ? 'border-dashed border-amber-300 bg-amber-50/40'
                      : 'border-[#E9DFD6] bg-[#FAF6F2]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#26171C]">
                        {rev.authorName}
                      </span>
                      <span className="text-xs text-[#6F5B61]">· {prodName}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#5B1B2E]">
                        {rev.rating}/5 ★
                      </span>
                      {rev.isVerifiedPurchase && rev.verifiedOrderId ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                          <BadgeCheck className="h-3 w-3" />
                          شراء موثّق (#{rev.verifiedOrderId})
                        </span>
                      ) : (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#6F5B61] border border-[#E9DFD6]">
                          مشاركة عامة (غير موثّق)
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isHidden
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {isHidden ? 'مخفي من الواجهة' : 'ظاهر في الواجهة'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#26171C]">{rev.comment}</p>
                    <p className="mt-1 text-[10px] text-[#6F5B61]">
                      {new Date(rev.createdAt).toLocaleString('ar-IQ')}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {isHidden ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateReviewStatus(rev.id, 'approved');
                          onNotify?.('تم اعتماد التقييم وإظهاره للزبونات.');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        اعتماد وإظهار
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateReviewStatus(rev.id, 'hidden');
                          onNotify?.('تم إخفاء التقييم من الواجهة العامة.');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        إخفاء
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeletingReviewId(rev.id)}
                      aria-label="حذف التقييم"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AdminConfirmModal
        open={Boolean(deletingReviewId)}
        title="تأكيد حذف التقييم"
        description="هل أنتِ متأكدة من حذف هذا التقييم نهائياً؟ يمكنكِ اختيار «إخفاء» بدلاً من الحذف إذا أردتِ الاحتفاظ بالسجل."
        confirmLabel="حذف نهائياً"
        onConfirm={() => {
          if (deletingReviewId) {
            onDeleteReview(deletingReviewId);
            onNotify?.('تم حذف التقييم نهائياً.');
          }
          setDeletingReviewId(null);
        }}
        onCancel={() => setDeletingReviewId(null)}
      />
    </div>
  );
};
