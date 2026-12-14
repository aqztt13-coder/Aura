import React, { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  BeautyConcern,
  BrandRecord,
  CategoryId,
  CategoryRecord,
  Product,
  ProductReview,
  QuickFilterId,
  SkinHairType,
  SortOption,
} from '../types';
import { sanitizeLiveInput } from '../utils/security';
import {
  BEAUTY_CONCERNS,
  filterAndSortProducts,
  getProductRatingStats,
  PRICE_RANGE_PRESETS,
  QUICK_FILTERS,
  SKIN_HAIR_TYPES,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface ExploreViewProps {
  products: Product[];
  categories: CategoryRecord[];
  brands: BrandRecord[];
  reviews: ProductReview[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: CategoryId;
  onSelectCategory: (c: CategoryId) => void;
  selectedBrand: string;
  onSelectBrand: (b: string) => void;
  quickFilter: QuickFilterId;
  onSelectQuickFilter: (f: QuickFilterId) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const SEARCH_HINTS = [
  'أرغان',
  'خزامى',
  'هيالورونيك',
  'بشرة حساسة',
  'تنت شفاه',
  'بوكس هدايا',
];

export const ExploreView: React.FC<ExploreViewProps> = ({
  products,
  categories,
  brands: brandRecords,
  reviews,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  selectedBrand,
  onSelectBrand,
  quickFilter,
  onSelectQuickFilter,
  sortBy,
  onSortChange,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}) => {
  const [selectedSkinType, setSelectedSkinType] = useState<SkinHairType | 'all'>('all');
  const [selectedConcern, setSelectedConcern] = useState<BeautyConcern | 'all'>('all');
  const [priceRangeId, setPriceRangeId] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const visibleTopCategories = [...categories]
    .filter((c) => c.isVisible && !c.parentId)
    .sort((a, b) => a.order - b.order);

  const activeCategoryRecord = categories.find((c) => c.id === selectedCategory);
  const activeParentId = activeCategoryRecord?.parentId ?? selectedCategory;
  const visibleSubcategories =
    activeParentId !== 'all'
      ? [...categories]
          .filter((c) => c.isVisible && c.parentId === activeParentId)
          .sort((a, b) => a.order - b.order)
      : [];

  const brands = Array.from(
    new Set([
      ...brandRecords
        .filter((b) => b.isVisible)
        .sort((a, b) => a.order - b.order)
        .map((b) => b.name),
      ...products.map((p) => p.brand),
    ])
  );
  const activePricePreset =
    PRICE_RANGE_PRESETS.find((p) => p.id === priceRangeId) ?? PRICE_RANGE_PRESETS[0];

  const filtered = filterAndSortProducts(products, {
    searchQuery,
    category: selectedCategory,
    categories,
    brand: selectedBrand,
    quickFilter,
    skinType: selectedSkinType,
    concern: selectedConcern,
    minPrice: activePricePreset.min,
    maxPrice: activePricePreset.max,
    onlyInStock: inStockOnly,
    sortBy,
    reviews,
  });

  const activeAdvancedCount =
    (selectedBrand !== 'all' ? 1 : 0) +
    (selectedSkinType !== 'all' ? 1 : 0) +
    (selectedConcern !== 'all' ? 1 : 0) +
    (priceRangeId !== 'all' ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const hasAnyFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    quickFilter !== 'all' ||
    activeAdvancedCount > 0;

  const resetAllFilters = () => {
    onSearchChange('');
    onSelectCategory('all');
    onSelectBrand('all');
    onSelectQuickFilter('all');
    setSelectedSkinType('all');
    setSelectedConcern('all');
    setPriceRangeId('all');
    setInStockOnly(false);
    onSortChange('featured');
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="border-b border-[#E9DFD6] pb-5">
        <p
          dir="ltr"
          className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
        >
          CURATED DISCOVERY
        </p>
        <h1 className="font-heading mt-1 text-2xl font-extrabold text-[#26171C] sm:text-3xl">
          تصفّحي التشكيلة بذكاء وهدوء
        </h1>
        <p className="mt-1 text-sm text-[#6F5B61]">
          ابحثي بالاسم أو المكون الفعّال أو نوع البشرة والشعر لتجدي ما يلائم روتينكِ بدقة.
        </p>
      </div>

      {/* Smart Arabic Search Bar + Quick Hints */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5B1B2E]" />
          <input
            type="search"
            value={searchQuery}
            maxLength={80}
            onChange={(e) => onSearchChange(sanitizeLiveInput(e.target.value, 80))}
            placeholder="ابحثي عن أرغان، نياسيناميد، خزامى، بشرة جافة، أو رمز المنتج..."
            aria-label="ابحثي في منتجات أورا"
            className="h-13 w-full rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] pr-12 pl-12 text-sm text-[#26171C] placeholder:text-[#6F5B61]/70 focus:border-[#5B1B2E] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#6F5B61] hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <span className="font-label shrink-0 text-[11px] font-bold text-[#6F5B61]">
            بحث سريع:
          </span>
          {SEARCH_HINTS.map((hint) => (
            <button
              key={hint}
              type="button"
              onClick={() => onSearchChange(hint)}
              className="font-label shrink-0 rounded-lg border border-[#E9DFD6] bg-[#FFFDFB] px-3 py-1 text-xs font-semibold text-[#6F5B61] transition-colors hover:border-[#C6A472] hover:text-[#5B1B2E]"
            >
              {hint}
            </button>
          ))}
        </div>
      </div>

      {/* Categories & Quick Filters Bar */}
      <div className="space-y-3 border-b border-[#E9DFD6] pb-5">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`font-label min-h-[40px] rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#5B1B2E] text-[#FAF6F2]'
                : 'border border-[#E9DFD6] bg-[#FFFDFB] text-[#6F5B61] hover:border-[#C98A95] hover:text-[#5B1B2E]'
            }`}
          >
            الكل
          </button>
          {visibleTopCategories.map((cat) => {
            const isActive =
              selectedCategory === cat.id || activeCategoryRecord?.parentId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`font-label min-h-[40px] rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#5B1B2E] text-[#FAF6F2]'
                    : 'border border-[#E9DFD6] bg-[#FFFDFB] text-[#6F5B61] hover:border-[#C98A95] hover:text-[#5B1B2E]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {visibleSubcategories.length > 0 && (
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => onSelectCategory(activeParentId)}
              className={`font-label rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === activeParentId
                  ? 'bg-[#F6EAEB] text-[#5B1B2E] border border-[#C98A95]'
                  : 'border border-[#E9DFD6] bg-[#FFFDFB] text-[#6F5B61] hover:text-[#5B1B2E]'
              }`}
            >
              كل القسم
            </button>
            {visibleSubcategories.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectCategory(sub.id)}
                className={`font-label rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === sub.id
                    ? 'bg-[#F6EAEB] text-[#5B1B2E] border border-[#C98A95]'
                    : 'border border-[#E9DFD6] bg-[#FFFDFB] text-[#6F5B61] hover:text-[#5B1B2E]'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {QUICK_FILTERS.map((qf) => {
              const isActive = quickFilter === qf.id;
              return (
                <button
                  key={qf.id}
                  type="button"
                  onClick={() => onSelectQuickFilter(qf.id)}
                  className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#2A1219] text-[#FAF6F2]'
                      : 'border border-[#E9DFD6] bg-[#FFFDFB] text-[#6F5B61] hover:border-[#C98A95] hover:text-[#5B1B2E]'
                  }`}
                >
                  {qf.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((prev) => !prev)}
              aria-expanded={showAdvancedFilters}
              className={`font-label inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                showAdvancedFilters || activeAdvancedCount > 0
                  ? 'border-[#5B1B2E] bg-[#F6EAEB] text-[#5B1B2E]'
                  : 'border-[#E9DFD6] bg-[#FFFDFB] text-[#26171C] hover:border-[#C98A95]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>فلاتر متقدمة</span>
              {activeAdvancedCount > 0 && (
                <span className="rounded-md bg-[#5B1B2E] px-1.5 py-0.5 text-[10px] text-[#FAF6F2] tabular-nums">
                  {activeAdvancedCount}
                </span>
              )}
            </button>

            <label className="font-label flex items-center gap-2 text-xs font-bold text-[#6F5B61]">
              <span>الترتيب:</span>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="min-h-[40px] rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3 py-1.5 text-xs font-bold text-[#26171C] outline-none focus:border-[#5B1B2E]"
              >
                <option value="featured">المختار لكِ</option>
                <option value="bestsellers">الأكثر مبيعاً</option>
                <option value="newest">الأحدث وصولاً</option>
                <option value="rating">الأعلى تقييماً</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
              </select>
            </label>
          </div>
        </div>

        {/* Collapsible Faceted Advanced Filters Tray */}
        {showAdvancedFilters && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E9DFD6] bg-[#F5EEE6]/70 p-4 sm:grid-cols-2 lg:grid-cols-5">
            <label className="block space-y-1">
              <span className="font-label text-[11px] font-bold text-[#6F5B61]">
                العلامة التجارية
              </span>
              <select
                value={selectedBrand}
                onChange={(e) => onSelectBrand(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3 text-xs font-bold text-[#26171C] outline-none focus:border-[#5B1B2E]"
              >
                <option value="all">كل العلامات</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-label text-[11px] font-bold text-[#6F5B61]">
                نطاق السعر (د.ع)
              </span>
              <select
                value={priceRangeId}
                onChange={(e) => setPriceRangeId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3 text-xs font-bold text-[#26171C] outline-none focus:border-[#5B1B2E]"
              >
                {PRICE_RANGE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-label text-[11px] font-bold text-[#6F5B61]">
                نوع البشرة أو الشعر
              </span>
              <select
                value={selectedSkinType}
                onChange={(e) =>
                  setSelectedSkinType(e.target.value as SkinHairType | 'all')
                }
                className="h-10 w-full rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3 text-xs font-bold text-[#26171C] outline-none focus:border-[#5B1B2E]"
              >
                <option value="all">الكل</option>
                {SKIN_HAIR_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-label text-[11px] font-bold text-[#6F5B61]">
                الاحتياج والهدف
              </span>
              <select
                value={selectedConcern}
                onChange={(e) =>
                  setSelectedConcern(e.target.value as BeautyConcern | 'all')
                }
                className="h-10 w-full rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3 text-xs font-bold text-[#26171C] outline-none focus:border-[#5B1B2E]"
              >
                <option value="all">كل الاحتياجات</option>
                {BEAUTY_CONCERNS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end">
              <label className="font-label flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3 text-xs font-bold text-[#26171C]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#5B1B2E]"
                />
                <span>المتوفر للتوصيل فقط</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Results Count + Clear */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6F5B61]">
        <span className="font-label font-semibold tabular-nums">
          نعرض لكِ {filtered.length} من أصل {products.length} منتج
        </span>
        {hasAnyFilters && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="font-label font-bold text-[#5B1B2E] underline decoration-[#C6A472] underline-offset-4 hover:text-[#431220]"
          >
            إعادة تعيين كل الفلاتر
          </button>
        )}
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB] p-12 text-center">
          <p className="font-heading text-lg font-extrabold text-[#26171C]">
            لم نعثر على منتجات تطابق هذه التصفية حالياً
          </p>
          <p className="mt-2 text-sm text-[#6F5B61]">
            جرّبي تخفيف أحد الفلاتر أو البحث بكلمة أوسع لاستعراض تشكيلة أورا الكاملة.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="font-label mt-5 rounded-xl bg-[#5B1B2E] px-6 py-2.5 text-xs font-bold text-[#FAF6F2] hover:bg-[#431220]"
          >
            عرض جميع المنتجات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {filtered.map((product) => {
            const stats = getProductRatingStats(product.id, reviews);
            return (
              <ProductCard
                key={product.id}
                product={product}
                categories={categories}
                isWishlisted={wishlistIds.includes(product.id)}
                ratingAverage={stats.average}
                ratingCount={stats.count}
                onToggleWishlist={onToggleWishlist}
                onOpenProduct={onOpenProduct}
                onQuickAdd={onQuickAdd}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
