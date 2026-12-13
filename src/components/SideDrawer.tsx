import React, { useState } from 'react';
import {
  Compass,
  Heart,
  Home,
  Lock,
  MessageCircle,
  ShoppingBag,
  X,
} from 'lucide-react';
import { AppView, CategoryId } from '../types';
import { buildWhatsAppInquiryUrl, CATEGORY_LABELS } from '../utils/storeLogic';
import { PWAInstallButton } from './PWAInstallButton';

interface SideDrawerProps {
  isOpen: boolean;
  storeName: string;
  whatsappNumber: string;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: CategoryId) => void;
}

const QUICK_CATEGORIES: CategoryId[] = [
  'perfumes',
  'skincare',
  'haircare',
  'makeup',
  'gifts',
];

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  storeName,
  whatsappNumber,
  onClose,
  onNavigate,
  onSelectCategory,
}) => {
  const [logoError, setLogoError] = useState(false);

  if (!isOpen) return null;

  const shortBrand = storeName.split('—')[0]?.trim() || 'أورا';
  const subtitle =
    storeName.split('—')[1]?.trim() || 'عطور ومستحضرات تجميل وعناية يومية';
  const whatsappSupportUrl = buildWhatsAppInquiryUrl(whatsappNumber, storeName);

  const navigateAndClose = (view: AppView) => {
    onNavigate(view);
    onClose();
  };

  const categoryAndClose = (cat: CategoryId) => {
    onSelectCategory(cat);
    onNavigate('home');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="القائمة الجانبية"
    >
      <div
        className="fixed inset-0 bg-[#2D2338]/45 backdrop-blur-xs"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#FAF8F5] p-5 shadow-2xl">
        <div className="space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-4">
            <div className="flex items-center gap-3">
              {!logoError ? (
                <img
                  src="/logo.png"
                  alt={shortBrand}
                  onError={() => setLogoError(true)}
                  className="h-11 w-11 rounded-2xl border border-[#EAE4DC] bg-white object-cover shadow-xs"
                />
              ) : (
                <div className="font-heading flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAE4DC] bg-[#F4EFF8] text-lg font-extrabold text-[#8B6BB1]">
                  أ
                </div>
              )}
              <div>
                <p className="font-heading text-base font-extrabold text-[#2D2338]">
                  {shortBrand}
                </p>
                <p className="text-[11px] text-[#6C5F7A]">{subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق القائمة"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#6C5F7A] transition-colors hover:bg-[#F4EFF8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1" aria-label="روابط المتجر">
            <button
              type="button"
              onClick={() => navigateAndClose('home')}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#2D2338] transition-colors hover:bg-[#F4EFF8]"
            >
              <Home className="h-4 w-4 text-[#8B6BB1]" />
              <span>الرئيسية</span>
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('explore')}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#2D2338] transition-colors hover:bg-[#F4EFF8]"
            >
              <Compass className="h-4 w-4 text-[#8B6BB1]" />
              <span>استكشفي التشكيلة</span>
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('wishlist')}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#2D2338] transition-colors hover:bg-[#F4EFF8]"
            >
              <Heart className="h-4 w-4 text-[#8B6BB1]" />
              <span>مفضلتكِ</span>
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose('cart')}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#2D2338] transition-colors hover:bg-[#F4EFF8]"
            >
              <ShoppingBag className="h-4 w-4 text-[#8B6BB1]" />
              <span>سلة مشترياتكِ</span>
            </button>
            <a
              href={whatsappSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-[#2D2338] transition-colors hover:bg-[#F4EFF8]"
            >
              <MessageCircle className="h-4 w-4 text-[#8B6BB1]" />
              <span>استفسار أو متابعة طلب (واتساب)</span>
            </a>
          </nav>

          <div className="border-t border-[#EAE4DC] pt-4">
            <p className="font-label px-3.5 text-xs font-bold text-[#6C5F7A]">
              أقسام أورا
            </p>
            <div className="mt-2 space-y-1">
              {QUICK_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => categoryAndClose(cat)}
                  className="block w-full rounded-2xl px-3.5 py-2.5 text-right text-sm font-semibold text-[#2D2338] transition-colors hover:bg-[#F4EFF8] hover:text-[#8B6BB1]"
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-[#EAE4DC] pt-4">
          <PWAInstallButton />

          <button
            type="button"
            onClick={() => navigateAndClose('admin')}
            aria-label="بوابة المالك"
            className="flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-[11px] font-medium text-[#6C5F7A]/70 transition-colors hover:bg-[#F4EFF8]/70 hover:text-[#2D2338]"
          >
            <span>بوابة المالك</span>
            <Lock className="h-3 w-3 opacity-70" />
          </button>
        </div>
      </aside>
    </div>
  );
};
