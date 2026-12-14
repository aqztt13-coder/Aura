import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Check,
  Edit3,
  Eye,
  EyeOff,
  FolderTree,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { BrandRecord, CategoryIconName, CategoryRecord, Product } from '../types';
import {
  sanitizePlainText,
  sanitizeSlugId,
  validateUploadedImageFile,
} from '../utils/security';
import { AdminConfirmModal } from './AdminConfirmModal';

interface AdminCatalogTabProps {
  categories: CategoryRecord[];
  brands: BrandRecord[];
  products: Product[];
  onSaveCategories: (categories: CategoryRecord[], updatedProducts?: Product[]) => void;
  onSaveBrands: (brands: BrandRecord[], updatedProducts?: Product[]) => void;
  onNotify: (message: string) => void;
}

const ICON_OPTIONS: { value: CategoryIconName; label: string }[] = [
  { value: 'spray', label: 'عطور' },
  { value: 'droplets', label: 'عناية بالبشرة' },
  { value: 'wind', label: 'عناية بالشعر' },
  { value: 'palette', label: 'مكياج' },
  { value: 'gift', label: 'هدايا' },
  { value: 'sparkles', label: 'بريق وتميّز' },
  { value: 'heart', label: 'مفضل' },
  { value: 'star', label: 'مميز' },
];

