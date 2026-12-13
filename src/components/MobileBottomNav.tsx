import React from 'react';
import { Compass, Heart, Home, ShoppingBag } from 'lucide-react';
import { AppView } from '../types';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  cartCount: number;
  wishlistCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onNavigate,
  cartCount,
  wishlistCount,
}) => {
  const tabs: {
    id: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'الرئيسية', icon: Home },
    { id: 'explore', label: 'استكشاف', icon: Compass },
    { id: 'wishlist', label: 'المفضلة', icon: Heart, badge: wishlistCount },
    { id: 'cart', label: 'السلة', icon: ShoppingBag, badge: cartCount },
  ];

  return (
    <nav
      aria-label="شريط التنقل السفلي"
      className="fixed bottom-3 inset-x-4 z-40 mx-auto max-w-md md:hidden"
    >
      <div className="grid h-14 grid-cols-4 items-center rounded-full bg-[#2D2338] px-2 text-white shadow-xl shadow-[#2D2338]/25">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative mx-0.5 flex h-11 flex-col items-center justify-center rounded-full transition-all active:scale-95 ${
                isActive
                  ? 'bg-[#8B6BB1] text-white'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon className="h-[18px] w-[18px]" />
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="font-label absolute -top-1.5 -left-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F4EFF8] px-1 text-[10px] font-extrabold text-[#2D2338] tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="font-label mt-0.5 text-[10px] font-bold leading-none whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
