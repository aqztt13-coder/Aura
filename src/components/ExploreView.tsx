import React, { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  BeautyConcern,
  CategoryId,
  Product,
  ProductReview,
  QuickFilterId,
  SkinHairType,
  SortOption,
} from '../types';
import { sanitizeLiveInput } from '../utils/security';
import {
  BEAUTY_CONCERNS,
  CATEGORY_LABELS,
  filterAndSortProducts,
  getProductRatingStats,
  PRICE_RANGE_PRESETS,
  QUICK_FILTERS,
  SKIN_HAIR_TYPES,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface ExploreViewProps {
  products: Product[];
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

const CATEGORY_ORDER: CategoryId[] = [
  'all',
  'perfumes',
  'skincare',
  'haircare',
  'makeup',
  'gifts',
];

const SMART_SEARCH_HINTS = [
  'أرغان',
  'خزامى',
  'هيالورونيك',
  'بشرة حساسة',
  'تنت شفاه',
  'بوكس هدايا',
];

export const ExploreView: React.FC<ExploreViewProps> = ({
  products,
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
  const [pricePresetId, setPricePresetId] = useState<string>('all');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [showAdvancedPanel, setShowAdvancedPanel] = useState<boolean>(false);

  const brands = Array.from(new Set(products.map((p) => p.brand))).sort();
  const activePricePreset =
    PRICE_RANGE_PRESETS.find((p) => p.id === pricePresetId) ?? PRICE_RANGE_PRESETS[0];

  const results = filterAndSortProducts(products, {
    category: selectedCategory,
    quickFilter,
    searchQuery,
    brand: selectedBrand,
    skinType: selectedSkinType,
    concern: selectedConcern,
    minPrice: activePricePreset.min,
    maxPrice: activePricePreset.max,
    onlyInStock,
    sortBy,
    reviews,
  });

  const activeAdvancedCount =
    (selectedBrand !== 'all' ? 1 : 0) +
    (selectedSkinType !== 'all' ? 1 : 0) +
    (selectedConcern !== 'all' ? 1 : 0) +
    (pricePresetId !== 'all' ? 1 : 0) +
    (onlyInStock ? 1 : 0);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    quickFilter !== 'all' ||
    sortBy !== 'featured' ||
    activeAdvancedCount > 0;

  const resetFilters = () => {
    onSearchChange('');
    onSelectCategory('all');
    onSelectBrand('all');
    onSelectQuickFilter('all');
    onSortChange('featured');
    setSelectedSkinType('all');
    setSelectedConcern('all');
    setPricePresetId('all');
    setOnlyInStock(false);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="border-b border-[#EAE4DC] pb-6">
        <h1 className="font-heading text-2xl font-extrabold text-[#2D2338] sm:text-3xl">
          اكتشفي تشكيلتنا بذكاء وهدوء
        </h1>
        <p className="mt-1 text-sm text-[#6C5F7A]">
          ابحثي بالاسم أو المكون أو نوع البشرة والشعر لتجدي ما يلائم روتينكِ بالضبط
        </p>

        {/* Smart Search Bar */}
        <div className="relative mt-5">
          <label htmlFor="explore-search-input" className="sr-only">
            ابحثي في منتجات أورا
          </label>
          <Search className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-[#6C5F7A]" />
          <input
            id="explore-search-input"
            type="search"
            maxLength={80}
            value={searchQuery}
            onChange={(e) => onSearchChange(sanitizeLiveInput(e.target.value, 80))}
            placeholder="ابحثي عن أرغان، نياسيناميد، خزامى، بشرة جافة، أو رمز المنتج..."
            className="h-12 w-full rounded-2xl border border-[#EAE4DC] bg-white pr-12 pl-11 text-sm font-medium text-[#2D2338] placeholder:text-[#6C5F7A]/70 shadow-xs transition-colors focus:border-[#8B6BB1] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح نص البحث"
              className="absolute top-1/2 left-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#6C5F7A] hover:bg-[#F4EFF8]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Smart Search Suggestions */}
        {!searchQuery && (
          <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-1">
            <span className="font-label shrink-0 text-[11px] font-bold text-[#6C5F7A]">
              بحث سريع:
            </span>
            {SMART_SEARCH_HINTS.map((hint) => (
              <button
                key={hint}
                type="button"
                onClick={() => onSearchChange(hint)}
                className="font-label shrink-0 rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 py-1 text-[11px] font-bold text-[#6C5F7A] transition-colors hover:border-[#8B6BB1]/40 hover:bg-[#F4EFF8] hover:text-[#8B6BB1]"
              >
                {hint}
              </button>
            ))}
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORY_ORDER.map((catId) => {
            const active = selectedCategory === catId;
            return (
              <button
                key={catId}
                type="button"
                onClick={() => onSelectCategory(catId)}
                className={`font-label min-h-[40px] rounded-2xl px-4 py-2 text-xs font-bold transition-all active:scale-[0.98] whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#8B6BB1] text-white shadow-xs'
                    : 'bg-[#F4EFF8] text-[#2D2338] hover:bg-[#EAE1F3]'
                }`}
              >
                {CATEGORY_LABELS[catId]}
              </button>
            );
          })}
        </div>

        {/* Quick Chips + Advanced Filters Toggle + Sort */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {QUICK_FILTERS.map((chip) => {
              const active = quickFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => onSelectQuickFilter(chip.id)}
                  aria-pressed={active}
                  className={`font-label min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-all active:scale-[0.98] whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#2D2338] bg-[#2D2338] text-white'
                      : 'border-[#EAE4DC] bg-white text-[#2D2338] hover:border-[#8B6BB1]/45 hover:bg-[#F4EFF8]/50'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAdvancedPanel((prev) => !prev)}
              aria-expanded={showAdvancedPanel}
              className={`font-label inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                showAdvancedPanel || activeAdvancedCount > 0
                  ? 'border-[#8B6BB1] bg-[#F4EFF8] text-[#8B6BB1]'
                  : 'border-[#EAE4DC] bg-white text-[#2D2338] hover:bg-[#F4EFF8]/50'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>فلاتر متقدمة</span>
              {activeAdvancedCount > 0 && (
                <span className="rounded-md bg-[#8B6BB1] px-1.5 py-0.5 text-[10px] text-white tabular-nums">
                  {activeAdvancedCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-filter" className="font-label text-xs font-bold text-[#6C5F7A]">
                الترتيب:
              </label>
              <select
                id="sort-filter"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="min-h-[40px] rounded-xl border border-[#EAE4DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#2D2338] focus:border-[#8B6BB1] focus:outline-none"
              >
                <option value="featured">المختار لكِ</option>
                <option value="bestsellers">الأكثر مبيعاً</option>
                <option value="newest">وصل حديثاً</option>
                <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
                <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
                <option value="rating">الأعلى تقييماً</option>
              </select>
            </div>
          </div>
        </div>

        {/* Advanced Faceted Filter Drawer/Panel */}
        {showAdvancedPanel && (
          <div className="mt-4 grid grid-cols-1 gap-3.5 rounded-3xl border border-[#EAE4DC] bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="brand-filter" className="font-label block text-[11px] font-bold text-[#6C5F7A]">
                العلامة التجارية
              </label>
              <select
                id="brand-filter"
                value={selectedBrand}
                onChange={(e) => onSelectBrand(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              >
                <option value="all">كل العلامات</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="price-filter" className="font-label block text-[11px] font-bold text-[#6C5F7A]">
                نطاق السعر (د.ع)
              </label>
              <select
                id="price-filter"
                value={pricePresetId}
                onChange={(e) => setPricePresetId(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              >
                {PRICE_RANGE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="skin-type-filter" className="font-label block text-[11px] font-bold text-[#6C5F7A]">
                نوع البشرة أو الشعر
              </label>
              <select
                id="skin-type-filter"
                value={selectedSkinType}
                onChange={(e) => setSelectedSkinType(e.target.value as SkinHairType | 'all')}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              >
                <option value="all">الكل</option>
                {SKIN_HAIR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="concern-filter" className="font-label block text-[11px] font-bold text-[#6C5F7A]">
                الاحتياج والهدف
              </label>
              <select
                id="concern-filter"
                value={selectedConcern}
                onChange={(e) => setSelectedConcern(e.target.value as BeautyConcern | 'all')}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#2D2338] focus:border-[#8B6BB1] focus:bg-white focus:outline-none"
              >
                <option value="all">كل الاحتياجات</option>
                {BEAUTY_CONCERNS.map((concern) => (
                  <option key={concern} value={concern}>
                    {concern}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 text-xs font-bold text-[#2D2338]">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="h-4 w-4 accent-[#8B6BB1]"
                />
                <span>المتوفر للتوصيل فقط</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Results Count + Active Filter Reset */}
      <div className="font-label flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#6C5F7A]">
        <span className="tabular-nums">
          نعرض لكِ {results.length} من أصل {products.length} منتج
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[#8B6BB1] hover:underline"
          >
            إعادة ضبط كل الفلاتر
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="rounded-3xl border border-[#EAE4DC] bg-white px-6 py-16 text-center shadow-xs">
          <p className="font-heading text-lg font-extrabold text-[#2D2338]">
            لم نجد منتجاً يطابق اختياراتكِ الآن
          </p>
          <p className="mt-1.5 text-sm text-[#6C5F7A]">
            جرّبي تخفيف أحد الفلاتر أو أعيدي ضبط البحث لنعرض لكِ كل تشكيلة أورا.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="font-label mt-5 rounded-2xl bg-[#8B6BB1] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#74559A]"
          >
            عرض كل المنتجات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((product) => {
            const rating = getProductRatingStats(product.id, reviews);
            return (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                ratingAverage={rating.average}
                ratingCount={rating.count}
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
