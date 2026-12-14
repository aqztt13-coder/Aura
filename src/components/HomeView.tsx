import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Droplets,
  Gift,
  Heart,
  Palette,
  Sparkles,
  SprayCan,
  Star,
  Tag,
  Wind,
  X,
} from 'lucide-react';
import {
  BEAUTY_JOURNAL_ARTICLES,
  EDITORIAL_JOURNAL_IMAGE,
  HERO_BANNER_IMAGE,
} from '../data/seedProducts';
import {
  BrandRecord,
  CategoryIconName,
  CategoryId,
  CategoryRecord,
  EditorialArticle,
  OfferNotification,
  Product,
  ProductReview,
  QuickFilterId,
  SiteContentConfig,
} from '../types';
import { isSafeRenderableImageSrc } from '../utils/security';
import {
  filterAndSortProducts,
  formatIQD,
  getCategoryLabel,
  getProductRatingStats,
  getVisibleReviews,
  QUICK_FILTERS,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  storeName?: string;
  products: Product[];
  categories: CategoryRecord[];
  brands: BrandRecord[];
  siteContent: SiteContentConfig;
  reviews: ProductReview[];
  offers: OfferNotification[];
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onGoToExplore: (quickFilter?: QuickFilterId, brand?: string) => void;
  onOpenOffers: () => void;
}

const CATEGORY_ICON_MAP: Record<
  CategoryIconName,
  React.ComponentType<{ className?: string }>
> = {
  sparkles: Sparkles,
  spray: SprayCan,
  droplets: Droplets,
  wind: Wind,
  palette: Palette,
  gift: Gift,
  heart: Heart,
  star: Star,
};