export const AdminCatalogTab: React.FC<AdminCatalogTabProps> = ({
  categories,
  brands,
  products,
  onSaveCategories,
  onSaveBrands,
  onNotify,
}) => {
  const [section, setSection] = useState<'categories' | 'brands'>('categories');

  // Category Form State
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [catIcon, setCatIcon] = useState<CategoryIconName>('sparkles');
  const [catParentId, setCatParentId] = useState<string>('');
  const [catError, setCatError] = useState<string | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<CategoryRecord | null>(null);

  // Brand Form State
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [brandName, setBrandName] = useState('');
  const [brandTagline, setBrandTagline] = useState('');
  const [brandSpecialty, setBrandSpecialty] = useState('');
  const [brandLogo, setBrandLogo] = useState<string | undefined>(undefined);
  const [brandFeatured, setBrandFeatured] = useState(true);
  const [brandError, setBrandError] = useState<string | null>(null);
  const [deletingBrand, setDeletingBrand] = useState<BrandRecord | null>(null);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories]
  );

  const topLevelCategories = useMemo(
    () => sortedCategories.filter((c) => !c.parentId),
    [sortedCategories]
  );

  const sortedBrands = useMemo(
    () => [...brands].sort((a, b) => a.order - b.order),
    [brands]
  );

  const productCountByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
      if (p.subcategoryId) {
        map.set(p.subcategoryId, (map.get(p.subcategoryId) ?? 0) + 1);
      }
    }
    return map;
  }, [products]);

  const productCountByBrand = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.brand, (map.get(p.brand) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const resetCategoryForm = () => {
    setEditingCatId(null);
    setCatName('');
    setCatSubtitle('');
    setCatIcon('sparkles');
    setCatParentId('');
    setCatError(null);
  };

  const startEditCategory = (cat: CategoryRecord) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatSubtitle(cat.subtitle);
    setCatIcon(cat.icon);
    setCatParentId(cat.parentId ?? '');
    setCatError(null);
  };

  const handleSaveCategoryForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizePlainText(catName, 60);
    const cleanSubtitle = sanitizePlainText(catSubtitle, 120);
    if (cleanName.length < 2) {
      setCatError('يرجى إدخال اسم قسم صحيح (حرفان على الأقل).');
      return;
    }

    if (editingCatId) {
      const updated = categories.map((c) =>
        c.id === editingCatId
          ? {
              ...c,
              name: cleanName,
              subtitle: cleanSubtitle,
              icon: catIcon,
              parentId: catParentId && catParentId !== editingCatId ? catParentId : undefined,
            }
          : c
      );
      onSaveCategories(updated);
      onNotify(`تم تحديث القسم "${cleanName}" بنجاح.`);
      resetCategoryForm();
      return;
    }

    const baseSlug = sanitizeSlugId(`cat-${Date.now().toString(36)}`, 40);
    const nextOrder = categories.reduce((max, c) => Math.max(max, c.order), 0) + 1;
    const newCategory: CategoryRecord = {
      id: baseSlug,
      name: cleanName,
      subtitle: cleanSubtitle || 'مجموعة مختارة بعناية من أورا',
      icon: catIcon,
      parentId: catParentId || undefined,
      order: nextOrder,
      isVisible: true,
    };

    onSaveCategories([...categories, newCategory]);
    onNotify(`تمت إضافة القسم "${cleanName}" بنجاح.`);
    resetCategoryForm();
  };

  const handleReorderCategory = (catId: string, direction: -1 | 1) => {
    const ordered = [...sortedCategories];
    const idx = ordered.findIndex((c) => c.id === catId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= ordered.length) return;
    [ordered[idx], ordered[targetIdx]] = [ordered[targetIdx], ordered[idx]];
    const normalized = ordered.map((c, index) => ({ ...c, order: index + 1 }));
    onSaveCategories(normalized);
  };

  const handleToggleCategoryVisibility = (catId: string) => {
    const visibleTopCount = categories.filter((c) => !c.parentId && c.isVisible).length;
    const target = categories.find((c) => c.id === catId);
    if (target && !target.parentId && target.isVisible && visibleTopCount <= 1) {
      setCatError('يجب أن يبقى قسم رئيسي واحد ظاهر على الأقل في المتجر.');
      return;
    }
    setCatError(null);
    const updated = categories.map((c) =>
      c.id === catId ? { ...c, isVisible: !c.isVisible } : c
    );
    onSaveCategories(updated);
  };

  const handleConfirmDeleteCategory = () => {
    if (!deletingCategory) return;
    const remaining = categories.filter((c) => c.id !== deletingCategory.id);
    const fallbackCategory = remaining.find((c) => !c.parentId) ?? remaining[0];
    if (!fallbackCategory) {
      setCatError('لا يمكن حذف آخر قسم متبقٍ في المتجر.');
      setDeletingCategory(null);
      return;
    }

    // Reparent any child subcategories and safely reassign linked products
    const cleanedCategories = remaining.map((c) =>
      c.parentId === deletingCategory.id ? { ...c, parentId: undefined } : c
    );

    const updatedProducts = products.map((p) => {
      let nextCat = p.category;
      let nextSub = p.subcategoryId;
      if (p.category === deletingCategory.id) {
        nextCat = deletingCategory.parentId ?? fallbackCategory.id;
      }
      if (p.subcategoryId === deletingCategory.id) {
        nextSub = undefined;
      }
      return nextCat !== p.category || nextSub !== p.subcategoryId
        ? { ...p, category: nextCat, subcategoryId: nextSub }
        : p;
    });

    onSaveCategories(cleanedCategories, updatedProducts);
    onNotify(
      `تم حذف القسم "${deletingCategory.name}" وحماية جميع المنتجات المرتبطة به بنقلها بأمان.`
    );
    setDeletingCategory(null);
  };

  // Brand Handlers
  const resetBrandForm = () => {
    setEditingBrandId(null);
    setBrandName('');
    setBrandTagline('');
    setBrandSpecialty('');
    setBrandLogo(undefined);
    setBrandFeatured(true);
    setBrandError(null);
  };

  const startEditBrand = (brand: BrandRecord) => {
    setEditingBrandId(brand.id);
    setBrandName(brand.name);
    setBrandTagline(brand.tagline);
    setBrandSpecialty(brand.specialty);
    setBrandLogo(brand.logo);
    setBrandFeatured(brand.isFeatured);
    setBrandError(null);
  };

  const handleBrandLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = await validateUploadedImageFile(file);
    if (!check.valid) {
      setBrandError(check.error ?? 'ملف الشعار غير صالح.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBrandLogo(reader.result);
        setBrandError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBrandForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizePlainText(brandName, 60);
    const cleanTagline = sanitizePlainText(brandTagline, 100);
    const cleanSpecialty = sanitizePlainText(brandSpecialty, 60);
    if (cleanName.length < 2) {
      setBrandError('يرجى إدخال اسم الماركة (حرفان على الأقل).');
      return;
    }

    const duplicate = brands.some(
      (b) => b.name.toLowerCase() === cleanName.toLowerCase() && b.id !== editingBrandId
    );
    if (duplicate) {
      setBrandError('توجد ماركة بهذا الاسم مسبقاً.');
      return;
    }

    if (editingBrandId) {
      const prev = brands.find((b) => b.id === editingBrandId);
      const updatedBrands = brands.map((b) =>
        b.id === editingBrandId
          ? {
              ...b,
              name: cleanName,
              tagline: cleanTagline,
              specialty: cleanSpecialty,
              logo: brandLogo,
              isFeatured: brandFeatured,
            }
          : b
      );
      // Sync renamed brand name across products safely
      const updatedProducts =
        prev && prev.name !== cleanName
          ? products.map((p) => (p.brand === prev.name ? { ...p, brand: cleanName } : p))
          : undefined;
      onSaveBrands(updatedBrands, updatedProducts);
      onNotify(`تم تحديث الماركة "${cleanName}" ومزامنتها مع المنتجات.`);
      resetBrandForm();
      return;
    }

    const nextOrder = brands.reduce((max, b) => Math.max(max, b.order), 0) + 1;
    const newBrand: BrandRecord = {
      id: sanitizeSlugId(`brand-${Date.now().toString(36)}`, 40),
      name: cleanName,
      tagline: cleanTagline || 'دار عناية وجمال مختارة',
      specialty: cleanSpecialty || 'عناية وتجميل',
      logo: brandLogo,
      order: nextOrder,
      isFeatured: brandFeatured,
      isVisible: true,
    };

    onSaveBrands([...brands, newBrand]);
    onNotify(`تمت إضافة الماركة "${cleanName}" بنجاح.`);
    resetBrandForm();
  };

  const handleReorderBrand = (brandId: string, direction: -1 | 1) => {
    const ordered = [...sortedBrands];
    const idx = ordered.findIndex((b) => b.id === brandId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= ordered.length) return;
    [ordered[idx], ordered[targetIdx]] = [ordered[targetIdx], ordered[idx]];
    onSaveBrands(ordered.map((b, index) => ({ ...b, order: index + 1 })));
  };

  const handleConfirmDeleteBrand = () => {
    if (!deletingBrand) return;
    const remaining = brands.filter((b) => b.id !== deletingBrand.id);
    if (remaining.length === 0) {
      setBrandError('يجب الإبقاء على ماركة واحدة على الأقل في المتجر.');
      setDeletingBrand(null);
      return;
    }
    const fallbackName = remaining[0].name;
    const updatedProducts = products.map((p) =>
      p.brand === deletingBrand.name ? { ...p, brand: fallbackName } : p
    );
    onSaveBrands(remaining, updatedProducts);
    onNotify(
      `تم حذف الماركة "${deletingBrand.name}" وتحويل أي منتجات مرتبطة بها إلى "${fallbackName}".`
    );
    setDeletingBrand(null);
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation switch */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSection('categories')}
          className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
            section === 'categories'
              ? 'bg-aura-burgundy text-white shadow-sm'
              : 'border border-aura-border bg-white text-aura-ink hover:bg-aura-ivory'
          }`}
        >
          <FolderTree className="h-4 w-4" />
          الأقسام والأقسام الفرعية ({categories.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('brands')}
          className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
            section === 'brands'
              ? 'bg-aura-burgundy text-white shadow-sm'
              : 'border border-aura-border bg-white text-aura-ink hover:bg-aura-ivory'
          }`}
        >
          <Award className="h-4 w-4" />
          الماركات والعلامات التجارية ({brands.length})
        </button>
      </div>

      {section === 'categories' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Add/Edit Category Form */}
          <form
            onSubmit={handleSaveCategoryForm}
            className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm lg:col-span-5"
          >
            <h3 className="font-heading text-base font-bold text-aura-ink">
              {editingCatId ? 'تعديل القسم' : 'إضافة قسم جديد أو قسم فرعي'}
            </h3>
            <p className="mt-1 text-xs text-aura-muted">
              تظهر الأقسام المفعّلة تلقائياً في القائمة العلوية والفلاتر والصفحة الرئيسية.
            </p>

            {catError && (
              <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                {catError}
              </p>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">اسم القسم *</label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="مثال: عطور شرقية فاخرة"
                  maxLength={60}
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-sm text-aura-ink outline-none focus:border-aura-burgundy"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">وصف مختصر للقسم</label>
                <input
                  type="text"
                  value={catSubtitle}
                  onChange={(e) => setCatSubtitle(e.target.value)}
                  placeholder="وصف أنيق يظهر أسفل اسم القسم"
                  maxLength={120}
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-sm text-aura-ink outline-none focus:border-aura-burgundy"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-aura-ink">الأيقونة</label>
                  <select
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value as CategoryIconName)}
                    className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2.5 text-xs font-bold text-aura-ink outline-none focus:border-aura-burgundy"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-aura-ink">
                    قسم رئيسي (اختياري)
                  </label>
                  <select
                    value={catParentId}
                    onChange={(e) => setCatParentId(e.target.value)}
                    className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3 py-2.5 text-xs font-bold text-aura-ink outline-none focus:border-aura-burgundy"
                  >
                    <option value="">— قسم رئيسي —</option>
                    {topLevelCategories
                      .filter((c) => c.id !== editingCatId)
                      .map((parent) => (
                        <option key={parent.id} value={parent.id}>
                          فرعي ضمن: {parent.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-aura-burgundy px-4 py-2.5 text-xs font-bold text-white transition hover:bg-aura-burgundy-dark"
                >
                  {editingCatId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {editingCatId ? 'حفظ التعديلات' : 'إضافة القسم'}
                </button>
                {editingCatId && (
                  <button
                    type="button"
                    onClick={resetCategoryForm}
                    className="rounded-xl border border-aura-border bg-aura-ivory px-4 py-2.5 text-xs font-bold text-aura-muted hover:text-aura-ink"
                  >
                    إلغاء
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Categories List */}
          <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm lg:col-span-7">
            <h3 className="font-heading text-base font-bold text-aura-ink">
              الأقسام الحالية وترتيب ظهورها
            </h3>
            <div className="mt-4 space-y-2.5">
              {sortedCategories.map((cat, idx) => {
                const parent = cat.parentId
                  ? categories.find((c) => c.id === cat.parentId)
                  : null;
                const count = productCountByCategory.get(cat.id) ?? 0;

                return (
                  <div
                    key={cat.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                      cat.isVisible
                        ? 'border-aura-border bg-aura-ivory/60'
                        : 'border-dashed border-aura-border bg-neutral-50 opacity-75'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-sm font-bold text-aura-ink">
                          {cat.name}
                        </span>
                        {parent && (
                          <span className="rounded-full bg-aura-blush px-2 py-0.5 text-[10px] font-bold text-aura-burgundy">
                            فرعي من: {parent.name}
                          </span>
                        )}
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-aura-muted">
                          {count} منتج
                        </span>
                        {!cat.isVisible && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            مخفي
                          </span>
                        )}
                      </div>
                      {cat.subtitle && (
                        <p className="mt-0.5 truncate text-xs text-aura-muted">{cat.subtitle}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleReorderCategory(cat.id, -1)}
                        disabled={idx === 0}
                        aria-label="تحريك لأعلى"
                        className="rounded-lg border border-aura-border bg-white p-1.5 text-aura-muted hover:text-aura-ink disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorderCategory(cat.id, 1)}
                        disabled={idx === sortedCategories.length - 1}
                        aria-label="تحريك لأسفل"
                        className="rounded-lg border border-aura-border bg-white p-1.5 text-aura-muted hover:text-aura-ink disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleCategoryVisibility(cat.id)}
                        aria-label={cat.isVisible ? 'إخفاء القسم' : 'إظهار القسم'}
                        className="rounded-lg border border-aura-border bg-white p-1.5 text-aura-ink hover:bg-aura-blush"
                      >
                        {cat.isVisible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-700" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditCategory(cat)}
                        aria-label="تعديل القسم"
                        className="rounded-lg border border-aura-border bg-white p-1.5 text-aura-burgundy hover:bg-aura-blush"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCategory(cat)}
                        aria-label="حذف القسم"
                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Add/Edit Brand Form */}
          <form
            onSubmit={handleSaveBrandForm}
            className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm lg:col-span-5"
          >
            <h3 className="font-heading text-base font-bold text-aura-ink">
              {editingBrandId ? 'تعديل الماركة' : 'إضافة ماركة جديدة'}
            </h3>
            <p className="mt-1 text-xs text-aura-muted">
              ارفعي شعار الماركة وخصصي وصفها لتظهر في شريط العلامات المختارة وفلاتر المتجر.
            </p>

            {brandError && (
              <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                {brandError}
              </p>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">اسم الماركة *</label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="مثال: سوليسيا"
                  maxLength={60}
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-sm text-aura-ink outline-none focus:border-aura-burgundy"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">الوصف المختصر</label>
                <input
                  type="text"
                  value={brandTagline}
                  onChange={(e) => setBrandTagline(e.target.value)}
                  placeholder="مثال: عطور فرنسية ناعمة"
                  maxLength={100}
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-sm text-aura-ink outline-none focus:border-aura-burgundy"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">التخصص</label>
                <input
                  type="text"
                  value={brandSpecialty}
                  onChange={(e) => setBrandSpecialty(e.target.value)}
                  placeholder="مثال: عناية بالبشرة / عطور"
                  maxLength={60}
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-sm text-aura-ink outline-none focus:border-aura-burgundy"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-aura-ink">
                  شعار الماركة (اختياري — PNG/JPG/WEBP)
                </label>
                <div className="flex items-center gap-3">
                  {brandLogo ? (
                    <img
                      src={brandLogo}
                      alt={brandName || 'شعار الماركة'}
                      className="h-12 w-12 rounded-xl border border-aura-border bg-aura-ivory object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-aura-border bg-aura-ivory text-aura-muted">
                      <Award className="h-5 w-5" />
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2 text-xs font-bold text-aura-ink hover:bg-aura-blush">
                    <Upload className="h-3.5 w-3.5" />
                    رفع شعار
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleBrandLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {brandLogo && (
                    <button
                      type="button"
                      onClick={() => setBrandLogo(undefined)}
                      className="text-xs font-bold text-rose-700 hover:underline"
                    >
                      إزالة
                    </button>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-aura-ink">
                <input
                  type="checkbox"
                  checked={brandFeatured}
                  onChange={(e) => setBrandFeatured(e.target.checked)}
                  className="h-4 w-4 accent-aura-burgundy"
                />
                عرض الماركة ضمن «العلامات المميزة» في الصفحة الرئيسية
              </label>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-aura-burgundy px-4 py-2.5 text-xs font-bold text-white transition hover:bg-aura-burgundy-dark"
                >
                  {editingBrandId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {editingBrandId ? 'حفظ تعديلات الماركة' : 'إضافة الماركة'}
                </button>
                {editingBrandId && (
                  <button
                    type="button"
                    onClick={resetBrandForm}
                    className="rounded-xl border border-aura-border bg-aura-ivory px-4 py-2.5 text-xs font-bold text-aura-muted hover:text-aura-ink"
                  >
                    إلغاء
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Brands List */}
          <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm lg:col-span-7">
            <h3 className="font-heading text-base font-bold text-aura-ink">
              الماركات المسجّلة ({sortedBrands.length})
            </h3>
            <div className="mt-4 space-y-2.5">
              {sortedBrands.map((brand, idx) => {
                const count = productCountByBrand.get(brand.name) ?? 0;
                return (
                  <div
                    key={brand.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                      brand.isVisible
                        ? 'border-aura-border bg-aura-ivory/60'
                        : 'border-dashed border-aura-border bg-neutral-50 opacity-75'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {brand.logo ? (
                        <img
                          src={brand.logo}
                          alt={brand.name}
                          className="h-11 w-11 shrink-0 rounded-xl border border-aura-border bg-white object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-aura-blush font-heading text-sm font-extrabold text-aura-burgundy">
                          {brand.name.slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-sm font-bold text-aura-ink">
                            {brand.name}
                          </span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-aura-muted">
                            {count} منتج
                          </span>
                          {brand.isFeatured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-aura-gold/20 px-2 py-0.5 text-[10px] font-bold text-aura-burgundy">
                              <Star className="h-3 w-3 fill-aura-gold text-aura-gold" />
                              مميزة
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-aura-muted">
                          {brand.tagline} {brand.specialty ? `· ${brand.specialty}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleReorderBrand(brand.id, -1)}
                        disabled={idx === 0}
                        aria-label="تحريك لأعلى"
                        className="rounded-lg border border-aura-border bg-white p-1.5 text-aura-muted hover:text-aura-ink disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorderBrand(brand.id, 1)}
                        disabled={idx === sortedBrands.length - 1}
                        aria-label="تحريك لأسفل"
                        className="rounded-lg border border-aura-border bg-white p-1.5 text-aura-muted hover:text-aura-ink disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveBrands(
                            brands.map((b) =>
                              b.id === brand.id ? { ...b, isVisible: !b.isVisible } : b
                            )
                          )
                        }
                        aria-label={brand.isVisible ? 'إخفاء الماركة' : 'إظهار الماركة'}
                        className="rounded-lg border border-aura-border bg-white p-1.5 text-aura-ink hover:bg-aura-blush"
                      >
                        {brand.isVisible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-700" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditBrand(brand)}
                        aria-label="تعديل الماركة"
                        className="rounded-lg border border-aura-border bg-white p-1.5 text-aura-burgundy hover:bg-aura-blush"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingBrand(brand)}
                        aria-label="حذف الماركة"
                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(deletingCategory)}
        title="تأكيد حذف القسم"
        description={`سيتم حذف القسم "${deletingCategory?.name ?? ''}". أي منتجات مرتبطة بهذا القسم لن تُحذف بل ستُنقل تلقائياً إلى قسم صالح لحماية الكتالوج.`}
        confirmLabel="حذف القسم"
        onConfirm={handleConfirmDeleteCategory}
        onCancel={() => setDeletingCategory(null)}
      />

      <AdminConfirmModal
        open={Boolean(deletingBrand)}
        title="تأكيد حذف الماركة"
        description={`سيتم حذف الماركة "${deletingBrand?.name ?? ''}". سيتم تحويل أي منتجات مرتبطة بها تلقائياً إلى أول ماركة متاحة لحماية الكتالوج.`}
        confirmLabel="حذف الماركة"
        onConfirm={handleConfirmDeleteBrand}
        onCancel={() => setDeletingBrand(null)}
      />
    </div>
  );
};
