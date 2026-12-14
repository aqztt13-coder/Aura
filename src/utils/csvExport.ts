import { CategoryRecord, CustomerSummary, Order, Product } from '../types';
import { getCategoryLabel, getExpiryStatus } from './storeLogic';

const UTF8_BOM = '\uFEFF';
const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

/**
 * Formats a single CSV cell safely for Excel:
 * - Neutralizes CSV formula injection (=, +, -, @, tab, CR)
 * - Escapes quotes and wraps every cell in double quotes
 */
export function formatCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const clean = raw.replace(/\r?\n/g, ' ').trim();
  const neutralized = FORMULA_PREFIX_RE.test(clean) ? `'${clean}` : clean;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

function buildCsvDocument(headers: string[], rows: (string | number | boolean | null | undefined)[][]): string {
  const headerLine = headers.map(formatCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(formatCsvCell).join(','));
  return `${UTF8_BOM}${[headerLine, ...dataLines].join('\r\n')}`;
}

export function buildOrdersCsv(orders: Order[]): string {
  const headers = [
    'رقم الطلب',
    'تاريخ الطلب',
    'اسم الزبونة',
    'رقم الهاتف',
    'المحافظة',
    'العنوان',
    'الحالة',
    'المنتجات',
    'المجموع الفرعي (د.ع)',
    'الخصم (د.ع)',
    'كود الخصم',
    'أجور التوصيل (د.ع)',
    'الإجمالي (د.ع)',
    'استرجاع المخزون',
    'ملاحظات',
  ];

  const rows = orders.map((order) => [
    order.id,
    order.createdAt,
    order.customerName,
    order.customerPhone,
    order.governorate,
    order.address,
    order.status,
    order.items
      .map((i) => `${i.productName} (${i.variantLabel}) × ${i.quantity}`)
      .join(' | '),
    order.subtotal,
    order.discount,
    order.promoCode ?? '',
    order.deliveryFee,
    order.total,
    order.stockRestored ? 'نعم' : 'لا',
    order.notes ?? '',
  ]);

  return buildCsvDocument(headers, rows);
}

export function buildProductsCsv(products: Product[], categories?: CategoryRecord[]): string {
  const headers = [
    'المعرّف',
    'رمز SKU',
    'اسم المنتج',
    'الماركة',
    'القسم',
    'السعر (د.ع)',
    'السعر السابق (د.ع)',
    'المخزون',
    'التوفر',
    'تاريخ الصلاحية',
    'حالة الصلاحية',
    'الأكثر طلباً',
    'وصل حديثاً',
  ];

  const rows = products.map((product) => {
    const expiry = getExpiryStatus(product.expiryDate);
    const expiryLabel =
      expiry.status === 'expired'
        ? 'منتهي الصلاحية'
        : expiry.status === 'expiring-soon'
          ? `قريب الانتهاء (${expiry.daysRemaining} يوم)`
          : expiry.status === 'valid'
            ? 'صالح'
            : 'غير محدد';

    return [
      product.id,
      product.sku ?? '',
      product.name,
      product.brand,
      getCategoryLabel(product.category, categories),
      product.price,
      product.oldPrice ?? '',
      product.stockQuantity,
      product.inStock && product.stockQuantity > 0 ? 'متوفر' : 'نفد',
      product.expiryDate ?? '',
      expiryLabel,
      product.isBestseller ? 'نعم' : 'لا',
      product.isNew ? 'نعم' : 'لا',
    ];
  });

  return buildCsvDocument(headers, rows);
}

export function buildCustomersCsv(customers: CustomerSummary[]): string {
  const headers = [
    'اسم الزبونة',
    'رقم الهاتف',
    'المحافظة',
    'عدد الطلبات',
    'إجمالي الإنفاق (د.ع)',
    'آخر طلب',
  ];

  const rows = customers.map((customer) => [
    customer.name,
    customer.phone,
    customer.governorate,
    customer.ordersCount,
    customer.totalSpent,
    customer.lastOrderAt,
  ]);

  return buildCsvDocument(headers, rows);
}

export function buildSalesReportCsv(orders: Order[], rangeLabel: string): string {
  const activeOrders = orders.filter((o) => o.status !== 'ملغي');
  const totalRevenue = activeOrders.reduce((acc, o) => acc + o.total, 0);
  const totalDiscount = activeOrders.reduce((acc, o) => acc + o.discount, 0);
  const deliveredCount = orders.filter((o) => o.status === 'تم التوصيل').length;
  const cancelledCount = orders.filter((o) => o.status === 'ملغي').length;
  const avgOrder = activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

  const byGov = new Map<string, { count: number; revenue: number }>();
  for (const order of activeOrders) {
    const cur = byGov.get(order.governorate) ?? { count: 0, revenue: 0 };
    cur.count += 1;
    cur.revenue += order.total;
    byGov.set(order.governorate, cur);
  }

  const headers = ['القسم', 'البند', 'القيمة', 'تفاصيل إضافية'];
  const rows: (string | number)[][] = [
    ['ملخص التقرير', 'الفترة الزمنية', rangeLabel, ''],
    ['ملخص التقرير', 'إجمالي الطلبات', orders.length, `المكتملة: ${deliveredCount} | الملغاة: ${cancelledCount}`],
    ['ملخص التقرير', 'إجمالي المبيعات (د.ع)', totalRevenue, 'بعد استبعاد الطلبات الملغاة'],
    ['ملخص التقرير', 'متوسط قيمة الطلب (د.ع)', avgOrder, ''],
    ['ملخص التقرير', 'إجمالي الخصومات الممنوحة (د.ع)', totalDiscount, ''],
  ];

  for (const [gov, stats] of Array.from(byGov.entries()).sort((a, b) => b[1].revenue - a[1].revenue)) {
    rows.push(['المبيعات حسب المحافظة', gov, stats.revenue, `عدد الطلبات: ${stats.count}`]);
  }

  return buildCsvDocument(headers, rows);
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJsonFile(filename: string, payload: unknown): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.json') ? filename : `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
