import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  LayoutTemplate,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CategoryRecord,
  FeaturedSectionsConfig,
  HeroBanner,
  InfoPageId,
  PromoBanner,
  QuickFilterId,
  SiteContentConfig,
} from '../types';
import {
  sanitizePlainText,
  validateUploadedImageFile,
  validateUserImageUrl,
} from '../utils/security';
import { QUICK_FILTERS } from '../utils/storeLogic';
import { AdminConfirmModal } from './AdminConfirmModal';

interface AdminContentTabProps {
  siteContent: SiteContentConfig;
  categories: CategoryRecord[];
  onSaveSiteContent: (content: SiteContentConfig) => void;
  onNotify: (message: string) => void;
}

const INFO_PAGE_TABS: { id: InfoPageId; label: string }[] = [
  { id: 'about', label: 'عن المتجر' },
  { id: 'shipping', label: 'الشحن والتوصيل' },
  { id: 'returns', label: 'الاستبدال والاسترجاع' },
  { id: 'faq', label: 'الأسئلة الشائعة' },
  { id: 'privacy', label: 'سياسة الخصوصية' },
];

const FEATURED_SECTION_TOGGLES: { key: keyof FeaturedSectionsConfig; label: string; desc: string }[] =
  [
    {
      key: 'showCategories',
      label: 'أقسام المتجر السريعة',
      desc: 'شريط استكشاف الأقسام في أعلى الصفحة الرئيسية',
    },
    {
      key: 'showOffersStrip',
      label: 'شريط العروض وأكواد الخصم',
      desc: 'إبراز الإعلانات والعروض الترويجية النشطة',
    },
    {
      key: 'showBestSellers',
      label: 'قسم الأكثر طلباً',
      desc: 'عرض المنتجات الأكثر مبيعاً وتقييماً',
    },
    {
      key: 'showBrands',
      label: 'العلامات التجارية المختارة',
      desc: 'عرض شريط الماركات المميزة مع شعاراتها',
    },
    {
      key: 'showCuratedEdits',
      label: 'مجموعات أورا المختارة',
      desc: 'بطاقات الروتين والعناية السريعة',
    },
    {
      key: 'showBeautyJournal',
      label: 'مجلة أورا للجمال',
      desc: 'مقالات الروتين ونصائح العناية',
    },
    {
      key: 'showReviewsSpotlight',
      label: 'آراء وتجارب الزبونات',
      desc: 'عرض أبرز التقييمات المعتمدة',
    },
    {
      key: 'showFullCatalog',
      label: 'عرض الكتالوج الكامل',
      desc: 'شبكة المنتجات الشاملة أسفل الصفحة الرئيسية',
    },
  ];

