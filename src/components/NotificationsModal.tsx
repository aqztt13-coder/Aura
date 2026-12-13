import React, { useState } from 'react';
import { Bell, Check, Copy, X } from 'lucide-react';
import { OfferNotification } from '../types';

interface NotificationsModalProps {
  isOpen: boolean;
  notifications: OfferNotification[];
  onClose: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  notifications,
  onClose,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2338]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="الإشعارات والعروض"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#EAE4DC] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EAE4DC] px-6 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#8B6BB1]" />
            <h2 className="font-heading text-base font-extrabold text-[#2D2338]">
              هدايا وعروض أورا لكِ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة العروض"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#6C5F7A] hover:bg-[#F4EFF8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-3 overflow-y-auto bg-[#FAF8F5] p-5">
          {notifications.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#EAE4DC] bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-extrabold text-[#2D2338]">
                  {item.title}
                </h3>
                <span className="font-label shrink-0 text-[11px] font-bold text-[#8B6BB1]">
                  {item.dateLabel}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6C5F7A]">
                {item.description}
              </p>
              {item.code && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-[#EAE4DC] bg-[#F4EFF8]/75 px-3.5 py-2">
                  <span className="font-label text-xs font-extrabold tracking-wider text-[#8B6BB1]">
                    {item.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(item.id, item.code!)}
                    className="font-label inline-flex items-center gap-1 text-xs font-bold text-[#2D2338] hover:text-[#8B6BB1]"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                        <span className="text-emerald-700">تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>نسخ الرمز</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
