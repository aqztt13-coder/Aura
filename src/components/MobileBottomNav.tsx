import React from 'react';
import { Compass, Heart, Home, Package, ShoppingBag } from 'lucide-react';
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
    { id: 'explore', label: 'التسوق', icon: Compass },
    { id: 'wishlist', label: 'المفضلة', icon: Heart, badge: wishlistCount },
    { id: 'track-order', label: 'تتبع طلبي', icon: Package },
    { id: 'cart', label: 'الحقيبة', icon: ShoppingBag, badge: cartCount },
  ];

  return (
    <nav
      aria-label="شريط التنقل السفلي"
      className="fixed bottom-3 inset-x-3 z-40 mx-auto max-w-md md:hidden"
    >
      <div className="grid h-14 grid-cols-5 items-center rounded-2xl border border-[#C6A472]/25 bg-[#2A1219]/95 px-1.5 text-[#FAF6F2] shadow-xl shadow-[#2A1219]/30 backdrop-blur-md">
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
              className={`relative mx-0.5 flex h-11 flex-col items-center justify-center rounded-xl transition-all active:scale-95 ${
                isActive
                  ? 'bg-[#5B1B2E] text-[#FAF6F2] ring-1 ring-[#C6A472]/40'
                  : 'text-[#FAF6F2]/70 hover:text-[#FAF6F2]'
              }`}
            >
              <div className="relative">
                <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-[#EFE5D4]' : ''}`} />
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="font-label absolute -top-1.5 -left-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C6A472] px-1 text-[10px] font-extrabold text-[#2A1219] tabular-nums">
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