export const AdminContentTab: React.FC<AdminContentTabProps> = ({
  siteContent,
  categories,
  onSaveSiteContent,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<'hero' | 'promos' | 'sections' | 'pages'>('hero');
  const [selectedPageId, setSelectedPageId] = useState<InfoPageId>('about');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deletingHeroId, setDeletingHeroId] = useState<string | null>(null);
  const [deletingPromoId, setDeletingPromoId] = useState<string | null>(null);

  const sortedHeroes = [...siteContent.heroBanners].sort((a, b) => a.order - b.order);
  const sortedPromos = [...siteContent.promoBanners].sort((a, b) => a.order - b.order);

  const readImageFile = async (
    file: File,
    onLoaded: (dataUrl: string) => void
  ): Promise<void> => {
    const check = await validateUploadedImageFile(file);
    if (!check.valid) {
      setErrorMsg(check.error ?? 'صورة غير صالحة.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setErrorMsg(null);
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Hero banner mutations
  const updateHero = (id: string, patch: Partial<HeroBanner>) => {
    onSaveSiteContent({
      ...siteContent,
      heroBanners: siteContent.heroBanners.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  const handleAddHero = () => {
    const nextOrder = siteContent.heroBanners.reduce((m, b) => Math.max(m, b.order), 0) + 1;
    const baseImg = siteContent.heroBanners[0]?.image ?? '/src/assets/images/aura_luxury_hero_1797250411782.jpg';
    const created: HeroBanner = {
      id: `hero-${Date.now().toString(36)}`,
      kicker: 'تشكيلة الموسم الجديدة',
      title: 'إطلالة أنثوية راقية تليق بكِ',
      subtitle: 'اكتشفي أحدث العطور ومستحضرات العناية المختارة بعناية.',
      image: baseImg,
      primaryCtaLabel: 'اكتشفي التشكيلة',
      primaryCtaFilter: 'newest',
      secondaryCtaLabel: 'العروض الحالية',
      secondaryCtaFilter: 'offers',
      isVisible: true,
      order: nextOrder,
    };
    onSaveSiteContent({
      ...siteContent,
      heroBanners: [...siteContent.heroBanners, created],
    });
    onNotify('تمت إضافة بانر رئيسي جديد.');
  };

  const handleReorderHero = (id: string, dir: -1 | 1) => {
    const list = [...sortedHeroes];
    const idx = list.findIndex((b) => b.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    onSaveSiteContent({
      ...siteContent,
      heroBanners: list.map((b, i) => ({ ...b, order: i + 1 })),
    });
  };

  const handleConfirmDeleteHero = () => {
    if (!deletingHeroId) return;
    if (siteContent.heroBanners.length <= 1) {
      setErrorMsg('يجب الإبقاء على بانر رئيسي واحد على الأقل.');
      setDeletingHeroId(null);
      return;
    }
    onSaveSiteContent({
      ...siteContent,
      heroBanners: siteContent.heroBanners.filter((b) => b.id !== deletingHeroId),
    });
    setDeletingHeroId(null);
    onNotify('تم حذف البانر الرئيسي.');
  };

  // Promo banner mutations
  const updatePromo = (id: string, patch: Partial<PromoBanner>) => {
    onSaveSiteContent({
      ...siteContent,
      promoBanners: siteContent.promoBanners.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  const handleAddPromo = () => {
    const nextOrder = siteContent.promoBanners.reduce((m, b) => Math.max(m, b.order), 0) + 1;
    const created: PromoBanner = {
      id: `promo-${Date.now().toString(36)}`,
      title: 'عرض خاص لفترة محدودة',
      subtitle: 'تشكيلة مختارة بأسعار حصرية وتغليف هدايا مجاني.',
      ctaLabel: 'تسوقي العرض',
      targetFilter: 'offers',
      isVisible: true,
      order: nextOrder,
    };
    onSaveSiteContent({
      ...siteContent,
      promoBanners: [...siteContent.promoBanners, created],
    });
    onNotify('تمت إضافة بانر ترويجي جديد.');
  };

  const handleReorderPromo = (id: string, dir: -1 | 1) => {
    const list = [...sortedPromos];
    const idx = list.findIndex((b) => b.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    onSaveSiteContent({
      ...siteContent,
      promoBanners: list.map((b, i) => ({ ...b, order: i + 1 })),
    });
  };

  const handleConfirmDeletePromo = () => {
    if (!deletingPromoId) return;
    onSaveSiteContent({
      ...siteContent,
      promoBanners: siteContent.promoBanners.filter((b) => b.id !== deletingPromoId),
    });
    setDeletingPromoId(null);
    onNotify('تم حذف البانر الترويجي.');
  };

  // Info Pages editor
  const activePage = siteContent.infoPages[selectedPageId];

  const updateInfoPage = (patch: Partial<typeof activePage>) => {
    onSaveSiteContent({
      ...siteContent,
      infoPages: {
        ...siteContent.infoPages,
        [selectedPageId]: {
          ...activePage,
          ...patch,
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'hero', label: `البنرات الرئيسية (${siteContent.heroBanners.length})`, icon: ImageIcon },
          { id: 'promos', label: `البنرات الترويجية (${siteContent.promoBanners.length})`, icon: Sparkles },
          { id: 'sections', label: 'أقسام الصفحة الرئيسية', icon: LayoutTemplate },
          { id: 'pages', label: 'الصفحات والسياسات', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'bg-aura-burgundy text-white shadow-sm'
                  : 'border border-aura-border bg-white text-aura-ink hover:bg-aura-ivory'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Hero Banners CMS */}
      {subTab === 'hero' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-base font-bold text-aura-ink">
                إدارة البنرات الرئيسية (Hero Banners)
              </h3>
              <p className="text-xs text-aura-muted">
                عدّلي الصورة والعناوين وأزرار التوجيه أو أضيفي أكثر من شريحة للتنقل التلقائي في
                الواجهة.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddHero}
              className="inline-flex items-center gap-2 rounded-xl bg-aura-burgundy px-4 py-2.5 text-xs font-bold text-white hover:bg-aura-burgundy-dark"
            >
              <Plus className="h-4 w-4" />
              إضافة بانر رئيسي
            </button>
          </div>

          <div className="space-y-4">
            {sortedHeroes.map((hero, idx) => (
              <div
                key={hero.id}
                className="rounded-3xl border border-aura-border bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-aura-border pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-aura-blush px-2.5 py-0.5 text-xs font-bold text-aura-burgundy">
                      شريحة #{idx + 1}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        hero.isVisible
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {hero.isVisible ? 'منشور' : 'مخفي'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleReorderHero(hero.id, -1)}
                      disabled={idx === 0}
                      className="rounded-lg border border-aura-border bg-aura-ivory p-1.5 text-aura-muted disabled:opacity-30"
                      aria-label="تحريك لأعلى"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorderHero(hero.id, 1)}
                      disabled={idx === sortedHeroes.length - 1}
                      className="rounded-lg border border-aura-border bg-aura-ivory p-1.5 text-aura-muted disabled:opacity-30"
                      aria-label="تحريك لأسفل"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateHero(hero.id, { isVisible: !hero.isVisible })}
                      className="inline-flex items-center gap-1 rounded-lg border border-aura-border bg-aura-ivory px-2.5 py-1.5 text-xs font-bold text-aura-ink"
                    >
                      {hero.isVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {hero.isVisible ? 'إخفاء' : 'نشر'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingHeroId(hero.id)}
                      className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                      aria-label="حذف البانر"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <div className="overflow-hidden rounded-2xl border border-aura-border bg-aura-ivory">
                      <img
                        src={hero.image}
                        alt={hero.title}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs font-bold text-aura-ink hover:bg-aura-blush">
                        <Upload className="h-3.5 w-3.5" />
                        رفع صورة جديدة
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (f) {
                              void readImageFile(f, (dataUrl) => {
                                updateHero(hero.id, { image: dataUrl });
                                onNotify('تم تحديث صورة البانر الرئيسي.');
                              });
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 md:col-span-8">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">العنوان الصغير (Kicker)</label>
                      <input
                        type="text"
                        value={hero.kicker}
                        onChange={(e) =>
                          updateHero(hero.id, { kicker: sanitizePlainText(e.target.value, 80) })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs text-aura-ink"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">العنوان الرئيسي</label>
                      <input
                        type="text"
                        value={hero.title}
                        onChange={(e) =>
                          updateHero(hero.id, { title: sanitizePlainText(e.target.value, 120) })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs font-bold text-aura-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-aura-ink">النص التوضيحي</label>
                      <textarea
                        rows={2}
                        value={hero.subtitle}
                        onChange={(e) =>
                          updateHero(hero.id, { subtitle: sanitizePlainText(e.target.value, 300) })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs text-aura-ink"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">نص الزر الأساسي</label>
                      <input
                        type="text"
                        value={hero.primaryCtaLabel}
                        onChange={(e) =>
                          updateHero(hero.id, {
                            primaryCtaLabel: sanitizePlainText(e.target.value, 40),
                          })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs text-aura-ink"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">وجهة الزر الأساسي</label>
                      <select
                        value={hero.primaryCtaFilter}
                        onChange={(e) =>
                          updateHero(hero.id, {
                            primaryCtaFilter: e.target.value as QuickFilterId,
                          })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs font-bold text-aura-ink"
                      >
                        {QUICK_FILTERS.map((qf) => (
                          <option key={qf.id} value={qf.id}>
                            {qf.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">نص الزر الثانوي</label>
                      <input
                        type="text"
                        value={hero.secondaryCtaLabel}
                        onChange={(e) =>
                          updateHero(hero.id, {
                            secondaryCtaLabel: sanitizePlainText(e.target.value, 40),
                          })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs text-aura-ink"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">وجهة الزر الثانوي</label>
                      <select
                        value={hero.secondaryCtaFilter}
                        onChange={(e) =>
                          updateHero(hero.id, {
                            secondaryCtaFilter: e.target.value as QuickFilterId,
                          })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs font-bold text-aura-ink"
                      >
                        {QUICK_FILTERS.map((qf) => (
                          <option key={qf.id} value={qf.id}>
                            {qf.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Promotional Banners CMS */}
      {subTab === 'promos' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-base font-bold text-aura-ink">
                البنرات الترويجية والعروض الموسمية
              </h3>
              <p className="text-xs text-aura-muted">
                تظهر البنرات الترويجية المفعّلة داخل الصفحة الرئيسية لتسليط الضوء على الحملات
                الموسمية.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddPromo}
              className="inline-flex items-center gap-2 rounded-xl bg-aura-burgundy px-4 py-2.5 text-xs font-bold text-white hover:bg-aura-burgundy-dark"
            >
              <Plus className="h-4 w-4" />
              إضافة بانر ترويجي
            </button>
          </div>

          {sortedPromos.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-aura-border bg-white p-10 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-aura-gold" />
              <p className="mt-2 text-sm font-bold text-aura-ink">
                لا توجد بنرات ترويجية مضافة بعد
              </p>
              <p className="mt-1 text-xs text-aura-muted">
                اضغطي على «إضافة بانر ترويجي» لإنشاء بطاقة عرض خاصة تظهر في الصفحة الرئيسية.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedPromos.map((promo, idx) => (
                <div
                  key={promo.id}
                  className="rounded-3xl border border-aura-border bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-aura-border pb-3">
                    <span className="font-heading text-sm font-bold text-aura-ink">
                      بانر ترويجي #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleReorderPromo(promo.id, -1)}
                        disabled={idx === 0}
                        className="rounded-lg border border-aura-border bg-aura-ivory p-1.5 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorderPromo(promo.id, 1)}
                        disabled={idx === sortedPromos.length - 1}
                        className="rounded-lg border border-aura-border bg-aura-ivory p-1.5 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updatePromo(promo.id, { isVisible: !promo.isVisible })}
                        className="inline-flex items-center gap-1 rounded-lg border border-aura-border bg-aura-ivory px-2.5 py-1.5 text-xs font-bold text-aura-ink"
                      >
                        {promo.isVisible ? 'إخفاء' : 'نشر'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingPromoId(promo.id)}
                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">العنوان</label>
                      <input
                        type="text"
                        value={promo.title}
                        onChange={(e) =>
                          updatePromo(promo.id, { title: sanitizePlainText(e.target.value, 120) })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs font-bold text-aura-ink"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">نص الزر</label>
                      <input
                        type="text"
                        value={promo.ctaLabel}
                        onChange={(e) =>
                          updatePromo(promo.id, {
                            ctaLabel: sanitizePlainText(e.target.value, 40),
                          })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs text-aura-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-aura-ink">الوصف</label>
                      <input
                        type="text"
                        value={promo.subtitle}
                        onChange={(e) =>
                          updatePromo(promo.id, {
                            subtitle: sanitizePlainText(e.target.value, 220),
                          })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs text-aura-ink"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">تصفية سريعة</label>
                      <select
                        value={promo.targetFilter}
                        onChange={(e) =>
                          updatePromo(promo.id, { targetFilter: e.target.value as QuickFilterId })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs font-bold text-aura-ink"
                      >
                        {QUICK_FILTERS.map((qf) => (
                          <option key={qf.id} value={qf.id}>
                            {qf.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-aura-ink">
                        أو التوجيه لقسم محدد
                      </label>
                      <select
                        value={promo.targetCategory ?? ''}
                        onChange={(e) =>
                          updatePromo(promo.id, {
                            targetCategory: e.target.value || undefined,
                          })
                        }
                        className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs font-bold text-aura-ink"
                      >
                        <option value="">كل الأقسام</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-aura-ink">
                        صورة البانر (اختياري)
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        {promo.image && (
                          <img
                            src={promo.image}
                            alt={promo.title}
                            className="h-14 w-24 rounded-xl border border-aura-border object-cover"
                          />
                        )}
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs font-bold text-aura-ink hover:bg-aura-blush">
                          <Upload className="h-3.5 w-3.5" />
                          رفع صورة
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              if (f) {
                                void readImageFile(f, (dataUrl) => {
                                  updatePromo(promo.id, { image: dataUrl });
                                });
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                        <input
                          type="url"
                          placeholder="أو الصقي رابط صورة HTTPS..."
                          onBlur={(e) => {
                            const val = e.target.value.trim();
                            if (!val) return;
                            const check = validateUserImageUrl(val);
                            if (!check.valid || !check.sanitized) {
                              setErrorMsg(check.error ?? 'رابط الصورة غير صالح.');
                            } else {
                              setErrorMsg(null);
                              updatePromo(promo.id, { image: check.sanitized });
                              e.target.value = '';
                            }
                          }}
                          className="min-w-[200px] flex-1 rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs text-aura-ink"
                        />
                        {promo.image && (
                          <button
                            type="button"
                            onClick={() => updatePromo(promo.id, { image: undefined })}
                            className="text-xs font-bold text-rose-700 hover:underline"
                          >
                            إزالة الصورة
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Homepage Featured Sections Toggles */}
      {subTab === 'sections' && (
        <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
          <h3 className="font-heading text-base font-bold text-aura-ink">
            إظهار وإخفاء أقسام الصفحة الرئيسية
          </h3>
          <p className="mt-1 text-xs text-aura-muted">
            تحكّمي بالأقسام التي تظهر للزبونات في الصفحة الرئيسية بشكل فوري.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {FEATURED_SECTION_TOGGLES.map((item) => {
              const enabled = siteContent.featuredSections[item.key];
              return (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-aura-border bg-aura-ivory/60 p-4 transition hover:bg-aura-blush/40"
                >
                  <div>
                    <p className="font-heading text-sm font-bold text-aura-ink">{item.label}</p>
                    <p className="mt-0.5 text-xs text-aura-muted">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => {
                      onSaveSiteContent({
                        ...siteContent,
                        featuredSections: {
                          ...siteContent.featuredSections,
                          [item.key]: e.target.checked,
                        },
                      });
                      onNotify(`تم ${e.target.checked ? 'إظهار' : 'إخفاء'} قسم "${item.label}".`);
                    }}
                    className="h-5 w-5 shrink-0 accent-aura-burgundy"
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Editable Policy & Info Pages */}
      {subTab === 'pages' && (
        <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 border-b border-aura-border pb-4">
            {INFO_PAGE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedPageId(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  selectedPageId === tab.id
                    ? 'bg-aura-burgundy text-white'
                    : 'bg-aura-ivory text-aura-ink hover:bg-aura-blush'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">التسمية العلوية</label>
                <input
                  type="text"
                  value={activePage.kicker}
                  onChange={(e) =>
                    updateInfoPage({ kicker: sanitizePlainText(e.target.value, 60) })
                  }
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">عنوان الصفحة</label>
                <input
                  type="text"
                  value={activePage.title}
                  onChange={(e) =>
                    updateInfoPage({ title: sanitizePlainText(e.target.value, 120) })
                  }
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs font-bold text-aura-ink"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-aura-ink">المقدمة التمهيدية</label>
              <textarea
                rows={2}
                value={activePage.intro}
                onChange={(e) =>
                  updateInfoPage({ intro: sanitizePlainText(e.target.value, 400) })
                }
                className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-heading text-sm font-bold text-aura-ink">فقرات الصفحة</h4>
                <button
                  type="button"
                  onClick={() =>
                    updateInfoPage({
                      sections: [
                        ...activePage.sections,
                        { heading: 'عنوان فقرة جديدة', body: 'اكتبي تفاصيل هذه الفقرة هنا.' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-aura-burgundy px-3 py-1.5 text-xs font-bold text-aura-burgundy hover:bg-aura-blush"
                >
                  <Plus className="h-3.5 w-3.5" />
                  إضافة فقرة
                </button>
              </div>

              {activePage.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-aura-border bg-aura-ivory/60 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={(e) => {
                        const next = activePage.sections.map((s, i) =>
                          i === idx ? { ...s, heading: sanitizePlainText(e.target.value, 120) } : s
                        );
                        updateInfoPage({ sections: next });
                      }}
                      className="flex-1 rounded-xl border border-aura-border bg-white px-3 py-2 text-xs font-bold text-aura-ink"
                    />
                    {activePage.sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateInfoPage({
                            sections: activePage.sections.filter((_, i) => i !== idx),
                          })
                        }
                        className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700"
                        aria-label="حذف الفقرة"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={sec.body}
                    onChange={(e) => {
                      const next = activePage.sections.map((s, i) =>
                        i === idx ? { ...s, body: sanitizePlainText(e.target.value, 800) } : s
                      );
                      updateInfoPage({ sections: next });
                    }}
                    className="w-full rounded-xl border border-aura-border bg-white px-3 py-2 text-xs leading-relaxed text-aura-ink"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNotify('تم حفظ محتوى الصفحة وتحديثه فوراً في المتجر.')}
                className="inline-flex items-center gap-2 rounded-xl bg-aura-burgundy px-5 py-2.5 text-xs font-bold text-white hover:bg-aura-burgundy-dark"
              >
                <Check className="h-4 w-4" />
                تأكيد حفظ المحتوى
              </button>
            </div>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(deletingHeroId)}
        title="حذف البانر الرئيسي"
        description="هل ترغبين في حذف هذا البانر الرئيسي من الصفحة الرئيسية؟"
        confirmLabel="حذف البانر"
        onConfirm={handleConfirmDeleteHero}
        onCancel={() => setDeletingHeroId(null)}
      />

      <AdminConfirmModal
        open={Boolean(deletingPromoId)}
        title="حذف البانر الترويجي"
        description="هل ترغبين في حذف هذا البانر الترويجي؟"
        confirmLabel="حذف البانر"
        onConfirm={handleConfirmDeletePromo}
        onCancel={() => setDeletingPromoId(null)}
      />
    </div>
  );
};
