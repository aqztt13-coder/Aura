import React, { Suspense, useEffect, useState } from 'react';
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
import { STORE_NOTIFICATIONS } from './data/seedProducts';
import {
  AppView,
  CartItem,
  CategoryId,
  Order,
  OrderStatus,
  Product,
  QuickFilterId,
  SortOption,
  StoreSettings,
} from './types';
import { StoredAdminCredential } from './utils/crypto';
import {
  loadAdminCredential,
  loadCart,
  loadOrders,
  loadProducts,
  loadSettings,
  loadWishlist,
  saveAdminCredential,
  saveCart,
  saveOrders,
  saveProducts,
  saveSettings,
  saveWishlist,
} from './utils/storage';

const LazyAdminGate = React.lazy(() => import('./components/AdminDashboard'));

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => loadWishlist());
  const [settings, setSettings] = useState<StoreSettings>(() => loadSettings());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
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
    document.title = settings.storeName;
  }, [settings.storeName]);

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

  const handleSaveCredential = (credential: StoredAdminCredential) => {
    setAdminCredential(credential);
    saveAdminCredential(credential);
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
    if (!product.inStock) return;
    const existingIndex = cart.findIndex(
      (c) => c.productId === product.id && c.variantLabel === variantLabel
    );
    let nextCart: CartItem[];
    if (existingIndex >= 0) {
      nextCart = cart.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
          : item
      );
    } else {
      nextCart = [
        ...cart,
        { productId: product.id, variantLabel, quantity: Math.min(99, quantity) },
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
    const nextCart =
      quantity <= 0
        ? cart.filter(
            (c) => !(c.productId === productId && c.variantLabel === variantLabel)
          )
        : cart.map((c) =>
            c.productId === productId && c.variantLabel === variantLabel
              ? { ...c, quantity: Math.min(99, quantity) }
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

  const handleGoToExplore = (quickFilter: QuickFilterId = 'all') => {
    setExploreQuickFilter(quickFilter);
    setExploreCategory('all');
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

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
        notificationCount={STORE_NOTIFICATIONS.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pt-10 md:pb-14 lg:px-8">
        {activeView === 'home' && (
          <HomeView
            products={products}
            selectedCategory={homeCategory}
            onSelectCategory={setHomeCategory}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
            onGoToExplore={handleGoToExplore}
          />
        )}

        {activeView === 'explore' && (
          <ExploreView
            products={products}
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
              adminCredential={adminCredential}
              onSaveCredential={handleSaveCredential}
              onSaveProducts={handleSaveProducts}
              onSaveSettings={handleSaveSettings}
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
          <div className="flex items-center gap-4">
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
        onClose={() => setIsDrawerOpen(false)}
        onNavigate={handleNavigate}
        onSelectCategory={setHomeCategory}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        notifications={STORE_NOTIFICATIONS}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <ProductDetailsModal
        product={selectedProduct}
        isWishlisted={
          selectedProduct ? wishlistIds.includes(selectedProduct.id) : false
        }
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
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
