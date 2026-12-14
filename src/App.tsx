import React, { Suspense, useEffect, useState } from 'react';
import { Globe, MessageCircle } from 'lucide-react';
import { AuraBrandLogo } from './components/AuraBrandLogo';
import { CartCheckoutView } from './components/CartCheckoutView';
import { ExploreView } from './components/ExploreView';
import { HeaderNav } from './components/HeaderNav';
import { HomeView } from './components/HomeView';
import { InfoModal } from './components/InfoModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotificationsModal } from './components/NotificationsModal';
import { OfflineBanner } from './components/OfflineBanner';
import { OrderTrackingView } from './components/OrderTrackingView';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SideDrawer } from './components/SideDrawer';
import { WishlistView } from './components/WishlistView';
import { DEFAULT_THEME } from './data/seedProducts';
import { localStorageStoreRepository } from './data/storeRepository';
import {
  AppView,
  BrandRecord,
  CartItem,
  CategoryId,
  CategoryRecord,
  InfoPageId,
  OfferNotification,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  PromoCoupon,
  QuickFilterId,
  ReviewStatus,
  SiteContentConfig,
  SortOption,
  StoreBackupPayload,
  StoreSettings,
} from './types';
import { StoredAdminCredential } from './utils/crypto';
import { sanitizeSafeExternalUrl } from './utils/security';
import { syncPageSeo } from './utils/seo';
import {
  clearLegacyCustomerProfile,
  loadAdminCredential,
  saveAdminCredential,
} from './utils/storage';
import {
  applyOrderStatusTransition,
  buildWhatsAppInquiryUrl,
  deductStockForOrder,
} from './utils/storeLogic';

const LazyAdminGate = React.lazy(() => import('./components/AdminDashboard'));

const BLOCKED_CUSTOMER_AUTH_PATHS =
  /^\/(login|signin|sign-in|register|signup|sign-up|account|profile|forgot-password|reset-password)(\/.*)?$/i;

