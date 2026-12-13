import React, { Suspense, useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { CartCheckoutView } from './components/CartCheckoutView';
import { ExploreView } from './components/ExploreView';
import { HeaderNav } from './components/HeaderNav';
import { HomeView } from './components/HomeView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotificationsModal } from './components/NotificationsModal';
import { OfflineBanner } from './components/OfflineBanner';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SideDrawer } from './components/SideDrawer';
import { WishlistView } from './components/WishlistView';
import {
  AppView,
  CartItem,
  CategoryId,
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
import { buildWhatsAppInquiryUrl } from './utils/storeLogic';

const LazyAdminGate = React.lazy(() => import('./components/AdminDashboard'));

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
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
    showToast('شكراً لمشاركتكِ تجربتكِ الحقيقية معنا!');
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
    showToast(`أضفنا ${product.name} إلى سلتكِ`);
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
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2338] flex flex-col">
      <HeaderNav
        storeName={settings.storeName}
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenMenu={() => setIsDrawerOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        notificationCount={offers.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pt-10 md:pb-14 lg:px-8">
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
          />
        )}

        {activeView === 'admin' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-md py-16 text-center text-sm font-bold text-[#6C5F7A]">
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

      {/* Clean Public Footer (no public Admin link) */}
      <footer className="hidden border-t border-[#EAE4DC] bg-[#F4EFF8]/45 py-9 md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 lg:px-8">
          <div>
            <p className="font-heading text-base font-extrabold text-[#2D2338]">
              {settings.storeName}
            </p>
            <p className="mt-1 text-xs text-[#6C5F7A]">
              توصيل مريح لجميع محافظات العراق · الدفع عند الاستلام بكل راحة بال
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={supportWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
            >
              <MessageCircle className="h-4 w-4" />
              <span>تواصلي معنا عبر واتساب</span>
            </a>
            <PWAInstallButton compact />
          </div>
        </div>
      </footer>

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
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        notifications={offers}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <ProductDetailsModal
        product={selectedProduct}
        reviews={reviews}
        storeName={settings.storeName}
        whatsappNumber={settings.whatsappNumber}
        isWishlisted={
          selectedProduct ? wishlistIds.includes(selectedProduct.id) : false
        }
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onSubmitReview={handleSubmitReview}
      />

      {toastMessage && (
        <div
          role="status"
          className="font-label fixed bottom-20 right-4 left-4 z-50 mx-auto max-w-xs rounded-2xl bg-[#2D2338] px-4 py-3 text-center text-xs font-bold text-white shadow-xl md:bottom-6 md:left-auto md:right-6"
        >
          {toastMessage}
        </div>
      )}

      <OfflineBanner />
    </div>
  );
}
