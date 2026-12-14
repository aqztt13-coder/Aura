import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FolderTree,
  LayoutTemplate,
  MessageSquare,
  Package,
  Palette,
  ShieldCheck,
  X,
} from 'lucide-react';

interface AdminConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const AdminConfirmModal: React.FC<AdminConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel = 'تأكيد الإجراء',
  cancelLabel = 'إلغاء',
  tone = 'danger',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  const confirmClass =
    tone === 'danger'
      ? 'bg-rose-600 text-white hover:bg-rose-700'
      : tone === 'warning'
        ? 'bg-amber-600 text-white hover:bg-amber-700'
        : 'bg-aura-burgundy text-white hover:bg-aura-burgundy-dark';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-aura-velvet/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-aura-border bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              tone === 'danger'
                ? 'bg-rose-50 text-rose-700'
                : tone === 'warning'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-aura-blush text-aura-burgundy'
            }`}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 id="admin-confirm-title" className="font-heading text-lg font-bold text-aura-ink">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-aura-muted">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-aura-border bg-aura-ivory px-4 py-2.5 text-xs font-bold text-aura-ink transition hover:bg-aura-cream"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-5 py-2.5 text-xs font-bold shadow-sm transition ${confirmClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface AdminGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const GUIDE_SECTIONS = [
  {
    icon: Palette,
    title: '1. تخصيص هوية المتجر وألوانه',
    body: 'من تبويب «تخصيص المتجر» يمكنكِ تعديل اسم المتجر والشعار الرسمي والأيقونة (Favicon) والألوان الرئيسية وروابط التواصل وأجور التوصيل لكل محافظة وإعدادات الظهور في البحث دون تعديل أي سطر برمجي.',
  },
  {
    icon: FolderTree,
    title: '2. إدارة الأقسام والماركات',
    body: 'من تبويب «الأقسام والماركات» أضيفي أقساماً رئيسية أو فرعية وماركات بشعاراتها، ورتّبي أولوية ظهورها أو أخفيها مؤقتاً. عند تعديل اسم ماركة أو حذف قسم، تتم حماية ارتباطات المنتجات تلقائياً.',
  },
  {
    icon: LayoutTemplate,
    title: '3. إدارة محتوى الموقع والبنرات',
    body: 'من تبويب «محتوى الموقع» تحكّمي بصور ونصوص البانر الرئيسي والبنرات الترويجية، وأظهري أو أخفي أقسام الصفحة الرئيسية، وعدّلي صفحات «عن المتجر»، «التوصيل»، «الاسترجاع»، «الأسئلة الشائعة»، و«الخصوصية».',
  },
  {
    icon: Package,
    title: '4. دقة الطلبات والمخزون',
    body: 'كل طلب يحصل على رقم مرجعي فريد غير قابل للتكرار، ويُخصم المخزون تلقائياً عند الطلب. عند تحويل حالة الطلب إلى «ملغي»، يُعاد المخزون مرة واحدة فقط دون مضاعفة، ويُمنع تجاوز الكمية المتوفرة.',
  },
  {
    icon: FileSpreadsheet,
    title: '5. التقارير وتصدير Excel (CSV)',
    body: 'من تبويب «التقارير» راقبي المبيعات حسب الفترة الزمنية والمحافظات وتنبيهات المخزون والصلاحية، وصدّري الطلبات والمنتجات والتقارير وسجل الزبونات بملفات CSV عربية متوافقة مباشرة مع Excel.',
  },
  {
    icon: MessageSquare,
    title: '6. الإشراف على تقييمات الزبونات',
    body: 'من تبويب «العروض والتقييمات» يمكنكِ اعتماد التقييمات أو إخفاؤها أو حذفها. شارة «شراء موثّق» تُمنح حصراً عند مطابقة رقم طلب فعلي غير ملغي ورقم الهاتف، ولا يمكن تزويرها.',
  },
  {
    icon: Database,
    title: '7. النسخ الاحتياطي والاستعادة',
    body: 'من تبويب «النسخ الاحتياطي» احفظي نسخة JSON كاملة تشمل جميع المنتجات وصورها والطلبات والإعدادات. عند الاستعادة، يتم فحص الملف وعرض معاينة شاملة وطلب تأكيدكِ قبل استبدال البيانات.',
  },
];

export const AdminGuideModal: React.FC<AdminGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-aura-velvet/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-guide-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-aura-border bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-aura-border bg-aura-ivory px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-aura-burgundy text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 id="admin-guide-title" className="font-heading text-lg font-bold text-aura-ink">
                دليل المدير السريع
              </h3>
              <p className="text-xs text-aura-muted">
                ملخص عملي لإدارة متجر أورا وتخصيصه بالكامل بسهولة وأمان
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الدليل"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-aura-border bg-white text-aura-ink transition hover:bg-aura-blush"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto p-6">
          {GUIDE_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.title}
                className="flex items-start gap-3 rounded-2xl border border-aura-border bg-aura-ivory/60 p-4"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-aura-blush text-aura-burgundy">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-heading text-sm font-bold text-aura-ink">{sec.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-aura-muted">{sec.body}</p>
                </div>
              </div>
            );
          })}

          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <p className="leading-relaxed">
              تُغلق جلسة الإدارة تلقائياً بعد 15 دقيقة من عدم النشاط أو عند إغلاق الصفحة لحماية بيانات
              المتجر، كما يُنصح بتنزيل نسخة احتياطية بشكل دوري بعد التحديثات الكبيرة.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-aura-border bg-aura-ivory/70 px-6 py-3.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-aura-muted">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            جميع التعديلات تُحفظ محلياً وتنعكس فوراً في الواجهة
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-aura-burgundy px-5 py-2 text-xs font-bold text-white transition hover:bg-aura-burgundy-dark"
          >
            فهمت، لنبدأ
          </button>
        </div>
      </div>
    </div>
  );
};
