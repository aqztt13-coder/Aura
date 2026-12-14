import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Globe,
  KeyRound,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Truck,
  Upload,
} from 'lucide-react';
import { DEFAULT_THEME } from '../data/seedProducts';
import { StoreSettings } from '../types';
import {
  hashPasscode,
  MAX_PASSCODE_LENGTH,
  MIN_PASSCODE_LENGTH,
  StoredAdminCredential,
  validatePasscodeStrength,
  verifyPasscode,
} from '../utils/crypto';
import {
  sanitizeDigitsOnly,
  sanitizePlainText,
  sanitizeSafeExternalUrl,
  validateUploadedImageFile,
} from '../utils/security';

interface AdminSettingsTabProps {
  settings: StoreSettings;
  adminCredential: StoredAdminCredential;
  onSaveCredential: (credential: StoredAdminCredential) => void;
  onSaveSettings: (settings: StoreSettings) => void;
  onNotify: (message: string) => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  settings,
  adminCredential,
  onSaveCredential,
  onSaveSettings,
  onNotify,
}) => {
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [newGovName, setNewGovName] = useState('');
  const [newGovFee, setNewGovFee] = useState('5000');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Admin passcode change state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passStatus, setPassStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const theme = draft.theme ?? DEFAULT_THEME;
  const social = draft.socialLinks ?? {};
  const contact = draft.contact ?? {};
  const seo = draft.seo ?? { homeTitle: draft.storeName, homeDescription: draft.tagline ?? '' };

  const handleUploadBrandAsset = async (
    file: File,
    field: 'logo' | 'favicon'
  ) => {
    const check = await validateUploadedImageFile(file);
    if (!check.valid) {
      setUploadError(check.error ?? 'ملف الصورة غير صالح.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadError(null);
        setDraft((prev) => ({ ...prev, [field]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddGovernorate = () => {
    const cleanGov = sanitizePlainText(newGovName, 40);
    const parsedFee = Math.max(0, Math.min(500_000, Math.round(Number(newGovFee) || 0)));
    if (cleanGov.length < 2) return;
    setDraft((prev) => ({
      ...prev,
      deliveryFees: {
        ...prev.deliveryFees,
        [cleanGov]: parsedFee,
      },
    }));
    setNewGovName('');
    setNewGovFee('5000');
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSocial = {
      instagram: social.instagram ? sanitizeSafeExternalUrl(social.instagram) : '',
      facebook: social.facebook ? sanitizeSafeExternalUrl(social.facebook) : '',
      tiktok: social.tiktok ? sanitizeSafeExternalUrl(social.tiktok) : '',
      snapchat: social.snapchat ? sanitizeSafeExternalUrl(social.snapchat) : '',
    };

    const normalized: StoreSettings = {
      ...draft,
      storeName: sanitizePlainText(draft.storeName, 80) || settings.storeName,
      tagline: sanitizePlainText(draft.tagline ?? '', 260),
      whatsappNumber: sanitizeDigitsOnly(draft.whatsappNumber, 15) || settings.whatsappNumber,
      theme: { ...DEFAULT_THEME, ...theme },
      socialLinks: cleanedSocial,
      contact: {
        phone: sanitizePlainText(contact.phone ?? '', 40),
        email: sanitizePlainText(contact.email ?? '', 100),
        city: sanitizePlainText(contact.city ?? '', 80),
        workingHours: sanitizePlainText(contact.workingHours ?? '', 120),
      },
      seo: {
        homeTitle: sanitizePlainText(seo.homeTitle, 120) || draft.storeName,
        homeDescription: sanitizePlainText(seo.homeDescription, 260),
      },
    };

    onSaveSettings(normalized);
    const msg = 'تم حفظ إعدادات وهوية المتجر وتطبيقها فوراً.';
    setSavedNotice(msg);
    onNotify(msg);
  };

  const handleChangePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassStatus(null);
    if (!currentPass.trim()) {
      setPassStatus({ type: 'error', text: 'يرجى إدخال الرمز الحالي للتحقق أولاً.' });
      return;
    }

    const strengthErr = validatePasscodeStrength(newPass);
    if (strengthErr) {
      setPassStatus({ type: 'error', text: strengthErr });
      return;
    }
    if (newPass.trim() !== confirmPass.trim()) {
      setPassStatus({ type: 'error', text: 'تأكيد الرمز الجديد غير متطابق.' });
      return;
    }
    if (newPass.trim() === currentPass.trim()) {
      setPassStatus({ type: 'error', text: 'يرجى اختيار رمز جديد يختلف عن الرمز الحالي.' });
      return;
    }

    setIsUpdatingPass(true);
    try {
      const valid = await verifyPasscode(currentPass, adminCredential);
      if (!valid) {
        setPassStatus({ type: 'error', text: 'الرمز الحالي غير صحيح.' });
        return;
      }
      const nextCred = await hashPasscode(newPass);
      onSaveCredential(nextCred);
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setPassStatus({ type: 'success', text: 'تم تحديث رمز دخول الإدارة بنجاح وتشفيره بأمان.' });
      onNotify('تم تحديث رمز دخول الإدارة بنجاح.');
    } finally {
      setIsUpdatingPass(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSaveAll} className="space-y-6">
        {savedNotice && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{savedNotice}</span>
          </div>
        )}
        {uploadError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
            {uploadError}
          </div>
        )}

        {/* Store Identity & Logos */}
        <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
          <h3 className="font-heading text-base font-bold text-aura-ink">
            هوية المتجر والشعار الرسمي
          </h3>
          <p className="mt-1 text-xs text-aura-muted">
            خصّصي اسم المتجر والوصف والشعار والأيقونة المصغرة لتناسب علامتكِ التجارية بالكامل.
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-aura-ink">اسم المتجر</label>
              <input
                type="text"
                value={draft.storeName}
                onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
                maxLength={80}
                className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-sm font-bold text-aura-ink"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-aura-ink">
                رقم واتساب لاستلام الطلبات (مع رمز الدولة)
              </label>
              <input
                type="text"
                dir="ltr"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                placeholder="9647700000000"
                className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-sm text-aura-ink"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-bold text-aura-ink">
                الرسالة التعريفية للمتجر (Tagline)
              </label>
              <textarea
                rows={2}
                value={draft.tagline ?? ''}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                maxLength={260}
                className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
              />
            </div>

            {/* Official Logo Upload */}
            <div className="rounded-2xl border border-aura-border bg-aura-ivory/60 p-4">
              <p className="text-xs font-bold text-aura-ink">الشعار الرسمي للمتجر (Logo)</p>
              <p className="mt-0.5 text-[11px] text-aura-muted">
                يظهر تلقائياً في الشريط العلوي والقائمة الجانبية والتذييل.
              </p>
              <div className="mt-3 flex items-center gap-3">
                {draft.logo ? (
                  <img
                    src={draft.logo}
                    alt="شعار المتجر"
                    className="h-12 max-w-[140px] rounded-xl border border-aura-border bg-white object-contain p-1.5"
                  />
                ) : (
                  <div className="flex h-12 items-center justify-center rounded-xl border border-dashed border-aura-border bg-white px-4 text-xs font-bold text-aura-muted">
                    الشعار النصي الافتراضي
                  </div>
                )}
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-aura-border bg-white px-3.5 py-2 text-xs font-bold text-aura-ink hover:bg-aura-blush">
                  <Upload className="h-3.5 w-3.5" />
                  رفع شعار
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) void handleUploadBrandAsset(f, 'logo');
                    }}
                    className="hidden"
                  />
                </label>
                {draft.logo && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, logo: undefined })}
                    className="text-xs font-bold text-rose-700 hover:underline"
                  >
                    إزالة
                  </button>
                )}
              </div>
            </div>

            {/* Favicon Upload */}
            <div className="rounded-2xl border border-aura-border bg-aura-ivory/60 p-4">
              <p className="text-xs font-bold text-aura-ink">أيقونة المتصفح (Favicon)</p>
              <p className="mt-0.5 text-[11px] text-aura-muted">
                تظهر في تبويب المتصفح بجانب عنوان المتجر.
              </p>
              <div className="mt-3 flex items-center gap-3">
                {draft.favicon ? (
                  <img
                    src={draft.favicon}
                    alt="أيقونة المتصفح"
                    className="h-12 w-12 rounded-xl border border-aura-border bg-white object-contain p-1.5"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-aura-border bg-white text-[11px] font-bold text-aura-muted">
                    أورا
                  </div>
                )}
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-aura-border bg-white px-3.5 py-2 text-xs font-bold text-aura-ink hover:bg-aura-blush">
                  <Upload className="h-3.5 w-3.5" />
                  رفع أيقونة
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) void handleUploadBrandAsset(f, 'favicon');
                    }}
                    className="hidden"
                  />
                </label>
                {draft.favicon && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, favicon: undefined })}
                    className="text-xs font-bold text-rose-700 hover:underline"
                  >
                    إزالة
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Brand Colors */}
        <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-aura-burgundy" />
              <div>
                <h3 className="font-heading text-base font-bold text-aura-ink">
                  ألوان العلامة التجارية
                </h3>
                <p className="text-xs text-aura-muted">
                  تُطبَّق الألوان مباشرة على الأزرار والخلفيات واللمسات الفاخرة في كامل المتجر.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDraft({ ...draft, theme: { ...DEFAULT_THEME } })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2 text-xs font-bold text-aura-ink hover:bg-aura-blush"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              استعادة ألوان أورا الأصلية
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { key: 'primaryColor' as const, label: 'اللون الأساسي' },
              { key: 'primaryHoverColor' as const, label: 'درجة التمرير الداكنة' },
              { key: 'secondaryColor' as const, label: 'اللون الوردي المكمّل' },
              { key: 'backgroundColor' as const, label: 'خلفية الصفحات' },
              { key: 'accentGoldColor' as const, label: 'اللمسة الذهبية' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex flex-col gap-2 rounded-2xl border border-aura-border bg-aura-ivory/60 p-3"
              >
                <span className="text-xs font-bold text-aura-ink">{item.label}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme[item.key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        theme: { ...theme, [item.key]: e.target.value },
                      })
                    }
                    className="h-9 w-12 cursor-pointer rounded-lg border border-aura-border bg-white"
                  />
                  <span dir="ltr" className="font-mono text-xs text-aura-muted">
                    {theme[item.key]}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Contact Info & Social Links */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-aura-burgundy" />
              <h3 className="font-heading text-base font-bold text-aura-ink">معلومات التواصل</h3>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">رقم الهاتف المعروض</label>
                <input
                  type="text"
                  dir="ltr"
                  value={contact.phone ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...contact, phone: e.target.value } })
                  }
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">البريد الإلكتروني</label>
                <input
                  type="email"
                  dir="ltr"
                  value={contact.email ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...contact, email: e.target.value } })
                  }
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">المدينة / العنوان</label>
                <input
                  type="text"
                  value={contact.city ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...contact, city: e.target.value } })
                  }
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-aura-ink">ساعات العمل</label>
                <input
                  type="text"
                  value={contact.workingHours ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...contact, workingHours: e.target.value } })
                  }
                  className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-aura-burgundy" />
              <h3 className="font-heading text-base font-bold text-aura-ink">
                روابط التواصل الاجتماعي (HTTPS)
              </h3>
            </div>
            <div className="mt-4 space-y-3">
              {(
                [
                  { key: 'instagram', label: 'إنستغرام', placeholder: 'https://instagram.com/yourstore' },
                  { key: 'facebook', label: 'فيسبوك', placeholder: 'https://facebook.com/yourstore' },
                  { key: 'tiktok', label: 'تيك توك', placeholder: 'https://tiktok.com/@yourstore' },
                  { key: 'snapchat', label: 'سناب شات', placeholder: 'https://snapchat.com/add/yourstore' },
                ] as const
              ).map((item) => (
                <div key={item.key}>
                  <label className="mb-1 block text-xs font-bold text-aura-ink">{item.label}</label>
                  <input
                    type="url"
                    dir="ltr"
                    value={social[item.key] ?? ''}
                    placeholder={item.placeholder}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        socialLinks: { ...social, [item.key]: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Delivery Fees by Governorate */}
        <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-aura-burgundy" />
            <h3 className="font-heading text-base font-bold text-aura-ink">
              أجور التوصيل حسب المحافظة (د.ع)
            </h3>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Object.entries(draft.deliveryFees).map(([gov, fee]) => (
              <div
                key={gov}
                className="flex items-center justify-between gap-2 rounded-2xl border border-aura-border bg-aura-ivory/60 px-3.5 py-2.5"
              >
                <span className="text-xs font-bold text-aura-ink">{gov}</span>
                <input
                  type="number"
                  min={0}
                  max={500000}
                  step={500}
                  value={fee}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      deliveryFees: {
                        ...draft.deliveryFees,
                        [gov]: Math.max(0, Math.round(Number(e.target.value) || 0)),
                      },
                    })
                  }
                  className="w-24 rounded-lg border border-aura-border bg-white px-2.5 py-1.5 text-left text-xs font-bold text-aura-ink"
                />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-aura-border pt-4">
            <input
              type="text"
              value={newGovName}
              onChange={(e) => setNewGovName(e.target.value)}
              placeholder="إضافة منطقة أو محافظة جديدة..."
              className="min-w-[180px] flex-1 rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2 text-xs text-aura-ink"
            />
            <input
              type="number"
              min={0}
              step={500}
              value={newGovFee}
              onChange={(e) => setNewGovFee(e.target.value)}
              className="w-28 rounded-xl border border-aura-border bg-aura-ivory px-3 py-2 text-xs text-aura-ink"
            />
            <button
              type="button"
              onClick={handleAddGovernorate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-aura-burgundy px-4 py-2 text-xs font-bold text-aura-burgundy hover:bg-aura-blush"
            >
              <Plus className="h-3.5 w-3.5" />
              إضافة
            </button>
          </div>
        </div>

        {/* SEO Settings */}
        <div className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-aura-burgundy" />
            <h3 className="font-heading text-base font-bold text-aura-ink">
              إعدادات الظهور في محركات البحث (SEO)
            </h3>
          </div>
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-aura-ink">
                عنوان الصفحة الرئيسية في المتصفح
              </label>
              <input
                type="text"
                value={seo.homeTitle}
                maxLength={120}
                onChange={(e) =>
                  setDraft({ ...draft, seo: { ...seo, homeTitle: e.target.value } })
                }
                className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs font-bold text-aura-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-aura-ink">
                وصف الصفحة الرئيسية (Meta Description)
              </label>
              <textarea
                rows={2}
                value={seo.homeDescription}
                maxLength={260}
                onChange={(e) =>
                  setDraft({ ...draft, seo: { ...seo, homeDescription: e.target.value } })
                }
                className="w-full rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-2xl bg-aura-burgundy px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-aura-burgundy-dark"
          >
            <Save className="h-4 w-4" />
            حفظ جميع إعدادات المتجر
          </button>
        </div>
      </form>

      {/* Admin Passcode Security */}
      <form
        onSubmit={handleChangePasscode}
        className="rounded-3xl border border-aura-border bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-aura-burgundy" />
          <div>
            <h3 className="font-heading text-base font-bold text-aura-ink">
              تغيير رمز دخول الإدارة
            </h3>
            <p className="text-xs text-aura-muted">
              يتطلب التحقق من الرمز الحالي أولاً. يُشفّر الرمز الجديد محلياً باستخدام PBKDF2.
            </p>
          </div>
        </div>

        {passStatus && (
          <div
            className={`mt-4 rounded-xl border px-4 py-2.5 text-xs font-bold ${
              passStatus.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {passStatus.text}
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            type="password"
            maxLength={MAX_PASSCODE_LENGTH}
            value={currentPass}
            onChange={(e) => setCurrentPass(e.target.value)}
            placeholder="الرمز الحالي"
            autoComplete="current-password"
            className="rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
          />
          <input
            type="password"
            maxLength={MAX_PASSCODE_LENGTH}
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder={`الرمز الجديد (${MIN_PASSCODE_LENGTH} خانات فأكثر)`}
            autoComplete="new-password"
            className="rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
          />
          <input
            type="password"
            maxLength={MAX_PASSCODE_LENGTH}
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            placeholder="تأكيد الرمز الجديد"
            autoComplete="new-password"
            className="rounded-xl border border-aura-border bg-aura-ivory px-3.5 py-2.5 text-xs text-aura-ink"
          />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={isUpdatingPass}
            className="rounded-xl border border-aura-burgundy bg-aura-blush px-5 py-2.5 text-xs font-bold text-aura-burgundy transition hover:bg-aura-burgundy hover:text-white disabled:opacity-50"
          >
            {isUpdatingPass ? 'جارٍ التحديث...' : 'تحديث رمز الإدارة'}
          </button>
        </div>
      </form>
    </div>
  );
};
