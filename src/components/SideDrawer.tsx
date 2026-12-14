import React from 'react';
import {
  Compass,
  Heart,
  Home,
  Info,
  Lock,
  MessageCircle,
  Package,
  ShoppingBag,
  X,
} from 'lucide-react';
import { AppView, CategoryId, CategoryRecord, InfoPageId } from '../types';
import { buildWhatsAppInquiryUrl } from '../utils/storeLogic';
import { AuraBrandLogo } from './AuraBrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface SideDrawerProps {
  isOpen: boolean;
  storeName: string;
  logoSrc?: string;
  whatsappNumber: string;
  categories: CategoryRecord[];
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: CategoryId) => void;
  onOpenInfoPage: (page: InfoPageId) => void;
}

const INFO_LINKS: { id: InfoPageId; label: string }[] = [
  { id: 'about', label: 'قصتنا وفلسفتنا' },
  { id: 'shipping', label: 'التوصيل لمحافظات العراق' },
  { id: 'returns', label: 'الاستبدال والاسترجاع' },
  { id: 'faq', label: 'الأسئلة الشائعة' },
];

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  storeName,
  logoSrc,
  whatsappNumber,
  categories,
  onClose,
  onNavigate,
  onSelectCategory,
  onOpenInfoPage,
}) => {
  if (!isOpen) return null;

  const visibleTopCategories = [...categories]
    .filter((c) => c.isVisible && !c.parentId)
    .sort((a, b) => a.order - b.order);

  const navigateAndClose = (view: AppView) => {
    onNavigate(view);
    onClose();
  };

  const selectCategoryAndClose = (category: CategoryId) => {
    onSelectCategory(category);
    onNavigate('home');
    onClose();
  };

  const whatsappUrl = buildWhatsAppInquiryUrl(whatsappNumber, storeName);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-[#2A1219]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="القائمة الجانبية"
    >
      <div className="flex h-full w-[86%] max-w-xs flex-col bg-[#FAF6F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9DFD6] bg-[#FFFDFB] px-5 py-4">
          <AuraBrandLogo storeName={storeName} logoSrc={logoSrc} variant="light" size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#6F5B61] transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <div>
            <p className="font-label px-3 text-[11px] font-bold text-[#6F5B61]">
              التنقل السريع
            </p>
            <div className="mt-2 space-y-1">
              {[
                { id: 'home' as AppView, label: 'الرئيسية', icon: Home },
                { id: 'explore' as AppView, label: 'التسوق والبحث الذكي', icon: Compass },
                { id: 'wishlist' as AppView, label: 'قائمة المفضلة', icon: Heart },
                { id: 'track-order' as AppView, label: 'تتبع حالة الطلب', icon: Package },
                { id: 'cart' as AppView, label: 'حقيبة التسوق', icon: ShoppingBag },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateAndClose(item.id)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-[#26171C] transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
                  >
                    <Icon className="h-4 w-4 text-[#5B1B2E]" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#E9DFD6] pt-5">
            <p className="font-label px-3 text-[11px] font-bold text-[#6F5B61]">
              أقسام {storeName}
            </p>
            <div className="mt-2 space-y-1">
              {visibleTopCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategoryAndClose(cat.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[#26171C] transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
                >
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E9DFD6] pt-5">
            <p className="font-label px-3 text-[11px] font-bold text-[#6F5B61]">
              معلومات وخدمة العميلات
            </p>
            <div className="mt-2 space-y-1">
              {INFO_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenInfoPage(link.id);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#6F5B61] transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
                >
                  <Info className="h-3.5 w-3.5 text-[#C6A472]" />
                  <span>{link.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E9DFD6] pt-5 space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-4 py-2.5 text-xs font-bold text-[#5B1B2E] transition-colors hover:bg-[#F6EAEB]"
            >
              <MessageCircle className="h-4 w-4 text-emerald-700" />
              <span>استشارة أو متابعة عبر واتساب</span>
            </a>

            <PWAInstallButton />
          </div>
        </div>

        {/* Discreet Owner Access */}
        <div className="border-t border-[#E9DFD6] bg-[#FFFDFB] px-5 py-3 flex items-center justify-between">
          <span className="font-editorial text-xs tracking-[0.18em] text-[#6F5B61]">
            AURA BAGHDAD
          </span>
          <button
            type="button"
            onClick={() => navigateAndClose('admin')}
            aria-label="دخول الإدارة"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#6F5B61]/70 transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
          >
            <Lock className="h-3 w-3" />
            <span>الإدارة</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="إغلاق القائمة الجانبية"
        onClick={onClose}
        className="flex-1 cursor-default"
      />
    </div>
  );
};
