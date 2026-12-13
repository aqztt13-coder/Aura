import React from 'react';
import { Search, X } from 'lucide-react';
import { CategoryId, Product, QuickFilterId, SortOption } from '../types';
import { sanitizeLiveInput } from '../utils/security';
import {
  CATEGORY_LABELS,
  filterAndSortProducts,
  QUICK_FILTERS,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface ExploreViewProps {
  products: Product[];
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
  'makeup',
  'gifts',
];

export const ExploreView: React.FC<ExploreViewProps> = ({
  products,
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
  const brands = Array.from(new Set(products.map((p) => p.brand))).sort();

  const results = filterAndSortProducts(products, {
    category: selectedCategory,
    quickFilter,
    searchQuery,
    brand: selectedBrand,
    sortBy,
  });

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedBrand !== 'all' ||
    quickFilter !== 'all' ||
    sortBy !== 'featured';

  const resetFilters = () => {
    onSearchChange('');
    onSelectCategory('all');
    onSelectBrand('all');
    onSelectQuickFilter('all');
    onSortChange('featured');
  };

  return (
    <div className="space-y-7 pb-10">
      <div className="border-b border-[#EAE4DC] pb-6">
        <h1 className="font-heading text-2xl font-extrabold text-[#2D2338] sm:text-3xl">
          اكتشفي تشكيلتنا بهدوء
        </h1>
        <p className="mt-1 text-sm text-[#6C5F7A]">
          ابحثي عن عطركِ المفضل أو مستحضر العناية الذي يناسب يومكِ
        </p>

        {/* Search Input */}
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
            placeholder="ابحثي عن خزامى، سيروم، تنت، أو بوكس هدايا..."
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

        {/* Quick Filter Chips + Brand & Sort Controls */}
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

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="brand-filter" className="font-label text-xs font-bold text-[#6C5F7A]">
                المجموعة:
              </label>
              <select
                id="brand-filter"
                value={selectedBrand}
                onChange={(e) => onSelectBrand(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#EAE4DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#2D2338] focus:border-[#8B6BB1] focus:outline-none"
              >
                <option value="all">كل المجموعات</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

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
                <option value="newest">وصل حديثاً</option>
                <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
                <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-label text-xs font-bold text-[#8B6BB1] hover:underline whitespace-nowrap shrink-0"
              >
                مسح الاختيارات
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="font-label flex items-center justify-between text-xs font-bold text-[#6C5F7A]">
        <span className="tabular-nums">
          نعرض لكِ {results.length} من أصل {products.length} منتج
        </span>
      </div>

      {results.length === 0 ? (
        <div className="rounded-3xl border border-[#EAE4DC] bg-white px-6 py-16 text-center shadow-xs">
          <p className="font-heading text-lg font-extrabold text-[#2D2338]">
            لم نجد منتجاً يطابق بحثكِ الآن
          </p>
          <p className="mt-1.5 text-sm text-[#6C5F7A]">
            جرّبي كلمة أقرب أو أعيدي ضبط الاختيارات لنعرض لكِ كل تشكيلة أورا.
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
          {results.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onOpenProduct={onOpenProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}
    </div>
  );
};
