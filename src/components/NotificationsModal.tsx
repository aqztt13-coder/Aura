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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1219]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="الإشعارات والعروض"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9DFD6] bg-[#FAF6F2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-[#5B1B2E]" />
            <div>
              <p className="font-editorial text-[10px] font-semibold tracking-[0.22em] text-[#C6A472]">
                EXCLUSIVE OFFERS
              </p>
              <h2 className="font-heading text-base font-extrabold text-[#26171C]">
                عروض وهدايا أورا الحصرية
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة العروض"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#6F5B61] transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-3 overflow-y-auto bg-[#FAF6F2] p-5">
          {notifications.length === 0 ? (
            <div className="rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] p-6 text-center text-sm text-[#6F5B61]">
              لا توجد عروض نشطة في الوقت الحالي. تابعي أورا قريباً لكل جديد.
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-sm font-extrabold text-[#26171C]">
                    {item.title}
                  </h3>
                  <span className="font-label shrink-0 text-[11px] font-bold text-[#C6A472]">
                    {item.dateLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6F5B61]">
                  {item.description}
                </p>
                {item.code && (
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-dashed border-[#C6A472] bg-[#F6EAEB]/60 px-3.5 py-2">
                    <span className="font-label text-xs font-extrabold tracking-widest text-[#5B1B2E]">
                      {item.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(item.id, item.code!)}
                      className="font-label inline-flex items-center gap-1 text-xs font-bold text-[#26171C] hover:text-[#5B1B2E]"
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
            ))
          )}
        </div>
      </div>
    </div>
  );
};
