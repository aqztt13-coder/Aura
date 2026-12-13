import React, { useState } from 'react';
import {
  ArrowLeft,
  Droplets,
  Gift,
  Palette,
  Sparkles,
  SprayCan,
} from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seedProducts';
import { CategoryId, Product, QuickFilterId } from '../types';
import {
  CATEGORY_LABELS,
  filterAndSortProducts,
  QUICK_FILTERS,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  products: Product[];
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onGoToExplore: (quickFilter?: QuickFilterId) => void;
}

const CIRCULAR_CATEGORIES: {
  id: CategoryId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'all', label: CATEGORY_LABELS.all, icon: Sparkles },
  { id: 'perfumes', label: CATEGORY_LABELS.perfumes, icon: SprayCan },
  { id: 'skincare', label: CATEGORY_LABELS.skincare, icon: Droplets },
  { id: 'makeup', label: CATEGORY_LABELS.makeup, icon: Palette },
  { id: 'gifts', label: CATEGORY_LABELS.gifts, icon: Gift },
];

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onGoToExplore,
}) => {
  const [quickFilter, setQuickFilter] = useState<QuickFilterId>('all');

  const bestsellers = filterAndSortProducts(products, {
    category: 'all',
    onlyBestsellers: true,
    sortBy: 'featured',
  });

  const catalogProducts = filterAndSortProducts(products, {
    category: selectedCategory,
    quickFilter,
    sortBy: quickFilter === 'newest' ? 'newest' : 'featured',
  });

  const showCuratedShelf = selectedCategory === 'all' && quickFilter === 'all' && bestsellers.length > 0;

  return (
    <div className="space-y-12 pb-8 md:space-y-16">
      {/* Calm Warm Marble & Lavender Dew Hero Banner */}
      <section className="overflow-hidden rounded-3xl border border-[#EAE4DC] bg-gradient-to-bl from-[#F4EFF8] via-[#FAF8F5] to-[#F4EFF8]/70 shadow-[0_12px_36px_-18px_rgba(45,35,56,0.12)]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center p-6 sm:p-9 lg:col-span-6 lg:p-14">
            <span className="font-label text-xs font-bold tracking-wide text-[#8B6BB1]">
              دلّلي نفسكِ اليوم
            </span>
            <h1 className="font-heading mt-3 text-2xl font-extrabold leading-snug text-[#2D2338] sm:text-4xl lg:text-[42px] lg:leading-[1.2] [text-wrap:balance]">
              أورا.. روتينكِ اليومي للراحة والجمال
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6C5F7A] sm:text-base">
              عطور هادئة ومستحضرات عناية مختارة بعناية لتمنحكِ لحظة استرخاء كل يوم.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onGoToExplore('all')}
                className="font-label inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#8B6BB1] px-7 py-3 text-sm font-bold text-white shadow-sm shadow-[#8B6BB1]/20 transition-all duration-200 hover:bg-[#74559A] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>اكتشفي التشكيلة</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onGoToExplore('gifts')}
                className="font-label inline-flex min-h-[46px] items-center rounded-2xl border border-[#EAE4DC] bg-white px-5 py-3 text-sm font-bold text-[#2D2338] transition-all duration-200 hover:border-[#8B6BB1]/40 hover:bg-[#F4EFF8]/50 active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                بوكسات الهدايا
              </button>
            </div>
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden lg:col-span-6 lg:aspect-auto lg:min-h-[380px]">
            <img
              src={HERO_BANNER_IMAGE}
              alt="أورا.. روتينكِ اليومي للراحة والجمال"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Circular Categories Filter */}
      <section aria-labelledby="categories-heading">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="categories-heading"
              className="font-heading text-xl font-extrabold text-[#2D2338] sm:text-2xl"
            >
              تصفّحي على راحتكِ
            </h2>
            <p className="mt-0.5 text-xs text-[#6C5F7A] sm:text-sm">
              اختاري القسم الأقرب لروتينكِ اليومي
            </p>
          </div>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="font-label text-xs font-bold text-[#8B6BB1] hover:underline whitespace-nowrap shrink-0"
            >
              عرض كل الأقسام
            </button>
          )}
        </div>

        <div className="no-scrollbar mt-5 flex items-start gap-5 overflow-x-auto pb-2 sm:gap-8">
          {CIRCULAR_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                aria-pressed={isSelected}
                className="group flex min-w-[84px] flex-col items-center gap-2.5 text-center transition-transform active:scale-95 focus-visible:outline-none sm:min-w-[100px]"
              >
                <span
                  className={`flex h-16 w-16 items-center justify-center rounded-full border transition-all duration-200 sm:h-[74px] sm:w-[74px] ${
                    isSelected
                      ? 'border-[#8B6BB1] bg-[#8B6BB1] text-white shadow-md shadow-[#8B6BB1]/25'
                      : 'border-[#EAE4DC] bg-[#F4EFF8] text-[#8B6BB1] group-hover:border-[#8B6BB1]/45 group-hover:bg-white'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <span
                  className={`font-label text-xs font-bold transition-colors whitespace-nowrap ${
                    isSelected ? 'text-[#8B6BB1]' : 'text-[#2D2338]'
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Most Loved Shelf (when viewing default unfiltered Home) */}
      {showCuratedShelf && (
        <section aria-labelledby="bestsellers-heading">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2
                id="bestsellers-heading"
                className="font-heading text-xl font-extrabold text-[#2D2338] sm:text-2xl"
              >
                الأكثر طلباً بين صديقات أورا
              </h2>
              <p className="mt-0.5 text-xs text-[#6C5F7A] sm:text-sm">
                القطع التي تعودين إليها كل يوم من غير تردد
              </p>
            </div>
            <button
              type="button"
              onClick={() => onGoToExplore('bestsellers')}
              className="font-label inline-flex items-center gap-1 text-xs font-bold text-[#8B6BB1] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
            >
              <span>شوفي الكل</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {bestsellers.slice(0, 4).map((product) => (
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
        </section>
      )}

      {/* Curated Collection + Quick Filter Chips */}
      <section aria-labelledby="all-products-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="all-products-heading"
              className="font-heading text-xl font-extrabold text-[#2D2338] sm:text-2xl"
            >
              {selectedCategory === 'all'
                ? 'تشكيلة أورا الكاملة'
                : CATEGORY_LABELS[selectedCategory]}
            </h2>
            <p className="mt-0.5 text-xs text-[#6C5F7A] sm:text-sm tabular-nums">
              {catalogProducts.length} منتج مختار بعناية وجاهز للتوصيل
            </p>
          </div>

          {/* Interactive Quick Filter Chips */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {QUICK_FILTERS.map((chip) => {
              const active = quickFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setQuickFilter(chip.id)}
                  aria-pressed={active}
                  className={`font-label min-h-[40px] rounded-2xl border px-4 py-2 text-xs font-bold transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#8B6BB1] bg-[#8B6BB1] text-white shadow-xs'
                      : 'border-[#EAE4DC] bg-white text-[#2D2338] hover:border-[#8B6BB1]/40 hover:bg-[#F4EFF8]/60'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {catalogProducts.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-[#EAE4DC] bg-white p-12 text-center shadow-xs">
            <p className="text-sm font-semibold text-[#6C5F7A]">
              لا توجد قطع مطابقة لهذا الاختيار حالياً، جرّبي عرض التشكيلة كاملة.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                setQuickFilter('all');
              }}
              className="font-label mt-4 rounded-2xl bg-[#8B6BB1] px-6 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#74559A]"
            >
              عرض كل منتجات أورا
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {catalogProducts.map((product) => (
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
      </section>
    </div>
  );
};
