import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Menu,
  Package,
  ShoppingBag,
} from 'lucide-react';
import {
  AppView,
  BrandRecord,
  CategoryId,
  CategoryRecord,
  Product,
  QuickFilterId,
} from '../types';
import { formatIQD } from '../utils/storeLogic';
import { AuraBrandLogo } from './AuraBrandLogo';

interface HeaderNavProps {
  storeName: string;
  logoSrc?: string;
  activeView: AppView;
  products: Product[];
  categories: CategoryRecord[];
  brands: BrandRecord[];
  onNavigate: (view: AppView) => void;
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
  onSelectCategoryExplore: (category: CategoryId) => void;
  onGoToExplore: (quickFilter?: QuickFilterId, brand?: string) => void;
  onOpenProduct: (product: Product) => void;
  cartCount: number;
  wishlistCount: number;
  notificationCount: number;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  storeName,
  logoSrc,
  activeView,
  products,
  categories,
  brands,
  onNavigate,
  onOpenMenu,
  onOpenNotifications,
  onSelectCategoryExplore,
  onGoToExplore,
  onOpenProduct,
  cartCount,
  wishlistCount,
  notificationCount,
}) => {
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isMegaOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setIsMegaOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMegaOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isMegaOpen]);

  const featuredSpotlight =
    products.find((p) => p.isBestseller && p.oldPrice) ?? products[0] ?? null;
  const visibleTopCategories = [...categories]
    .filter((c) => c.isVisible && !c.parentId)
    .sort((a, b) => a.order - b.order);
  const visibleBrands = [...brands]
    .filter((b) => b.isVisible)
    .sort((a, b) => a.order - b.order);

  return (
    <header
      ref={megaRef}
      className="sticky top-0 z-30 border-b border-[#E9DFD6] bg-[#FAF6F2]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:h-[72px] lg:gap-8 lg:px-8">
        {/* Zone 1: Menu Trigger + Flexible AURA Brand Logo Slot */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="فتح القائمة الجانبية"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#26171C] transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E] active:scale-95"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsMegaOpen(false);
              onNavigate('home');
            }}
            className="rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-[#5B1B2E]"
          >
            <AuraBrandLogo storeName={storeName} logoSrc={logoSrc} variant="light" />
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links + Mega Menu Trigger */}
        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="التنقل الرئيسي"
        >
          <button
            type="button"
            onClick={() => {
              setIsMegaOpen(false);
              onNavigate('home');
            }}
            className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'home' && !isMegaOpen
                ? 'text-[#5B1B2E]'
                : 'text-[#6F5B61] hover:text-[#26171C]'
            }`}
          >
            <span>الرئيسية</span>
            {activeView === 'home' && !isMegaOpen && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C6A472]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMegaOpen((prev) => !prev)}
            aria-expanded={isMegaOpen}
            className={`relative inline-flex items-center gap-1 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isMegaOpen ? 'text-[#5B1B2E]' : 'text-[#6F5B61] hover:text-[#26171C]'
            }`}
          >
            <span>المجموعات</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isMegaOpen ? 'rotate-180 text-[#5B1B2E]' : ''
              }`}
            />
            {isMegaOpen && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C6A472]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsMegaOpen(false);
              onNavigate('explore');
            }}
            className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'explore'
                ? 'text-[#5B1B2E]'
                : 'text-[#6F5B61] hover:text-[#26171C]'
            }`}
          >
            <span>التسوق والبحث</span>
            {activeView === 'explore' && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C6A472]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsMegaOpen(false);
              onNavigate('wishlist');
            }}
            className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'wishlist'
                ? 'text-[#5B1B2E]'
                : 'text-[#6F5B61] hover:text-[#26171C]'
            }`}
          >
            <span>المفضلة</span>
            {wishlistCount > 0 && (
              <span className="mr-1.5 text-xs font-bold text-[#5B1B2E] tabular-nums">
                ({wishlistCount})
              </span>
            )}
            {activeView === 'wishlist' && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C6A472]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsMegaOpen(false);
              onNavigate('track-order');
            }}
            className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'track-order'
                ? 'text-[#5B1B2E]'
                : 'text-[#6F5B61] hover:text-[#26171C]'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            <span>تتبع الطلب</span>
            {activeView === 'track-order' && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C6A472]" />
            )}
          </button>
        </nav>

        {/* Zone 3: Offers Icon + Primary Shopping Bag CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsMegaOpen(false);
              onOpenNotifications();
            }}
            aria-label="الإشعارات والعروض"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#26171C] transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E] active:scale-95"
          >
            <Bell className="h-[19px] w-[19px]" />
            {notificationCount > 0 && (
              <span className="font-label absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#5B1B2E] px-1 text-[10px] font-bold text-[#FAF6F2] tabular-nums">
                {notificationCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsMegaOpen(false);
              onNavigate('cart');
            }}
            className="font-label hidden items-center gap-2 rounded-xl bg-[#5B1B2E] px-4 py-2.5 text-xs font-bold text-[#FAF6F2] transition-all hover:bg-[#431220] active:scale-[0.98] whitespace-nowrap shrink-0 md:inline-flex"
          >
            <ShoppingBag className="h-4 w-4 text-[#EFE5D4]" />
            <span>حقيبة التسوق</span>
            {cartCount > 0 && (
              <span className="rounded-md bg-[#C6A472]/25 px-1.5 py-0.5 text-[11px] font-extrabold text-[#FAF6F2] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Luxury Mega Menu */}
      {isMegaOpen && (
        <div
          role="region"
          aria-label="قائمة مجموعات وعلامات أورا"
          className="hidden border-t border-[#E9DFD6] bg-[#FFFDFB] shadow-[0_24px_48px_-24px_rgba(38,23,28,0.18)] md:block"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-8 py-8">
            {/* Column 1: Categories */}
            <div className="col-span-4 border-l border-[#E9DFD6] pl-6">
              <p className="font-editorial text-xs font-semibold tracking-[0.2em] text-[#C6A472]">
                CATEGORIES
              </p>
              <h3 className="font-heading mt-1 text-base font-extrabold text-[#26171C]">
                تسوقي حسب القسم
              </h3>
              <ul className="mt-4 space-y-2.5">
                {visibleTopCategories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMegaOpen(false);
                        onSelectCategoryExplore(cat.id);
                      }}
                      className="group flex w-full items-start justify-between rounded-xl p-2 text-right transition-colors hover:bg-[#F6EAEB]/70"
                    >
                      <div>
                        <span className="font-heading block text-sm font-bold text-[#26171C] group-hover:text-[#5B1B2E]">
                          {cat.name}
                        </span>
                        {cat.subtitle && (
                          <span className="mt-0.5 block text-xs text-[#6F5B61]">
                            {cat.subtitle}
                          </span>
                        )}
                      </div>
                      <ArrowLeft className="mt-1 h-4 w-4 shrink-0 text-[#C98A95] opacity-0 transition-all group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Brands & Curated Filters */}
            <div className="col-span-4 border-l border-[#E9DFD6] pl-6">
              <p className="font-editorial text-xs font-semibold tracking-[0.2em] text-[#C6A472]">
                COLLECTIONS
              </p>
              <h3 className="font-heading mt-1 text-base font-extrabold text-[#26171C]">
                خطوط وعلامات {storeName}
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {visibleBrands.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setIsMegaOpen(false);
                      onGoToExplore('all', b.name);
                    }}
                    className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-3 text-right transition-colors hover:border-[#C98A95] hover:bg-[#F6EAEB]/60"
                  >
                    <span className="font-heading block text-sm font-extrabold text-[#5B1B2E]">
                      {b.name}
                    </span>
                    {b.tagline && (
                      <span className="mt-0.5 block text-[11px] text-[#6F5B61] line-clamp-1">
                        {b.tagline}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-5 border-t border-[#E9DFD6] pt-4">
                <p className="font-label text-xs font-bold text-[#6F5B61]">
                  اختيارات سريعة
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'bestsellers', label: 'الأكثر مبيعاً' },
                      { id: 'newest', label: 'وصل حديثاً' },
                      { id: 'offers', label: 'العروض الحصرية' },
                      { id: 'gifts', label: 'بوكسات الهدايا' },
                    ] as { id: QuickFilterId; label: string }[]
                  ).map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setIsMegaOpen(false);
                        onGoToExplore(q.id, 'all');
                      }}
                      className="rounded-lg border border-[#E9DFD6] bg-white px-3 py-1.5 text-xs font-bold text-[#26171C] transition-colors hover:border-[#5B1B2E] hover:text-[#5B1B2E]"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 3: Editorial Product Spotlight */}
            <div className="col-span-4 flex flex-col justify-between">
              {featuredSpotlight && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMegaOpen(false);
                    onOpenProduct(featuredSpotlight);
                  }}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9DFD6] bg-[#FAF6F2] text-right transition-all hover:border-[#C6A472]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F5EEE6]">
                    <img
                      src={featuredSpotlight.images[0]}
                      alt={featuredSpotlight.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <span className="font-editorial text-[11px] font-semibold tracking-[0.2em] text-[#C6A472]">
                        SIGNATURE EDIT
                      </span>
                      <h4 className="font-heading mt-1 text-base font-extrabold text-[#26171C] group-hover:text-[#5B1B2E]">
                        {featuredSpotlight.name}
                      </h4>
                      <p className="mt-1 text-xs text-[#6F5B61] line-clamp-2">
                        {featuredSpotlight.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#E9DFD6] pt-3">
                      <span className="font-label text-sm font-extrabold text-[#5B1B2E] tabular-nums">
                        {formatIQD(featuredSpotlight.price)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#26171C] group-hover:text-[#5B1B2E]">
                        استعرضي المنتج
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
