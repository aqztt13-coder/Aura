import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Lock, ShieldAlert } from 'lucide-react';
import {
  BrandRecord,
  CategoryRecord,
  OfferNotification,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  PromoCoupon,
  ReviewStatus,
  SiteContentConfig,
  StoreBackupPayload,
  StoreSettings,
} from '../types';
import {
  AdminSessionToken,
  clearLockoutState,
  createAdminSession,
  formatCountdownMMSS,
  getRemainingLockoutMs,
  hashPasscode,
  isAdminSessionValid,
  LockoutState,
  MAX_FAILED_ATTEMPTS,
  MAX_PASSCODE_LENGTH,
  MIN_PASSCODE_LENGTH,
  recordFailedLoginAttempt,
  StoredAdminCredential,
  touchAdminSession,
  validatePasscodeStrength,
  verifyPasscode,
} from '../utils/crypto';
import {
  clearAdminSession,
  loadAdminLockout,
  saveAdminLockout,
} from '../utils/storage';

const LazyAdminPanel = React.lazy(() => import('./AdminPanelContent'));

interface AdminDashboardProps {
  products: Product[];
  categories: CategoryRecord[];
  brands: BrandRecord[];
  siteContent: SiteContentConfig;
  settings: StoreSettings;
  orders: Order[];
  coupons: PromoCoupon[];
  offers: OfferNotification[];
  reviews: ProductReview[];
  adminCredential: StoredAdminCredential | null;
  onSaveCredential: (credential: StoredAdminCredential) => void;
  onSaveProducts: (products: Product[]) => void;
  onSaveCategories: (categories: CategoryRecord[], updatedProducts?: Product[]) => void;
  onSaveBrands: (brands: BrandRecord[], updatedProducts?: Product[]) => void;
  onSaveSiteContent: (content: SiteContentConfig) => void;
  onSaveSettings: (settings: StoreSettings) => void;
  onSaveCoupons: (coupons: PromoCoupon[]) => void;
  onSaveOffers: (offers: OfferNotification[]) => void;
  onUpdateReviewStatus: (reviewId: string, status: ReviewStatus) => void;
  onDeleteReview: (reviewId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onRestoreBackup: (payload: StoreBackupPayload) => void;
  onBackToStore: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  categories,
  brands,
  siteContent,
  settings,
  orders,
  coupons,
  offers,
  reviews,
  adminCredential,
  onSaveCredential,
  onSaveProducts,
  onSaveCategories,
  onSaveBrands,
  onSaveSiteContent,
  onSaveSettings,
  onSaveCoupons,
  onSaveOffers,
  onUpdateReviewStatus,
  onDeleteReview,
  onUpdateOrderStatus,
  onRestoreBackup,
  onBackToStore,
}) => {
  // Active admin session token is held strictly in JS/React memory (never localStorage/sessionStorage)
  const [session, setSession] = useState<AdminSessionToken | null>(null);
  const sessionRef = useRef<AdminSessionToken | null>(null);
  sessionRef.current = session;

  const [lockout, setLockout] = useState<LockoutState>(() => loadAdminLockout());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const remainingLockoutMs = getRemainingLockoutMs(lockout, nowMs);
  const isLockedOut = remainingLockoutMs > 0;

  // Scrub any legacy sessionStorage admin token on mount/unmount
  useEffect(() => {
    clearAdminSession();
    return () => {
      clearAdminSession();
    };
  }, []);

  const lockDashboard = useCallback(() => {
    clearAdminSession();
    sessionRef.current = null;
    setSession(null);
    setPasscodeInput('');
    setConfirmPasscodeInput('');
  }, []);

  // Live countdown ticker while locked out
  useEffect(() => {
    if (!isLockedOut) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (getRemainingLockoutMs(lockout, current) <= 0) {
        const cleared = clearLockoutState();
        setLockout(cleared);
        saveAdminLockout(cleared);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isLockedOut, lockout]);

  // 15-minute inactivity timeout + tab close / unmount cleanup
  useEffect(() => {
    if (!session) return;

    const handleActivity = () => {
      setSession((prev) => {
        if (!prev) return null;
        const updated = touchAdminSession(prev, Date.now());
        sessionRef.current = updated;
        return updated;
      });
    };

    const handleBeforeUnload = () => {
      clearAdminSession();
      sessionRef.current = null;
    };

    const checkInterval = window.setInterval(() => {
      if (!isAdminSessionValid(sessionRef.current, Date.now())) {
        lockDashboard();
        setAuthError('تم قفل لوحة التحكم تلقائياً بعد 15 دقيقة من عدم النشاط.');
      }
    }, 15_000);

    const events: (keyof WindowEventMap)[] = [
      'mousemove',
      'keydown',
      'click',
      'touchstart',
      'scroll',
    ];
    for (const evt of events) {
      window.addEventListener(evt, handleActivity, { passive: true });
    }
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.clearInterval(checkInterval);
      for (const evt of events) {
        window.removeEventListener(evt, handleActivity);
      }
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [session, lockDashboard]);

  const handleSetupPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const strengthErr = validatePasscodeStrength(passcodeInput);
    if (strengthErr) {
      setAuthError(strengthErr);
      return;
    }
    if (passcodeInput.trim() !== confirmPasscodeInput.trim()) {
      setAuthError('رمزا الدخول غير متطابقين.');
      return;
    }

    setIsSubmitting(true);
    try {
      const credential = await hashPasscode(passcodeInput);
      onSaveCredential(credential);
      const reset = clearLockoutState();
      setLockout(reset);
      saveAdminLockout(reset);

      const newSession = createAdminSession(Date.now());
      sessionRef.current = newSession;
      setSession(newSession);
      setPasscodeInput('');
      setConfirmPasscodeInput('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminCredential) return;

    const currentNow = Date.now();
    setNowMs(currentNow);
    if (getRemainingLockoutMs(lockout, currentNow) > 0) {
      return;
    }

    if (!passcodeInput.trim()) {
      setAuthError('يرجى إدخال رمز الدخول السري.');
      return;
    }

    setIsSubmitting(true);
    setAuthError(null);
    try {
      const ok = await verifyPasscode(passcodeInput, adminCredential);
      if (!ok) {
        const nextLockout = recordFailedLoginAttempt(lockout, currentNow);
        setLockout(nextLockout);
        saveAdminLockout(nextLockout);
        setPasscodeInput('');

        if (nextLockout.lockedUntil) {
          setAuthError(
            'تم قفل الدخول لمدة 15 دقيقة بسبب 5 محاولات خاطئة متتالية.'
          );
        } else {
          const remainingAttempts = MAX_FAILED_ATTEMPTS - nextLockout.failedAttempts;
          setAuthError(
            `رمز الدخول غير صحيح. تبقّت ${remainingAttempts} محاولات قبل القفل المؤقت.`
          );
        }
        return;
      }

      const cleared = clearLockoutState();
      setLockout(cleared);
      saveAdminLockout(cleared);

      const newSession = createAdminSession(currentNow);
      sessionRef.current = newSession;
      setSession(newSession);
      setPasscodeInput('');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Only mount and lazy-load the actual AdminPanelContent AFTER authentication
  if (session && adminCredential && isAdminSessionValid(session)) {
    return (
      <Suspense
        fallback={
          <div className="mx-auto max-w-md py-16 text-center text-sm font-bold text-[#6F5B61]">
            جارٍ تحميل لوحة التحكم...
          </div>
        }
      >
        <LazyAdminPanel
          products={products}
          categories={categories}
          brands={brands}
          siteContent={siteContent}
          settings={settings}
          orders={orders}
          coupons={coupons}
          offers={offers}
          reviews={reviews}
          adminCredential={adminCredential}
          onSaveCredential={onSaveCredential}
          onSaveProducts={onSaveProducts}
          onSaveCategories={onSaveCategories}
          onSaveBrands={onSaveBrands}
          onSaveSiteContent={onSaveSiteContent}
          onSaveSettings={onSaveSettings}
          onSaveCoupons={onSaveCoupons}
          onSaveOffers={onSaveOffers}
          onUpdateReviewStatus={onUpdateReviewStatus}
          onDeleteReview={onDeleteReview}
          onUpdateOrderStatus={onUpdateOrderStatus}
          onRestoreBackup={onRestoreBackup}
          onLockOut={lockDashboard}
          onBackToStore={onBackToStore}
        />
      </Suspense>
    );
  }

  const isFirstTime = !adminCredential;

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-3xl border border-[#E9DFD6] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
              isLockedOut
                ? 'bg-rose-50 text-rose-700'
                : 'bg-[#F6EAEB] text-[#5B1B2E]'
            }`}
          >
            {isLockedOut ? (
              <ShieldAlert className="h-7 w-7" />
            ) : (
              <Lock className="h-7 w-7" />
            )}
          </div>
          <h1 className="font-heading mt-4 text-xl font-extrabold text-[#26171C]">
            {isFirstTime ? 'إعداد بوابة الإدارة الحصرية' : 'دخول مدير متجر أورا'}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6F5B61] sm:text-sm">
            {isFirstTime
              ? `دخول مخصص لمدير المتجر فقط — أنشئ رمز دخول قوي لا يقل عن ${MIN_PASSCODE_LENGTH} أحرف أو أرقام لحماية لوحة الإدارة.`
              : 'هذه البوابة مخصصة لمدير المتجر فقط. أدخل رمز الدخول السري للوصول إلى إدارة المنتجات والطلبات.'}
          </p>
        </div>

        {isLockedOut && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center"
          >
            <p className="text-xs font-extrabold text-rose-800">
              تم قفل الدخول مؤقتاً بسبب محاولات متكررة خاطئة
            </p>
            <p className="font-label mt-1 text-sm font-extrabold text-rose-900 tabular-nums">
              يرجى المحاولة بعد {formatCountdownMMSS(remainingLockoutMs)}
            </p>
          </div>
        )}

        <form
          onSubmit={isFirstTime ? handleSetupPasscode : handleUnlock}
          className="mt-6 space-y-4"
        >
          <div>
            <label htmlFor="admin-passcode-input" className="font-label block text-xs font-bold text-[#26171C]">
              {isFirstTime
                ? `رمز الدخول الجديد (${MIN_PASSCODE_LENGTH} أحرف أو أرقام على الأقل)`
                : 'رمز الدخول السري'}
            </label>
            <input
              id="admin-passcode-input"
              type="password"
              autoComplete={isFirstTime ? 'new-password' : 'current-password'}
              maxLength={MAX_PASSCODE_LENGTH}
              disabled={isLockedOut || isSubmitting}
              value={passcodeInput}
              onChange={(e) => {
                setPasscodeInput(e.target.value);
                setAuthError(null);
              }}
              placeholder="••••••"
              className="mt-1.5 h-12 w-full rounded-2xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-center text-base font-extrabold tracking-widest text-[#26171C] focus:border-[#5B1B2E] focus:bg-white focus:outline-none disabled:bg-[#F6EAEB]/60"
            />
          </div>

          {isFirstTime && (
            <div>
              <label
                htmlFor="admin-passcode-confirm"
                className="font-label block text-xs font-bold text-[#26171C]"
              >
                تأكيد رمز الدخول
              </label>
              <input
                id="admin-passcode-confirm"
                type="password"
                autoComplete="new-password"
                maxLength={MAX_PASSCODE_LENGTH}
                disabled={isSubmitting}
                value={confirmPasscodeInput}
                onChange={(e) => {
                  setConfirmPasscodeInput(e.target.value);
                  setAuthError(null);
                }}
                placeholder="••••••"
                className="mt-1.5 h-12 w-full rounded-2xl border border-[#E9DFD6] bg-[#FAF6F2] px-4 text-center text-base font-extrabold tracking-widest text-[#26171C] focus:border-[#5B1B2E] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {authError && !isLockedOut && (
            <p role="alert" className="text-center text-xs font-bold text-rose-700">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={isLockedOut || isSubmitting}
            className="font-label h-12 w-full rounded-2xl bg-[#5B1B2E] text-sm font-bold text-white transition-colors hover:bg-[#431220] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? 'جارٍ التحقق...'
              : isFirstTime
                ? 'حفظ الرمز وفتح اللوحة'
                : 'دخول'}
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="font-label flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-[#E9DFD6] text-xs font-bold text-[#6F5B61] hover:bg-[#F6EAEB]"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة إلى المتجر</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminDashboard;
