import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'font-label inline-flex items-center gap-2 rounded-xl border border-[#EAE4DC] bg-white px-3.5 py-2 text-xs font-bold text-[#8B6BB1] transition-colors hover:bg-[#F4EFF8] whitespace-nowrap shrink-0'
            : 'font-label flex w-full items-center justify-center gap-2 rounded-2xl bg-[#8B6BB1] px-4 py-3 text-sm font-bold text-white transition-all hover:bg-[#74559A] active:scale-[0.98]'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>أضيفي تطبيق أورا لشاشة هاتفكِ</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2338]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="دليل تثبيت تطبيق أورا"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[#EAE4DC] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-heading text-lg font-extrabold text-[#2D2338]">
                أضيفي أورا للشاشة الرئيسية
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق دليل التثبيت"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#6C5F7A] hover:bg-[#F4EFF8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#6C5F7A]">
                <li>
                  1. اضغطي على زر المشاركة{' '}
                  <Share className="mx-1 inline h-4 w-4 text-[#8B6BB1]" /> في أسفل متصفح Safari.
                </li>
                <li>2. مرري قليلاً واختاري «إضافة إلى الصفحة الرئيسية».</li>
                <li>3. اضغطي «إضافة» ليكون متجر أورا قريباً منكِ دائماً.</li>
              </ol>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-[#6C5F7A]">
                افتحي قائمة المتصفح (النقاط الثلاث أعلى الشاشة) ثم اختاري «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» لتصفح أسرع حتى بدون إنترنت.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="font-label mt-6 w-full rounded-2xl bg-[#8B6BB1] py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#74559A]"
            >
              حسناً، فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
