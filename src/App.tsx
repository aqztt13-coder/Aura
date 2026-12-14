import React, { Suspense, useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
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
import {
  AppView,
  CartItem,
  CategoryId,
  InfoPageId,
  OfferNotification,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  PromoCoupon,
  QuickFilterId,
  SortOption,
  StoreSettings,
} from './types';
import { StoredAdminCredential } from './utils/crypto';
import { syncPageSeo } from './utils/seo';
import {
  clearLegacyCustomerProfile,
  loadAdminCredential,
  loadCart,
  loadCoupons,
  loadOffers,
  loadOrders,
  loadProducts,
  loadReviews,
  loadSettings,
  loadWishlist,
  saveAdminCredential,
  saveCart,
  saveCoupons,
  saveOffers,
  saveOrders,
  saveProducts,
  saveReviews,
  saveSettings,
  saveWishlist,
} from './utils/storage';
import { buildWhatsAppInquiryUrl, CATEGORY_LABELS } from './utils/storeLogic';

const LazyAdminGate = React.lazy(() => import('./components/AdminDashboard'));

const BLOCKED_CUSTOMER_AUTH_PATHS = /^\/(login|signin|sign-in|register|signup|sign-up|account|profile|forgot-password|reset-password)(\/.*)?$/i;

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => loadWishlist());
  const [settings, setSettings] = useState<StoreSettings>(() => loadSettings());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [coupons, setCoupons] = useState<PromoCoupon[]>(() => loadCoupons());
  const [offers, setOffers] = useState<OfferNotification[]>(() => loadOffers());
  const [reviews, setReviews] = useState<ProductReview[]>(() => loadReviews());
  const [adminCredential, setAdminCredential] = useState<StoredAdminCredential | null>(() =>
    loadAdminCredential()
  );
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

  useEffect(() => {
    syncPageSeo(activeView, settings.storeName, selectedProduct, reviews);
  }, [activeView, settings.storeName, selectedProduct, reviews]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleSaveProducts = (nextProducts: Product[]) => {
    setProducts(nextProducts);
    saveProducts(nextProducts);
  };

  const handleSaveSettings = (nextSettings: StoreSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const handleSaveCoupons = (nextCoupons: PromoCoupon[]) => {
    setCoupons(nextCoupons);
    saveCoupons(nextCoupons);
  };

  const handleSaveOffers = (nextOffers: OfferNotification[]) => {
    setOffers(nextOffers);
    saveOffers(nextOffers);
  };

  const handleSaveCredential = (credential: StoredAdminCredential) => {
    setAdminCredential(credential);
    saveAdminCredential(credential);
  };

  const handleSubmitReview = (review: ProductReview) => {
    const nextReviews = [review, ...reviews];
    setReviews(nextReviews);
    saveReviews(nextReviews);
    showToast('شكراً لمشاركتكِ تجربتكِ الحقيقية معنا');
  };

  const handleDeleteReview = (reviewId: string) => {
    const nextReviews = reviews.filter((r) => r.id !== reviewId);
    setReviews(nextReviews);
    saveReviews(nextReviews);
  };

  const handleToggleWishlist = (productId: string) => {
    const exists = wishlistIds.includes(productId);
    const next = exists
      ? wishlistIds.filter((id) => id !== productId)
      : [...wishlistIds, productId];
    setWishlistIds(next);
    saveWishlist(next);
    showToast(exists ? 'أزلناه من مفضلتكِ' : 'حفظناه لكِ في المفضلة');
  };

  const handleAddToCart = (
    product: Product,
    variantLabel: string,
    quantity: number
  ) => {
    const availableStock = product.stockQuantity ?? (product.inStock ? 99 : 0);
    if (!product.inStock || availableStock <= 0) return;

    const existingIndex = cart.findIndex(
      (c) => c.productId === product.id && c.variantLabel === variantLabel
    );
    const maxCap = Math.min(99, availableStock);
    let nextCart: CartItem[];
    if (existingIndex >= 0) {
      nextCart = cart.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: Math.min(maxCap, item.quantity + quantity) }
          : item
      );
    } else {
      nextCart = [
        ...cart,
        { productId: product.id, variantLabel, quantity: Math.min(maxCap, quantity) },
      ];
    }
    setCart(nextCart);
    saveCart(nextCart);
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
    const maxCap = Math.min(99, product?.stockQuantity ?? 99);
    const nextCart =
      quantity <= 0
        ? cart.filter(
            (c) => !(c.productId === productId && c.variantLabel === variantLabel)
          )
        : cart.map((c) =>
            c.productId === productId && c.variantLabel === variantLabel
              ? { ...c, quantity: Math.min(maxCap, quantity) }
              : c
          );
    setCart(nextCart);
    saveCart(nextCart);
  };

  const handleRemoveCartItem = (productId: string, variantLabel: string) => {
    const nextCart = cart.filter(
      (c) => !(c.productId === productId && c.variantLabel === variantLabel)
    );
    setCart(nextCart);
    saveCart(nextCart);
  };

  const handleCreateOrder = (newOrder: Order) => {
    // Store customer delivery info exclusively inside the order record (never creates a customer account)
    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    saveOrders(nextOrders);

    // Deduct stock quantities automatically for ordered items
    const orderedQtyByProduct = new Map<string, number>();
    for (const item of newOrder.items) {
      orderedQtyByProduct.set(
        item.productId,
        (orderedQtyByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }

    const updatedProducts = products.map((product) => {
      const deducted = orderedQtyByProduct.get(product.id);
      if (!deducted) return product;
      const currentQty = product.stockQuantity ?? (product.inStock ? 10 : 0);
      const nextQty = Math.max(0, currentQty - deducted);
      return {
        ...product,
        stockQuantity: nextQty,
        inStock: nextQty > 0,
      };
    });
    setProducts(updatedProducts);
    saveProducts(updatedProducts);

    setCart([]);
    saveCart([]);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const nextOrders = orders.map((o) =>
      o.id === orderId ? { ...o, status } : o
    );
    setOrders(nextOrders);
    saveOrders(nextOrders);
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

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const supportWhatsAppUrl = buildWhatsAppInquiryUrl(
    settings.whatsappNumber,
    settings.storeName
  );

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#26171C] flex flex-col">
      <HeaderNav
        storeName={settings.storeName}
        activeView={activeView}
        products={products}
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
            products={products}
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
              settings={settings}
              orders={orders}
              coupons={coupons}
              offers={offers}
              reviews={reviews}
              adminCredential={adminCredential}
              onSaveCredential={handleSaveCredential}
              onSaveProducts={handleSaveProducts}
              onSaveSettings={handleSaveSettings}
              onSaveCoupons={handleSaveCoupons}
              onSaveOffers={handleSaveOffers}
              onDeleteReview={handleDeleteReview}
              onUpdateOrderStatus={handleUpdateOrderStatus}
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
                <AuraBrandLogo storeName={settings.storeName} variant="dark" />
                <p className="max-w-xs text-xs leading-relaxed text-[#EFE5D4]/80">
                  دار عربية مختصة بالعطور النسائية الفاخرة ومستحضرات العناية بالبشرة والشعر
                  والمكياج اليومي، مع توصيل سريع وآمن لجميع محافظات العراق والدفع عند الاستلام.
                </p>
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
                  {(
                    ['perfumes', 'skincare', 'haircare', 'makeup', 'gifts'] as CategoryId[]
                  ).map((cat) => (
                    <li key={cat}>
                      <button
                        type="button"
                        onClick={() => handleSelectCategoryExplore(cat)}
                        className="transition-colors hover:text-[#C6A472]"
                      >
                        {CATEGORY_LABELS[cat]}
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
                      قصة أورا وفلسفتنا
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
              <span>© {new Date().getFullYear()} AURA — أورا للعطور والتجميل. جميع الحقوق محفوظة.</span>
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
        storeName={settings.storeName}
        whatsappNumber={settings.whatsappNumber}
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

      <InfoModal pageId={activeInfoPage} onClose={() => setActiveInfoPage(null)} />

      <ProductDetailsModal
        product={selectedProduct}
        allProducts={products}
        reviews={reviews}
        storeName={settings.storeName}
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
