import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileJson,
  Image as ImageIcon,
  RefreshCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  createBackupPayload,
  validateAndPreviewBackup,
} from '../data/storeRepository';
import {
  BackupPreviewSummary,
  StoreBackupPayload,
  StoreDataSnapshot,
} from '../types';
import { downloadJsonFile } from '../utils/csvExport';
import { AdminConfirmModal } from './AdminConfirmModal';

interface AdminBackupTabProps {
  snapshot: StoreDataSnapshot;
  onRestoreBackup: (payload: StoreBackupPayload) => void;
  onNotify: (message: string) => void;
}

export const AdminBackupTab: React.FC<AdminBackupTabProps> = ({
  snapshot,
  onRestoreBackup,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingPayload, setPendingPayload] = useState<StoreBackupPayload | null>(null);
  const [preview, setPreview] = useState<BackupPreviewSummary | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleExportBackup = () => {
    const payload = createBackupPayload(snapshot);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    downloadJsonFile(`aura-store-backup-${stamp}.json`, payload);
    const msg = 'تم إنشاء وتنزيل ملف النسخة الاحتياطية الكاملة بنجاح.';
    setStatusMessage(msg);
    onNotify(msg);
  };

  const handleSelectBackupFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setStatusMessage(null);
    setValidationErrors([]);
    setPendingPayload(null);
    setPreview(null);
    setSelectedFileName(file.name);

    if (!file.name.toLowerCase().endsWith('.json') && file.type && !file.type.includes('json')) {
      setValidationErrors(['يرجى اختيار ملف نسخة احتياطية بصيغة JSON فقط (.json).']);
      return;
    }

    try {
      const text = await file.text();
      const result = validateAndPreviewBackup(text);
      if (!result.valid || !result.payload || !result.preview) {
        setValidationErrors(
          result.errors.length > 0
            ? result.errors
            : ['تعذر التحقق من صلاحية ملف النسخة الاحتياطية.']
        );
        return;
      }

      setPendingPayload(result.payload);
      setPreview(result.preview);
    } catch {
      setValidationErrors(['تعذر قراءة الملف المحدد. تأكدي من أنه ملف JSON سليم وغير تالف.']);
    }
  };

  const handleConfirmRestore = () => {
    if (!pendingPayload) return;
    onRestoreBackup(pendingPayload);
    setConfirmOpen(false);
    setPendingPayload(null);
    setPreview(null);
    setSelectedFileName('');
    setValidationErrors([]);
    const msg = 'تمت استعادة النسخة الاحتياطية بنجاح وتحديث جميع بيانات المتجر وصور المنتجات.';
    setStatusMessage(msg);
    onNotify(msg);
  };

  const currentImagesCount = snapshot.products.reduce(
    (sum, p) => sum + p.images.filter((src) => src.startsWith('data:image/')).length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Export Backup Card */}
        <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-aura-blush text-aura-burgundy">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-aura-ink">
                تصدير نسخة احتياطية كاملة (JSON)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-aura-muted">
                احفظي نسخة شاملة تضم المنتجات، الأقسام، الماركات، الطلبات، المخزون، الإعدادات،
                المحتوى، العروض، الكوبونات، التقييمات، وجميع الصور المرفوعة مع رقم الإصدار وتاريخ
                الإنشاء.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-aura-border bg-aura-ivory p-3 text-center">
              <p className="text-[11px] font-bold text-aura-muted">المنتجات</p>
              <p className="mt-0.5 font-heading text-lg font-extrabold text-aura-ink">
                {snapshot.products.length}
              </p>
            </div>
            <div className="rounded-2xl border border-aura-border bg-aura-ivory p-3 text-center">
              <p className="text-[11px] font-bold text-aura-muted">الطلبات</p>
              <p className="mt-0.5 font-heading text-lg font-extrabold text-aura-ink">
                {snapshot.orders.length}
              </p>
            </div>
            <div className="rounded-2xl border border-aura-border bg-aura-ivory p-3 text-center">
              <p className="text-[11px] font-bold text-aura-muted">الأقسام والماركات</p>
              <p className="mt-0.5 font-heading text-lg font-extrabold text-aura-ink">
                {snapshot.categories.length + snapshot.brands.length}
              </p>
            </div>
            <div className="rounded-2xl border border-aura-border bg-aura-ivory p-3 text-center">
              <p className="text-[11px] font-bold text-aura-muted">التقييمات والعروض</p>
              <p className="mt-0.5 font-heading text-lg font-extrabold text-aura-ink">
                {snapshot.reviews.length + snapshot.offers.length}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-aura-border bg-aura-ivory/60 px-4 py-3 text-xs text-aura-muted">
            <span className="inline-flex items-center gap-1.5">
              <ImageIcon className="h-4 w-4 text-aura-burgundy" />
              الصور المرفوعة المضمّنة حالياً: <strong className="text-aura-ink">{currentImagesCount}</strong>
            </span>
            <span className="font-bold text-aura-ink">إصدار التنسيق: v1</span>
          </div>

          <button
            type="button"
            onClick={handleExportBackup}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-aura-burgundy px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-aura-burgundy-dark"
          >
            <Download className="h-4 w-4" />
            تنزيل النسخة الاحتياطية الآن
          </button>
        </div>

        {/* Restore Backup Card */}
        <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-aura-gold/15 text-aura-burgundy">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-aura-ink">
                استعادة من نسخة احتياطية
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-aura-muted">
                ارفعي ملف النسخة الاحتياطية (JSON) لفحصه تلقائياً ومعاينة محتوياته قبل استبدال
                البيانات الحالية. الملفات غير الصالحة أو الناقصة يتم رفضها بأمان دون التأثير على
                متجركِ.
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleSelectBackupFile}
            className="hidden"
          />

          <div className="mt-5 rounded-2xl border-2 border-dashed border-aura-border bg-aura-ivory/60 p-6 text-center">
            <FileJson className="mx-auto h-9 w-9 text-aura-burgundy/70" />
            <p className="mt-2 text-sm font-bold text-aura-ink">
              {selectedFileName ? `الملف المختار: ${selectedFileName}` : 'اختاري ملف نسخة احتياطية (.json)'}
            </p>
            <p className="mt-1 text-xs text-aura-muted">
              يتم التحقق من البنية والأمان قبل عرض المعاينة
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-aura-burgundy bg-white px-5 py-2.5 text-xs font-bold text-aura-burgundy transition hover:bg-aura-blush"
            >
              <Upload className="h-4 w-4" />
              اختيار ملف للفحص والمعاينة
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-aura-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>لا يتم تعديل رمز دخول الإدارة عند استعادة النسخة الاحتياطية لحماية أمانكِ.</span>
          </div>
        </div>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-3xl border border-rose-200 bg-rose-50 p-5 text-rose-900"
        >
          <div className="flex items-center gap-2 font-heading text-sm font-bold">
            <AlertTriangle className="h-5 w-5 text-rose-600" />
            <span>تعذر قبول ملف النسخة الاحتياطية — لم يتم تعديل بياناتكِ الحالية</span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pr-5 text-xs leading-relaxed">
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Success Banner */}
      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-xs font-bold text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Backup Preview Before Applying */}
      {preview && pendingPayload && (
        <div className="rounded-3xl border-2 border-aura-burgundy/30 bg-white p-6 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-aura-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-heading text-base font-bold text-aura-ink">
                  معاينة محتوى النسخة الاحتياطية (صالحة للاستعادة)
                </h4>
                <p className="text-xs text-aura-muted">
                  المتجر: <strong className="text-aura-ink">{preview.storeName}</strong> · تاريخ
                  الإنشاء:{' '}
                  <strong className="text-aura-ink">
                    {new Date(preview.exportedAt).toLocaleString('ar-IQ')}
                  </strong>{' '}
                  · الإصدار v{preview.formatVersion}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPendingPayload(null);
                setPreview(null);
                setSelectedFileName('');
              }}
              className="rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2 text-xs font-bold text-aura-muted hover:text-aura-ink"
            >
              إلغاء المعاينة
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'المنتجات', value: preview.productsCount },
              { label: 'الأقسام', value: preview.categoriesCount },
              { label: 'الماركات', value: preview.brandsCount },
              { label: 'الطلبات', value: preview.ordersCount },
              { label: 'الكوبونات', value: preview.couponsCount },
              { label: 'العروض والإشعارات', value: preview.offersCount },
              { label: 'التقييمات', value: preview.reviewsCount },
              { label: 'الصور المضمّنة', value: preview.embeddedImagesCount },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-aura-border bg-aura-ivory/70 p-3.5 text-center"
              >
                <p className="text-[11px] font-bold text-aura-muted">{item.label}</p>
                <p className="mt-1 font-heading text-xl font-extrabold text-aura-burgundy">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <span className="inline-flex items-center gap-2 font-bold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
              تنبيه: تطبيق الاستعادة سيستبدل جميع بيانات المتجر الحالية بمحتوى هذه النسخة.
            </span>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-aura-burgundy px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-aura-burgundy-dark"
            >
              <RefreshCcw className="h-4 w-4" />
              تطبيق الاستعادة الآن
            </button>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={confirmOpen}
        title="تأكيد استعادة النسخة الاحتياطية"
        description={`هل أنتِ متأكدة من استبدال جميع بيانات المتجر الحالية ببيانات النسخة الاحتياطية (${preview?.productsCount ?? 0} منتج، ${preview?.ordersCount ?? 0} طلب، ${preview?.categoriesCount ?? 0} قسم)؟ يُفضل تنزيل نسخة من البيانات الحالية أولاً قبل المتابعة.`}
        confirmLabel="نعم، استعادة البيانات"
        cancelLabel="تراجع"
        tone="warning"
        onConfirm={handleConfirmRestore}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