export const HomeView: React.FC<HomeViewProps> = ({
  storeName = 'أورا',
  products,
  categories,
  brands,
  siteContent,
  reviews,
  offers,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onGoToExplore,
  onOpenOffers,
}) => {
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [heroErrorIds, setHeroErrorIds] = useState<Record<string, boolean>>({});
  const [journalImgError, setJournalImgError] = useState(false);
  const [homeQuickFilter, setHomeQuickFilter] = useState<QuickFilterId>('all');
  const [showcaseTab, setShowcaseTab] = useState<'newest' | 'gifts'>('newest');
  const [activeArticle, setActiveArticle] = useState<EditorialArticle | null>(null);

  const featuredSections = siteContent.featuredSections;
  const visibleHeroes = [...siteContent.heroBanners]
    .filter((h) => h.isVisible)
    .sort((a, b) => a.order - b.order);
  const activeHero =
    visibleHeroes[heroSlideIndex % Math.max(1, visibleHeroes.length)] ?? null;

  const visiblePromoBanners = [...siteContent.promoBanners]
    .filter((b) => b.isVisible)
    .sort((a, b) => a.order - b.order);

  const visibleTopCategories = [...categories]
    .filter((c) => c.isVisible && !c.parentId)
    .sort((a, b) => a.order - b.order);

  const visibleFeaturedBrands = [...brands]
    .filter((b) => b.isVisible)
    .sort((a, b) => a.order - b.order);

  const bestSellers = products.filter((p) => p.isBestseller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const giftCollections = products
    .filter((p) => p.category === 'gifts' || p.isGiftSuitable)
    .slice(0, 4);

  const displayedCatalog = filterAndSortProducts(products, {
    category: selectedCategory,
    categories,
    quickFilter: homeQuickFilter,
    sortBy: homeQuickFilter === 'newest' ? 'newest' : 'featured',
  });

  const featuredOffer = offers[0];
  const discountedCount = products.filter(
    (p) => p.oldPrice && p.oldPrice > p.price
  ).length;
  const latestReviews = getVisibleReviews(reviews).slice(0, 3);

  const renderProductGrid = (items: Product[]) => (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {items.map((product) => {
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
  );

  const articleRecommendedProducts = activeArticle
    ? activeArticle.recommendedProductIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
    : [];

  return (
    <div className="space-y-14 pb-8 md:space-y-20">
      {/* 1. Promotional Luxury Hero Campaign (CMS-Driven) */}
      {activeHero && (
        <section className="overflow-hidden rounded-3xl border border-[#E9DFD6] bg-gradient-to-l from-[#F5EEE6] via-[#FAF6F2] to-[#F6EAEB]/75">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-14">
              {activeHero.kicker && (
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-[#C6A472]" aria-hidden="true" />
                  <span
                    dir="ltr"
                    className="font-editorial text-xs font-semibold tracking-[0.26em] text-[#5B1B2E]"
                  >
                    {activeHero.kicker}
                  </span>
                </div>
              )}

              <h1 className="font-heading mt-4 text-3xl font-extrabold leading-[1.2] text-[#26171C] sm:text-4xl lg:text-[46px]">
                {activeHero.title}
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#6F5B61] sm:text-base">
                {activeHero.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onGoToExplore(activeHero.primaryCtaFilter ?? 'all')}
                  className="font-label inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#5B1B2E] px-7 py-3 text-sm font-bold text-[#FAF6F2] transition-all duration-200 hover:bg-[#431220] active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <span>{activeHero.primaryCtaLabel || 'اكتشفي التشكيلة'}</span>
                  <ArrowLeft className="h-4 w-4 text-[#EFE5D4]" />
                </button>

                {activeHero.secondaryCtaLabel && (
                  <button
                    type="button"
                    onClick={() => onGoToExplore(activeHero.secondaryCtaFilter ?? 'gifts')}
                    className="font-label inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-5 py-3 text-sm font-bold text-[#26171C] transition-colors hover:border-[#C6A472] hover:text-[#5B1B2E] whitespace-nowrap shrink-0"
                  >
                    <Gift className="h-4 w-4 text-[#C6A472]" />
                    <span>{activeHero.secondaryCtaLabel}</span>
                  </button>
                )}
              </div>

              {/* Quiet Trust Markers — Unboxed Metadata */}
              <div className="font-label mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E9DFD6] pt-5 text-xs text-[#6F5B61]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span>توصيل لجميع محافظات العراق</span>
                  <span aria-hidden="true" className="text-[#C6A472]">·</span>
                  <span>الدفع عند الاستلام</span>
                  <span aria-hidden="true" className="text-[#C6A472]">·</span>
                  <span>مكونات شفافة وتغليف فاخر</span>
                </div>
                {visibleHeroes.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {visibleHeroes.map((h, idx) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setHeroSlideIndex(idx)}
                        aria-label={`عرض البنر ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === heroSlideIndex % visibleHeroes.length
                            ? 'w-6 bg-[#5B1B2E]'
                            : 'w-2 bg-[#D6C7BC] hover:bg-[#C6A472]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="relative min-h-[260px] overflow-hidden bg-[#F5EEE6] sm:min-h-[340px] lg:col-span-6 lg:min-h-full">
              {!heroErrorIds[activeHero.id] &&
              isSafeRenderableImageSrc(activeHero.image || HERO_BANNER_IMAGE) ? (
                <img
                  src={activeHero.image || HERO_BANNER_IMAGE}
                  alt={activeHero.title}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setHeroErrorIds((prev) => ({ ...prev, [activeHero.id]: true }))
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] w-full items-center justify-center bg-gradient-to-br from-[#F6EAEB] to-[#F5EEE6]">
                  <span className="font-editorial text-2xl tracking-[0.25em] text-[#5B1B2E]">
                    {storeName}
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. Shop by Category */}
      {featuredSections.showCategories && (
        <section aria-labelledby="categories-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p
                dir="ltr"
                className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
              >
                SHOP BY CATEGORY
              </p>
              <h2
                id="categories-heading"
                className="font-heading mt-1 text-xl font-extrabold text-[#26171C] sm:text-2xl"
              >
                تسوّقي حسب القسم
              </h2>
            </div>
            <p className="text-xs text-[#6F5B61] sm:text-sm">
              اختاري القسم الأقرب لروتينكِ اليومي في العطور والبشرة والشعر
            </p>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 md:grid-cols-6">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              aria-pressed={selectedCategory === 'all'}
              className={`group flex min-w-[104px] flex-col items-center rounded-2xl border p-4 text-center transition-all duration-200 sm:min-w-0 ${
                selectedCategory === 'all'
                  ? 'border-[#5B1B2E] bg-[#5B1B2E] text-[#FAF6F2] shadow-md shadow-[#5B1B2E]/15'
                  : 'border-[#E9DFD6] bg-[#FFFDFB] text-[#26171C] hover:border-[#C98A95] hover:bg-[#F6EAEB]/45'
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#FAF6F2]/15 text-[#EFE5D4]'
                    : 'bg-[#F5EEE6] text-[#5B1B2E] group-hover:bg-[#F6EAEB]'
                }`}
              >
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="font-label mt-3 text-xs font-bold leading-snug">
                الكل
              </span>
            </button>

            {visibleTopCategories.map((cat) => {
              const Icon = CATEGORY_ICON_MAP[cat.icon ?? 'sparkles'] ?? Sparkles;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  aria-pressed={isSelected}
                  className={`group flex min-w-[104px] flex-col items-center rounded-2xl border p-4 text-center transition-all duration-200 sm:min-w-0 ${
                    isSelected
                      ? 'border-[#5B1B2E] bg-[#5B1B2E] text-[#FAF6F2] shadow-md shadow-[#5B1B2E]/15'
                      : 'border-[#E9DFD6] bg-[#FFFDFB] text-[#26171C] hover:border-[#C98A95] hover:bg-[#F6EAEB]/45'
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                      isSelected
                        ? 'bg-[#FAF6F2]/15 text-[#EFE5D4]'
                        : 'bg-[#F5EEE6] text-[#5B1B2E] group-hover:bg-[#F6EAEB]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-label mt-3 text-xs font-bold leading-snug">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Exclusive Promotional Strip & CMS Promo Banners */}
      {featuredSections.showOffersStrip && featuredOffer && (
        <section
          aria-label="العرض الحصري الحالي"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#C6A472]/40 bg-gradient-to-l from-[#FFFDFB] via-[#FAF6F2] to-[#F6EAEB]/70 p-5 sm:flex-row sm:items-center sm:px-7"
        >
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5B1B2E] text-[#EFE5D4]">
              <Tag className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-sm font-extrabold text-[#26171C] sm:text-base">
                {featuredOffer.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#6F5B61]">
                {featuredOffer.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {featuredOffer.code && (
              <span className="font-label rounded-lg border border-dashed border-[#C6A472] bg-[#FFFDFB] px-3.5 py-2 text-xs font-extrabold tracking-widest text-[#5B1B2E]">
                {featuredOffer.code}
              </span>
            )}
            <button
              type="button"
              onClick={onOpenOffers}
              className="font-label rounded-xl bg-[#2A1219] px-4 py-2 text-xs font-bold text-[#FAF6F2] transition-colors hover:bg-[#5B1B2E] whitespace-nowrap shrink-0"
            >
              كل العروض ({offers.length})
            </button>
          </div>
        </section>
      )}

      {visiblePromoBanners.length > 0 && selectedCategory === 'all' && (
        <section aria-label="البنرات الترويجية" className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visiblePromoBanners.map((banner) => (
            <div
              key={banner.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] p-6 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <h3 className="font-heading text-base font-extrabold text-[#26171C]">
                  {banner.title}
                </h3>
                {banner.subtitle && (
                  <p className="text-xs leading-relaxed text-[#6F5B61]">
                    {banner.subtitle}
                  </p>
                )}
              </div>
              {banner.ctaLabel && (
                <button
                  type="button"
                  onClick={() => onGoToExplore(banner.targetFilter ?? 'offers')}
                  className="font-label inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#5B1B2E] px-4 py-2.5 text-xs font-bold text-[#FAF6F2] hover:bg-[#431220]"
                >
                  <span>{banner.ctaLabel}</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </section>
      )}

      {/* 4. Best-Selling Products */}
      {featuredSections.showBestSellers && selectedCategory === 'all' && bestSellers.length > 0 && (
        <section aria-labelledby="bestsellers-heading" className="space-y-6">
          <div className="flex items-end justify-between gap-4 border-b border-[#E9DFD6] pb-4">
            <div>
              <p
                dir="ltr"
                className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
              >
                SIGNATURE FAVORITES
              </p>
              <h2
                id="bestsellers-heading"
                className="font-heading mt-1 text-xl font-extrabold text-[#26171C] sm:text-2xl"
              >
                الأكثر مبيعاً في {storeName}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onGoToExplore('bestsellers')}
              className="font-label inline-flex items-center gap-1.5 text-xs font-bold text-[#5B1B2E] transition-colors hover:text-[#431220] whitespace-nowrap shrink-0 sm:text-sm"
            >
              <span>عرض الكل</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>

          {renderProductGrid(bestSellers)}
        </section>
      )}

      {/* 5. Featured Brands & Houses */}
      {featuredSections.showBrands && selectedCategory === 'all' && visibleFeaturedBrands.length > 0 && (
        <section aria-labelledby="brands-heading" className="space-y-6">
          <div className="border-b border-[#E9DFD6] pb-4">
            <p
              dir="ltr"
              className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
            >
              THE AURA LINES
            </p>
            <h2
              id="brands-heading"
              className="font-heading mt-1 text-xl font-extrabold text-[#26171C] sm:text-2xl"
            >
              تسوّقي حسب العلامة والخط المتخصص
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleFeaturedBrands.map((brand, idx) => {
              const count = products.filter((p) => p.brand === brand.name).length;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => onGoToExplore('all', brand.name)}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] p-6 text-right transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6A472] hover:bg-[#FAF6F2]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      {brand.logo && isSafeRenderableImageSrc(brand.logo) ? (
                        <img
                          src={brand.logo}
                          alt={brand.name}
                          className="h-8 max-w-[96px] object-contain"
                        />
                      ) : (
                        <span
                          dir="ltr"
                          className="font-editorial text-sm font-semibold text-[#C6A472]"
                        >
                          0{idx + 1}.
                        </span>
                      )}
                      <span className="font-label text-[11px] font-bold text-[#6F5B61] tabular-nums">
                        {count} منتجات
                      </span>
                    </div>
                    <h3 className="font-heading mt-3 text-lg font-extrabold text-[#5B1B2E]">
                      {brand.name}
                    </h3>
                    {brand.tagline && (
                      <p className="mt-1 text-xs font-bold text-[#26171C]">
                        {brand.tagline}
                      </p>
                    )}
                    {brand.specialty && (
                      <p className="mt-1 text-xs leading-relaxed text-[#6F5B61]">
                        {brand.specialty}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E9DFD6] pt-3.5 text-xs font-bold text-[#26171C] group-hover:text-[#5B1B2E]">
                    <span>استكشفي المجموعة</span>
                    <ArrowLeft className="h-4 w-4 text-[#C6A472] transition-transform group-hover:-translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. New Arrivals & Curated Gift Collections Switcher */}
      {featuredSections.showCuratedEdits &&
        selectedCategory === 'all' &&
        (newArrivals.length > 0 || giftCollections.length > 0) && (
        <section aria-labelledby="curated-heading" className="space-y-6">
          <div className="flex flex-col gap-4 border-b border-[#E9DFD6] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                dir="ltr"
                className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
              >
                CURATED EDITS
              </p>
              <h2
                id="curated-heading"
                className="font-heading mt-1 text-xl font-extrabold text-[#26171C] sm:text-2xl"
              >
                {showcaseTab === 'newest'
                  ? `وصل حديثاً إلى ${storeName}`
                  : 'مجموعات الهدايا والتنسيقات الفاخرة'}
              </h2>
            </div>

            <div className="inline-flex rounded-xl border border-[#E9DFD6] bg-[#F5EEE6] p-1">
              <button
                type="button"
                onClick={() => setShowcaseTab('newest')}
                className={`font-label rounded-lg px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  showcaseTab === 'newest'
                    ? 'bg-[#5B1B2E] text-[#FAF6F2]'
                    : 'text-[#6F5B61] hover:text-[#26171C]'
                }`}
              >
                وصل حديثاً
              </button>
              <button
                type="button"
                onClick={() => setShowcaseTab('gifts')}
                className={`font-label rounded-lg px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  showcaseTab === 'gifts'
                    ? 'bg-[#5B1B2E] text-[#FAF6F2]'
                    : 'text-[#6F5B61] hover:text-[#26171C]'
                }`}
              >
                بوكسات الهدايا
              </button>
            </div>
          </div>

          {renderProductGrid(showcaseTab === 'newest' ? newArrivals : giftCollections)}
        </section>
      )}

      {/* 7. Editorial Beauty Journal & Skincare/Haircare Recommendations */}
      {featuredSections.showBeautyJournal && selectedCategory === 'all' && (
        <section
          aria-labelledby="journal-heading"
          className="overflow-hidden rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB]"
        >
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="relative min-h-[240px] bg-[#F5EEE6] lg:col-span-5">
              {!journalImgError ? (
                <img
                  src={EDITORIAL_JOURNAL_IMAGE}
                  alt="مجلة أورا للروتين اليومي والعناية بالبشرة والشعر"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setJournalImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-[#F6EAEB]">
                  <BookOpen className="h-10 w-10 text-[#5B1B2E]" />
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
              <div>
                <p
                  dir="ltr"
                  className="font-editorial text-xs font-semibold tracking-[0.24em] text-[#C6A472]"
                >
                  AURA BEAUTY JOURNAL
                </p>
                <h2
                  id="journal-heading"
                  className="font-heading mt-1.5 text-xl font-extrabold text-[#26171C] sm:text-2xl"
                >
                  توصيات وروتين العناية من خبيرات أورا
                </h2>
                <p className="mt-2 text-sm text-[#6F5B61]">
                  أدلة عملية مختصرة تساعدكِ على بناء روتين هادئ وفعّال للبشرة والشعر والعطور.
                </p>
              </div>

              <div className="mt-6 divide-y divide-[#E9DFD6]">
                {BEAUTY_JOURNAL_ARTICLES.map((article, idx) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="group flex w-full items-start justify-between gap-4 py-4 text-right transition-colors first:pt-2 last:pb-0"
                  >
                    <div>
                      <div className="font-label flex items-center gap-2 text-[11px] text-[#6F5B61]">
                        <span className="font-bold text-[#5B1B2E]">
                          0{idx + 1}. {article.categoryLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>
                      <h3 className="font-heading mt-1 text-sm font-extrabold text-[#26171C] transition-colors group-hover:text-[#5B1B2E] sm:text-base">
                        {article.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#6F5B61] line-clamp-2">
                        {article.excerpt}
                      </p>
                    </div>
                    <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E9DFD6] text-[#5B1B2E] transition-colors group-hover:border-[#5B1B2E] group-hover:bg-[#5B1B2E] group-hover:text-[#FAF6F2]">
                      <ArrowLeft className="h-4 w-4" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Genuine Customer Reviews Spotlight (Zero Fake Testimonials) */}
      {featuredSections.showReviewsSpotlight && selectedCategory === 'all' && (
        <section
          aria-labelledby="reviews-spotlight-heading"
          className="rounded-3xl border border-[#E9DFD6] bg-[#F5EEE6]/70 p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p
                dir="ltr"
                className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
              >
                VERIFIED EXPERIENCES
              </p>
              <h2
                id="reviews-spotlight-heading"
                className="font-heading mt-1 text-xl font-extrabold text-[#26171C] sm:text-2xl"
              >
                تجارب وآراء عميلات {storeName} الحقيقية
              </h2>
            </div>
            <span className="font-label text-xs font-semibold text-[#6F5B61]">
              تقييمات حقيقية من عميلاتنا فقط — بدون أي تقييمات افتراضية
            </span>
          </div>

          {latestReviews.length === 0 ? (
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] p-6 sm:flex-row sm:items-center">
              <div>
                <p className="font-heading text-sm font-extrabold text-[#26171C]">
                  جربتِ أحد منتجات {storeName}؟ شاركينا رأيكِ الصادق
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#6F5B61]">
                  نلتزم بعرض التجارب الحقيقية فقط. افتحي أي منتج وأضيفي تقييمكِ لتساعدي غيركِ في اختيار الأنسب.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onGoToExplore('all')}
                className="font-label rounded-xl bg-[#5B1B2E] px-5 py-2.5 text-xs font-bold text-[#FAF6F2] transition-colors hover:bg-[#431220] whitespace-nowrap shrink-0"
              >
                تصفحي المنتجات
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {latestReviews.map((review) => {
                const reviewedProduct = products.find((p) => p.id === review.productId);
                return (
                  <div
                    key={review.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 text-[#C6A472]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < review.rating ? 'fill-current' : 'text-[#E9DFD6]'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-label text-[11px] text-[#6F5B61]">
                          {new Date(review.createdAt).toLocaleDateString('ar-IQ')}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#26171C]">
                        «{review.comment}»
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E9DFD6] pt-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-heading text-xs font-extrabold text-[#5B1B2E]">
                          {review.authorName}
                        </span>
                        {review.isVerifiedPurchase && review.verifiedOrderId && (
                          <span className="font-label inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            <BadgeCheck className="h-3 w-3" />
                            موثّق
                          </span>
                        )}
                      </div>
                      {reviewedProduct && (
                        <button
                          type="button"
                          onClick={() => onOpenProduct(reviewedProduct)}
                          className="font-label text-[11px] font-bold text-[#6F5B61] underline decoration-[#C6A472] underline-offset-4 hover:text-[#5B1B2E]"
                        >
                          {reviewedProduct.name}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 9. Complete Filterable Storefront Catalog */}
      {(featuredSections.showFullCatalog || selectedCategory !== 'all') && (
      <section aria-labelledby="catalog-heading" className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-[#E9DFD6] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="catalog-heading"
              className="font-heading text-xl font-extrabold text-[#26171C] sm:text-2xl"
            >
              {selectedCategory === 'all'
                ? `تشكيلة ${storeName} الكاملة`
                : getCategoryLabel(selectedCategory, categories)}
            </h2>
            <p className="font-label mt-1 text-xs text-[#6F5B61] tabular-nums">
              {displayedCatalog.length} منتج مختار بعناية
              {discountedCount > 0 && selectedCategory === 'all'
                ? ` · ${discountedCount} عروض متوفرة الآن`
                : ''}
            </p>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {QUICK_FILTERS.map((qf) => {
              const isActive = homeQuickFilter === qf.id;
              return (
                <button
                  key={qf.id}
                  type="button"
                  onClick={() => setHomeQuickFilter(qf.id)}
                  aria-pressed={isActive}
                  className={`font-label rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#5B1B2E] text-[#FAF6F2]'
                      : 'border border-[#E9DFD6] bg-[#FFFDFB] text-[#6F5B61] hover:border-[#C98A95] hover:text-[#5B1B2E]'
                  }`}
                >
                  {qf.label}
                </button>
              );
            })}
          </div>
        </div>

        {displayedCatalog.length === 0 ? (
          <div className="rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] p-12 text-center">
            <p className="font-heading text-base font-extrabold text-[#26171C]">
              لا توجد منتجات مطابقة لهذا التصنيف حالياً
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                setHomeQuickFilter('all');
              }}
              className="font-label mt-4 rounded-xl bg-[#5B1B2E] px-5 py-2.5 text-xs font-bold text-[#FAF6F2] hover:bg-[#431220]"
            >
              عرض كل المنتجات
            </button>
          </div>
        ) : (
          renderProductGrid(displayedCatalog)
        )}
      </section>
      )}

      {/* Editorial Beauty Journal Article Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1219]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E9DFD6] bg-[#FAF6F2] px-6 py-5">
              <div>
                <p className="font-label text-xs font-bold text-[#C6A472]">
                  {activeArticle.categoryLabel} · {activeArticle.readTime}
                </p>
                <h3 className="font-heading mt-1 text-xl font-extrabold text-[#26171C]">
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="إغلاق المقال"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#6F5B61] hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-6 overflow-y-auto p-6">
              <p className="text-sm leading-relaxed text-[#6F5B61]">
                {activeArticle.excerpt}
              </p>

              <ol className="space-y-3">
                {activeArticle.steps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2]/70 p-4"
                  >
                    <span
                      dir="ltr"
                      className="font-editorial text-lg font-semibold leading-none text-[#5B1B2E]"
                    >
                      0{index + 1}.
                    </span>
                    <p className="text-sm leading-relaxed text-[#26171C]">{step}</p>
                  </li>
                ))}
              </ol>

              {articleRecommendedProducts.length > 0 && (
                <div>
                  <h4 className="font-heading text-sm font-extrabold text-[#26171C]">
                    المنتجات الموصى بها لهذا الروتين
                  </h4>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {articleRecommendedProducts.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveArticle(null);
                          onOpenProduct(item);
                        }}
                        className="group flex flex-col overflow-hidden rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] text-right transition-colors hover:border-[#5B1B2E]"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5EEE6]">
                          <img
                            src={item.images[0]}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-3">
                          <p className="font-heading text-xs font-extrabold text-[#26171C] line-clamp-1 group-hover:text-[#5B1B2E]">
                            {item.name}
                          </p>
                          <p className="font-label mt-1 text-xs font-bold text-[#5B1B2E] tabular-nums">
                            {formatIQD(item.price)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