const DYNAMIC_THEME_STYLE_ID = 'aura-dynamic-theme';
const SAFE_HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function buildDynamicThemeCss(theme: NonNullable<StoreSettings['theme']>): string {
  const primary = SAFE_HEX_COLOR_RE.test(theme.primaryColor)
    ? theme.primaryColor
    : DEFAULT_THEME.primaryColor;
  const secondary = SAFE_HEX_COLOR_RE.test(theme.secondaryColor)
    ? theme.secondaryColor
    : DEFAULT_THEME.secondaryColor;
  const background = SAFE_HEX_COLOR_RE.test(theme.backgroundColor)
    ? theme.backgroundColor
    : DEFAULT_THEME.backgroundColor;
  const primaryHover = SAFE_HEX_COLOR_RE.test(theme.primaryHoverColor)
    ? theme.primaryHoverColor
    : DEFAULT_THEME.primaryHoverColor;
  const accent = SAFE_HEX_COLOR_RE.test(theme.accentGoldColor)
    ? theme.accentGoldColor
    : DEFAULT_THEME.accentGoldColor;

  const isDefault =
    primary.toUpperCase() === DEFAULT_THEME.primaryColor.toUpperCase() &&
    primaryHover.toUpperCase() === DEFAULT_THEME.primaryHoverColor.toUpperCase() &&
    secondary.toUpperCase() === DEFAULT_THEME.secondaryColor.toUpperCase() &&
    background.toUpperCase() === DEFAULT_THEME.backgroundColor.toUpperCase() &&
    accent.toUpperCase() === DEFAULT_THEME.accentGoldColor.toUpperCase();

  if (isDefault) return '';

  const rules: string[] = [
    `:root { --aura-burgundy: ${primary}; --aura-burgundy-dark: ${primaryHover}; --aura-blush: ${secondary}; --aura-ivory: ${background}; --aura-gold: ${accent}; }`,
  ];

  if (primary.toUpperCase() !== DEFAULT_THEME.primaryColor.toUpperCase()) {
    rules.push(
      `.bg-\\[\\#5B1B2E\\] { background-color: ${primary} !important; }`,
      `.text-\\[\\#5B1B2E\\] { color: ${primary} !important; }`,
      `.border-\\[\\#5B1B2E\\] { border-color: ${primary} !important; }`,
      `.hover\\:bg-\\[\\#5B1B2E\\]:hover { background-color: ${primary} !important; }`,
      `.hover\\:text-\\[\\#5B1B2E\\]:hover { color: ${primary} !important; }`
    );
  }
  if (primaryHover.toUpperCase() !== DEFAULT_THEME.primaryHoverColor.toUpperCase()) {
    rules.push(
      `.hover\\:bg-\\[\\#431220\\]:hover { background-color: ${primaryHover} !important; }`
    );
  }
  if (secondary.toUpperCase() !== DEFAULT_THEME.secondaryColor.toUpperCase()) {
    rules.push(
      `.bg-\\[\\#F6EAEB\\] { background-color: ${secondary} !important; }`
    );
  }
  if (background.toUpperCase() !== DEFAULT_THEME.backgroundColor.toUpperCase()) {
    rules.push(
      `html, body, .bg-\\[\\#FAF6F2\\] { background-color: ${background} !important; }`
    );
  }
  if (accent.toUpperCase() !== DEFAULT_THEME.accentGoldColor.toUpperCase()) {
    rules.push(
      `.text-\\[\\#C6A472\\] { color: ${accent} !important; }`,
      `.bg-\\[\\#C6A472\\] { background-color: ${accent} !important; }`,
      `.border-\\[\\#C6A472\\] { border-color: ${accent} !important; }`
    );
  }

  return rules.join('\n');
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    localStorageStoreRepository.getProducts()
  );
  const [categories, setCategories] = useState<CategoryRecord[]>(() =>
    localStorageStoreRepository.getCategories()
  );
  const [brands, setBrands] = useState<BrandRecord[]>(() =>
    localStorageStoreRepository.getBrands()
  );
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(() =>
    localStorageStoreRepository.getSiteContent()
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    localStorageStoreRepository.getCart()
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    localStorageStoreRepository.getWishlist()
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    localStorageStoreRepository.getSettings()
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    localStorageStoreRepository.getOrders()
  );
  const [coupons, setCoupons] = useState<PromoCoupon[]>(() =>
    localStorageStoreRepository.getCoupons()
  );
  const [offers, setOffers] = useState<OfferNotification[]>(() =>
    localStorageStoreRepository.getOffers()
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    localStorageStoreRepository.getReviews()
  );
  const [adminCredential, setAdminCredential] =
    useState<StoredAdminCredential | null>(() => loadAdminCredential());
  const [guestOrderLookup, setGuestOrderLookup] = useState<{
    orderId: string;
    phone: string;
  } | null>(null);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [homeCategory, setHomeCategory] = useState<CategoryId>('all');

  // Explore view filter state
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreCategory, setExploreCategory] = useState<CategoryId>('all');
  const [exploreBrand, setExploreBrand] = useState('all');
  const [exploreQuickFilter, setExploreQuickFilter] = useState<QuickFilterId>('all');
  const [exploreSort, setExploreSort] = useState<SortOption>('featured');

  // Overlays & modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [activeInfoPage, setActiveInfoPage] = useState<InfoPageId | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Enforce Admin-Only Authentication: remove legacy customer profile key (preserving all orders)
  // and immediately redirect any customer auth/profile paths back to the guest storefront.
  useEffect(() => {
    clearLegacyCustomerProfile();
    const { pathname, hash } = window.location;
    const cleanHashPath = hash.replace(/^#/, '');
    if (
      BLOCKED_CUSTOMER_AUTH_PATHS.test(pathname) ||
      BLOCKED_CUSTOMER_AUTH_PATHS.test(cleanHashPath)
    ) {
      window.history.replaceState(null, '', '/');
      setActiveView('home');
    }
  }, []);

  // Sync dynamic SEO & custom favicon
  useEffect(() => {
    syncPageSeo(activeView, settings, selectedProduct, reviews);
  }, [activeView, settings, selectedProduct, reviews]);

  // Sync dynamic custom brand colors (only injects override style when customized away from AURA default)
  useEffect(() => {
    const theme = settings.theme ?? DEFAULT_THEME;
    const css = buildDynamicThemeCss(theme);
    const existing = document.getElementById(DYNAMIC_THEME_STYLE_ID);
    if (!css) {
      if (existing) existing.remove();
      return;
    }
    const styleEl =
      existing instanceof HTMLStyleElement
        ? existing
        : document.createElement('style');
    styleEl.id = DYNAMIC_THEME_STYLE_ID;
    styleEl.textContent = css;
    if (!existing) {
      document.head.appendChild(styleEl);
    }
  }, [settings.theme]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleSaveProducts = (nextProducts: Product[]) => {
    setProducts(nextProducts);
    localStorageStoreRepository.saveProducts(nextProducts);
  };

  const handleSaveCategories = (
    nextCategories: CategoryRecord[],
    updatedProducts?: Product[]
  ) => {
    setCategories(nextCategories);
    localStorageStoreRepository.saveCategories(nextCategories);
    if (updatedProducts) {
      setProducts(updatedProducts);
      localStorageStoreRepository.saveProducts(updatedProducts);
    }
  };

  const handleSaveBrands = (
    nextBrands: BrandRecord[],
    updatedProducts?: Product[]
  ) => {
    setBrands(nextBrands);
    localStorageStoreRepository.saveBrands(nextBrands);
    if (updatedProducts) {
      setProducts(updatedProducts);
      localStorageStoreRepository.saveProducts(updatedProducts);
    }
  };

  const handleSaveSiteContent = (nextContent: SiteContentConfig) => {
    setSiteContent(nextContent);
    localStorageStoreRepository.saveSiteContent(nextContent);
  };

  const handleSaveSettings = (nextSettings: StoreSettings) => {
    setSettings(nextSettings);
    localStorageStoreRepository.saveSettings(nextSettings);
  };

  const handleSaveCoupons = (nextCoupons: PromoCoupon[]) => {
    setCoupons(nextCoupons);
    localStorageStoreRepository.saveCoupons(nextCoupons);
  };

  const handleSaveOffers = (nextOffers: OfferNotification[]) => {
    setOffers(nextOffers);
    localStorageStoreRepository.saveOffers(nextOffers);
  };

  const handleSaveCredential = (credential: StoredAdminCredential) => {
    setAdminCredential(credential);
    saveAdminCredential(credential);
  };

  const handleSubmitReview = (review: ProductReview) => {
    const nextReviews = [review, ...reviews];
    setReviews(nextReviews);
    localStorageStoreRepository.saveReviews(nextReviews);
    showToast(
      review.isVerifiedPurchase
        ? 'شكراً لكِ! تم نشر تقييمكِ بشارة شراء موثّق'
        : 'شكراً لمشاركتكِ تجربتكِ الحقيقية معنا'
    );
  };

  const handleUpdateReviewStatus = (reviewId: string, status: ReviewStatus) => {
    const nextReviews = reviews.map((r) =>
      r.id === reviewId ? { ...r, status } : r
    );
    setReviews(nextReviews);
    localStorageStoreRepository.saveReviews(nextReviews);
  };

  const handleDeleteReview = (reviewId: string) => {
    const nextReviews = reviews.filter((r) => r.id !== reviewId);
    setReviews(nextReviews);
    localStorageStoreRepository.saveReviews(nextReviews);
  };

  const handleRestoreBackup = (payload: StoreBackupPayload) => {
    const snapshot = payload.data;
    localStorageStoreRepository.saveSnapshot(snapshot);
    setProducts(snapshot.products);
    setCategories(snapshot.categories);
    setBrands(snapshot.brands);
    setOrders(snapshot.orders);
    setSettings(snapshot.settings);
    setSiteContent(snapshot.siteContent);
    setCoupons(snapshot.coupons);
    setOffers(snapshot.offers);
    setReviews(snapshot.reviews);
    setSelectedProduct(null);
    setHomeCategory('all');
    setExploreCategory('all');
    showToast('تمت استعادة النسخة الاحتياطية بنجاح');
  };

  const handleToggleWishlist = (productId: string) => {
    const exists = wishlistIds.includes(productId);
    const next = exists
      ? wishlistIds.filter((id) => id !== productId)
      : [...wishlistIds, productId];
    setWishlistIds(next);
    localStorageStoreRepository.saveWishlist(next);
    showToast(exists ? 'أزلناه من مفضلتكِ' : 'حفظناه لكِ في المفضلة');
  };

  const handleAddToCart = (
    product: Product,
    variantLabel: string,
    quantity: number
  ) => {
    const availableStock = product.stockQuantity ?? (product.inStock ? 99 : 0);
    if (!product.inStock || availableStock <= 0) {
      showToast('عذراً، هذا المنتج غير متوفر في المخزون حالياً');
      return;
    }

    const totalCurrentlyInCartForProduct = cart
      .filter((c) => c.productId === product.id)
      .reduce((sum, c) => sum + c.quantity, 0);
    const remainingAllowed = Math.max(
      0,
      Math.min(99, availableStock) - totalCurrentlyInCartForProduct
    );

    if (remainingAllowed <= 0) {
      showToast(`وصلتِ للحد الأقصى المتوفر من ${product.name} (${availableStock})`);
      return;
    }

    const addQty = Math.min(quantity, remainingAllowed);
    const existingIndex = cart.findIndex(
      (c) => c.productId === product.id && c.variantLabel === variantLabel
    );
    let nextCart: CartItem[];
    if (existingIndex >= 0) {
      nextCart = cart.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: item.quantity + addQty }
          : item
      );
    } else {
      nextCart = [
        ...cart,
        { productId: product.id, variantLabel, quantity: addQty },
      ];
    }
    setCart(nextCart);
    localStorageStoreRepository.saveCart(nextCart);
    showToast(`أضفنا ${product.name} إلى حقيبة التسوق`);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant = product.variants[0]?.label ?? 'القياس القياسي';
    handleAddToCart(product, defaultVariant, 1);
  };

  const handleUpdateCartQuantity = (
    productId: string,
    variantLabel: string,
    quantity: number
  ) => {
    const product = products.find((p) => p.id === productId);
    const otherVariantsQty = cart
      .filter(
        (c) => c.productId === productId && c.variantLabel !== variantLabel
      )
      .reduce((sum, c) => sum + c.quantity, 0);
    const maxCapForThisVariant = Math.max(
      0,
      Math.min(99, product?.stockQuantity ?? 99) - otherVariantsQty
    );

    const nextCart =
      quantity <= 0
        ? cart.filter(
            (c) => !(c.productId === productId && c.variantLabel === variantLabel)
          )
        : cart.map((c) =>
            c.productId === productId && c.variantLabel === variantLabel
              ? { ...c, quantity: Math.min(maxCapForThisVariant, quantity) }
              : c
          );
    setCart(nextCart);
    localStorageStoreRepository.saveCart(nextCart);
  };

  const handleRemoveCartItem = (productId: string, variantLabel: string) => {
    const nextCart = cart.filter(
      (c) => !(c.productId === productId && c.variantLabel === variantLabel)
    );
    setCart(nextCart);
    localStorageStoreRepository.saveCart(nextCart);
  };

  const handleCreateOrder = (newOrder: Order) => {
    const { updatedProducts, orderWithFlags } = deductStockForOrder(products, newOrder);
    const nextOrders = [orderWithFlags, ...orders];
    setOrders(nextOrders);
    localStorageStoreRepository.saveOrders(nextOrders);

    setProducts(updatedProducts);
    localStorageStoreRepository.saveProducts(updatedProducts);

    setCart([]);
    localStorageStoreRepository.saveCart([]);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const result = applyOrderStatusTransition(orders, products, orderId, status);
    setOrders(result.updatedOrders);
    localStorageStoreRepository.saveOrders(result.updatedOrders);

    if (result.stockAction !== 'none') {
      setProducts(result.updatedProducts);
      localStorageStoreRepository.saveProducts(result.updatedProducts);
    }
  };

  const handleGoToExplore = (
    quickFilter: QuickFilterId = 'all',
    brand: string = 'all'
  ) => {
    setExploreQuickFilter(quickFilter);
    setExploreCategory('all');
    setExploreBrand(brand);
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategoryExplore = (category: CategoryId) => {
    setExploreCategory(category);
    setExploreBrand('all');
    setExploreQuickFilter('all');
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const shortStoreName = settings.storeName.split('—')[0]?.trim() || settings.storeName;
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const supportWhatsAppUrl = buildWhatsAppInquiryUrl(
    settings.whatsappNumber,
    shortStoreName
  );
  const visibleFooterCategories = [...categories]
    .filter((c) => c.isVisible && !c.parentId)
    .sort((a, b) => a.order - b.order)
    .slice(0, 6);

  const socialItems = [
    { label: 'إنستغرام', url: sanitizeSafeExternalUrl(settings.socialLinks?.instagram ?? '') },
    { label: 'تيك توك', url: sanitizeSafeExternalUrl(settings.socialLinks?.tiktok ?? '') },
    { label: 'فيسبوك', url: sanitizeSafeExternalUrl(settings.socialLinks?.facebook ?? '') },
    { label: 'سناب شات', url: sanitizeSafeExternalUrl(settings.socialLinks?.snapchat ?? '') },
  ].filter((item) => Boolean(item.url));

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#26171C] flex flex-col">
      <HeaderNav
        storeName={shortStoreName}
        logoSrc={settings.logo}
        activeView={activeView}
        products={products}
        categories={categories}
        brands={brands}
        onNavigate={handleNavigate}
        onOpenMenu={() => setIsDrawerOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onSelectCategoryExplore={handleSelectCategoryExplore}
        onGoToExplore={handleGoToExplore}
        onOpenProduct={setSelectedProduct}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        notificationCount={offers.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pt-10 md:pb-16 lg:px-8">
        {activeView === 'home' && (
          <HomeView
            storeName={shortStoreName}
            products={products}
            categories={categories}
            brands={brands}
            siteContent={siteContent}
            reviews={reviews}
            offers={offers}
            selectedCategory={homeCategory}
            onSelectCategory={setHomeCategory}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
            onGoToExplore={handleGoToExplore}
            onOpenOffers={() => setIsNotificationsOpen(true)}
          />
        )}

        {activeView === 'explore' && (
          <ExploreView
            products={products}
            categories={categories}
            brands={brands}
            reviews={reviews}
            searchQuery={exploreQuery}
            onSearchChange={setExploreQuery}
            selectedCategory={exploreCategory}
            onSelectCategory={setExploreCategory}
            selectedBrand={exploreBrand}
            onSelectBrand={setExploreBrand}
            quickFilter={exploreQuickFilter}
            onSelectQuickFilter={setExploreQuickFilter}
            sortBy={exploreSort}
            onSortChange={setExploreSort}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {activeView === 'wishlist' && (
          <WishlistView
            products={products}
            categories={categories}
            reviews={reviews}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
            onExplore={() => handleGoToExplore('all')}
          />
        )}

        {activeView === 'cart' && (
          <CartCheckoutView
            cart={cart}
            products={products}
            existingOrders={orders}
            coupons={coupons}
            settings={settings}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onCreateOrder={handleCreateOrder}
            onExplore={() => handleGoToExplore('all')}
            onTrackOrder={(orderId, phone) => {
              setGuestOrderLookup({ orderId, phone });
              handleNavigate('track-order');
            }}
          />
        )}

        {activeView === 'track-order' && (
          <OrderTrackingView
            orders={orders}
            settings={settings}
            initialLookup={guestOrderLookup}
            onExplore={() => handleGoToExplore('all')}
          />
        )}

        {activeView === 'admin' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-md py-16 text-center text-sm font-bold text-[#6F5B61]">
                جارٍ التحميل...
              </div>
            }
          >
            <LazyAdminGate
              products={products}
              categories={categories}
              brands={brands}
              siteContent={siteContent}
              settings={settings}
              orders={orders}
              coupons={coupons}
              offers={offers}
              reviews={reviews}
              adminCredential={adminCredential}
              onSaveCredential={handleSaveCredential}
              onSaveProducts={handleSaveProducts}
              onSaveCategories={handleSaveCategories}
              onSaveBrands={handleSaveBrands}
              onSaveSiteContent={handleSaveSiteContent}
              onSaveSettings={handleSaveSettings}
              onSaveCoupons={handleSaveCoupons}
              onSaveOffers={handleSaveOffers}
              onUpdateReviewStatus={handleUpdateReviewStatus}
              onDeleteReview={handleDeleteReview}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onRestoreBackup={handleRestoreBackup}
              onBackToStore={() => handleNavigate('home')}
            />
          </Suspense>
        )}
      </main>

      {/* Luxury Editorial Deep Burgundy Footer (No Public Admin Link) */}
      {activeView !== 'admin' && (
        <footer className="border-t border-[#C6A472]/25 bg-[#2A1219] text-[#FAF6F2]">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
              {/* Brand Column */}
              <div className="space-y-4 md:col-span-4">
                <AuraBrandLogo
                  storeName={settings.storeName}
                  logoSrc={settings.logo}
                  variant="dark"
                />
                <p className="max-w-xs text-xs leading-relaxed text-[#EFE5D4]/80">
                  {settings.tagline ||
                    'دار عربية مختصة بالعطور النسائية الفاخرة ومستحضرات العناية بالبشرة والشعر والمكياج اليومي، مع توصيل سريع وآمن لجميع محافظات العراق والدفع عند الاستلام.'}
                </p>
                {settings.contact &&
                  (settings.contact.city || settings.contact.workingHours) && (
                    <p className="text-[11px] text-[#EFE5D4]/65">
                      {[settings.contact.city, settings.contact.workingHours]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={supportWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label inline-flex items-center gap-2 rounded-xl border border-[#C6A472]/40 bg-[#5B1B2E] px-4 py-2 text-xs font-bold text-[#FAF6F2] transition-colors hover:bg-[#431220]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#EFE5D4]" />
                    <span>تواصلي معنا عبر واتساب</span>
                  </a>
                  <PWAInstallButton compact darkSurface />
                </div>
                {socialItems.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {socialItems.map((item) => (
                      <a
                        key={item.label}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label inline-flex items-center gap-1 rounded-lg border border-[#FAF6F2]/15 px-2.5 py-1 text-[11px] font-bold text-[#EFE5D4]/85 transition-colors hover:border-[#C6A472] hover:text-[#C6A472]"
                      >
                        <Globe className="h-3 w-3" />
                        <span>{item.label}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Categories Column */}
              <div className="md:col-span-3">
                <p className="font-editorial text-xs font-semibold tracking-[0.2em] text-[#C6A472]">
                  COLLECTIONS
                </p>
                <h3 className="font-heading mt-1 text-sm font-extrabold text-[#FAF6F2]">
                  الأقسام
                </h3>
                <ul className="mt-3.5 space-y-2 text-xs text-[#EFE5D4]/80">
                  {visibleFooterCategories.map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectCategoryExplore(cat.id)}
                        className="transition-colors hover:text-[#C6A472]"
                      >
                        {cat.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Customer Care & Informational Pages */}
              <div className="md:col-span-3">
                <p className="font-editorial text-xs font-semibold tracking-[0.2em] text-[#C6A472]">
                  CLIENT CARE
                </p>
                <h3 className="font-heading mt-1 text-sm font-extrabold text-[#FAF6F2]">
                  خدمة العميلات
                </h3>
                <ul className="mt-3.5 space-y-2 text-xs text-[#EFE5D4]/80">
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveInfoPage('about')}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      قصة {shortStoreName} وفلسفتنا
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveInfoPage('shipping')}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      التوصيل لجميع محافظات العراق
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveInfoPage('returns')}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      سياسة الاستبدال والاسترجاع
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveInfoPage('faq')}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      الأسئلة الشائعة
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveInfoPage('privacy')}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      الخصوصية والأمان
                    </button>
                  </li>
                </ul>
              </div>

              {/* Quick Links */}
              <div className="md:col-span-2">
                <p className="font-editorial text-xs font-semibold tracking-[0.2em] text-[#C6A472]">
                  QUICK LINKS
                </p>
                <h3 className="font-heading mt-1 text-sm font-extrabold text-[#FAF6F2]">
                  روابط سريعة
                </h3>
                <ul className="mt-3.5 space-y-2 text-xs text-[#EFE5D4]/80">
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('track-order')}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      تتبع الطلب
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('wishlist')}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      المفضلة المحفوظة
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('cart')}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      حقيبة التسوق
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setIsNotificationsOpen(true)}
                      className="transition-colors hover:text-[#C6A472]"
                    >
                      العروض الحصرية
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#FAF6F2]/10 pt-6 pb-16 text-[11px] text-[#EFE5D4]/65 md:pb-0">
              <span>
                © {new Date().getFullYear()} {settings.storeName} — جميع الحقوق محفوظة.
              </span>
              <span>الدينار العراقي (د.ع) · الدفع عند الاستلام</span>
            </div>
          </div>
        </footer>
      )}

      {activeView !== 'admin' && (
        <MobileBottomNav
          activeView={activeView}
          onNavigate={handleNavigate}
          cartCount={totalCartCount}
          wishlistCount={wishlistIds.length}
        />
      )}

      <SideDrawer
        isOpen={isDrawerOpen}
        storeName={shortStoreName}
        logoSrc={settings.logo}
        whatsappNumber={settings.whatsappNumber}
        categories={categories}
        onClose={() => setIsDrawerOpen(false)}
        onNavigate={handleNavigate}
        onSelectCategory={setHomeCategory}
        onOpenInfoPage={setActiveInfoPage}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        notifications={offers}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <InfoModal
        pageId={activeInfoPage}
        infoPages={siteContent.infoPages}
        contact={settings.contact}
        onClose={() => setActiveInfoPage(null)}
      />

      <ProductDetailsModal
        product={selectedProduct}
        allProducts={products}
        categories={categories}
        orders={orders}
        cart={cart}
        reviews={reviews}
        storeName={shortStoreName}
        whatsappNumber={settings.whatsappNumber}
        isWishlisted={
          selectedProduct ? wishlistIds.includes(selectedProduct.id) : false
        }
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={setSelectedProduct}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onSubmitReview={handleSubmitReview}
      />

      {toastMessage && (
        <div
          role="status"
          className="font-label fixed bottom-20 right-4 left-4 z-50 mx-auto max-w-xs rounded-xl border border-[#C6A472]/35 bg-[#2A1219] px-4 py-3 text-center text-xs font-bold text-[#FAF6F2] shadow-xl md:bottom-6 md:left-auto md:right-6"
        >
          {toastMessage}
        </div>
      )}

      <OfflineBanner />
    </div>
  );
}
