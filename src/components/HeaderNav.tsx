import React, { useState } from 'react';
import { Bell, Menu, ShoppingBag } from 'lucide-react';
import { AppView } from '../types';

interface HeaderNavProps {
  storeName: string;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
  cartCount: number;
  wishlistCount: number;
  notificationCount: number;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  storeName,
  activeView,
  onNavigate,
  onOpenMenu,
  onOpenNotifications,
  cartCount,
  wishlistCount,
  notificationCount,
}) => {
  const [logoError, setLogoError] = useState(false);
  const shortBrand = storeName.split('—')[0]?.trim() || 'أورا';

  const navItems: { id: AppView; label: string; count?: number }[] = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'explore', label: 'استكشاف' },
    { id: 'wishlist', label: 'المفضلة', count: wishlistCount },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[#EAE4DC] bg-[#FAF8F5]/95 backdrop-blur-md md:h-16">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Menu trigger + Brand Logo & Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="فتح القائمة الجانبية"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#2D2338] transition-colors hover:bg-[#F4EFF8] active:scale-95"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#8B6BB1] rounded-xl"
          >
            {!logoError ? (
              <img
                src="/logo.png"
                alt={shortBrand}
                onError={() => setLogoError(true)}
                className="h-9 w-9 rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] object-cover shadow-xs"
              />
            ) : (
              <span
                aria-hidden="true"
                className="font-heading flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAE4DC] bg-[#F4EFF8] text-base font-extrabold text-[#8B6BB1]"
              >
                أ
              </span>
            )}
            <span className="font-heading text-xl font-extrabold tracking-tight text-[#2D2338] md:text-2xl">
              {shortBrand}
            </span>
          </button>
        </div>

        {/* Zone 2: Desktop Navigation Links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="التنقل الرئيسي">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#8B6BB1]'
                    : 'text-[#6C5F7A] hover:text-[#2D2338]'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="font-label mr-1.5 text-xs font-bold text-[#8B6BB1] tabular-nums">
                    ({item.count})
                  </span>
                )}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#8B6BB1]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Offers Notification Trigger + Primary Cart Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="الإشعارات والعروض"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-[#2D2338] transition-colors hover:bg-[#F4EFF8] active:scale-95"
          >
            <Bell className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="font-label absolute top-2 right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#8B6BB1] px-1 text-[10px] font-bold text-white tabular-nums">
                {notificationCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('cart')}
            className="font-label hidden items-center gap-2 rounded-xl bg-[#8B6BB1] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#74559A] active:scale-[0.98] whitespace-nowrap shrink-0 md:inline-flex"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>السلة</span>
            {cartCount > 0 && (
              <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[11px] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
