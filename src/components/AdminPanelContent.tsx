import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Check,
  Edit3,
  KeyRound,
  Lock,
  MessageCircle,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  BeautyConcern,
  OfferNotification,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductReview,
  ProductVariant,
  PromoCoupon,
  SkinHairType,
  StoreSettings,
} from '../types';
import {
  hashPasscode,
  MAX_PASSCODE_LENGTH,
  MIN_PASSCODE_LENGTH,
  StoredAdminCredential,
  validatePasscodeStrength,
  verifyPasscode,
} from '../utils/crypto';
import { getStudioArtDataUri } from '../utils/productArt';
import {
  isSafeRenderableImageSrc,
  sanitizeDigitsOnly,
  sanitizeHexColor,
  sanitizeLiveInput,
  sanitizePlainText,
  validateUploadedImageFile,
  validateUserImageUrl,
} from '../utils/security';
import {
  BEAUTY_CONCERNS,
  buildWhatsAppUrl,
  CATEGORY_LABELS,
  formatIQD,
  PRODUCT_CATEGORIES,
  SKIN_HAIR_TYPES,
} from '../utils/storeLogic';
import {
  AdminCustomersTab,
  AdminInventoryTab,
  AdminOffersCouponsTab,
  AdminReportsTab,
} from './AdminOperationsTabs';

export interface AdminPanelContentProps {
  products: Product[];
  settings: StoreSettings;
  orders: Order[];
  coupons: PromoCoupon[];
  offers: OfferNotification[];
  reviews: ProductReview[];
  adminCredential: StoredAdminCredential;
  onSaveCredential: (credential: StoredAdminCredential) => void;
  onSaveProducts: (products: Product[]) => void;
  onSaveSettings: (settings: StoreSettings) => void;
  onSaveCoupons: (coupons: PromoCoupon[]) => void;
  onSaveOffers: (offers: OfferNotification[]) => void;
  onDeleteReview: (reviewId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onLockOut: () => void;
  onBackToStore: () => void;
}

type AdminTab =
  | 'reports'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'offers'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'قيد الانتظار',
  'تم التجهيز',
  'تم التوصيل',
  'ملغي',
];

function createEmptyProductDraft(): Product {
  return {
    id: `aura-${Date.now()}`,
    sku: `AU-${Math.floor(100 + Math.random() * 900)}`,
    name: '',
    brand: 'أورا',
    category: 'perfumes',
    price: 55000,
    images: [getStudioArtDataUri('packaging-stone')],
    description: '',
    variants: [{ label: '50 مل', priceDelta: 0 }],
    detailsType: 'notes',
    fragranceNotes: {
      top: 'الخزامى الطبيعي، البرغموت الناعم',
      heart: 'الياسمين الأبيض، السوسن',
      base: 'المسك الأبيض، خشب الصندل',
    },
    keyIngredients: {
      first: 'حمض الهيالورونيك للترطيب',
      second: 'النياسيناميد للنضارة',
      third: 'خلاصة البابونج المهدّئة',
    },
    usageMethod: '',
    auraTip: '',
    skinTypes: ['جميع أنواع البشرة'],
    concerns: ['ترطيب عميق'],
    stockQuantity: 15,
    expiryDate: '2027-12-31',
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: false,
  };
}

const AdminPanelContent: React.FC<AdminPanelContentProps> = ({
  products,
  settings,
  orders,
  coupons,
  offers,
  reviews,
  adminCredential,
  onSaveCredential,
  onSaveProducts,
  onSaveSettings,
  onSaveCoupons,
  onSaveOffers,
  onDeleteReview,
  onUpdateOrderStatus,
  onLockOut,
  onBackToStore,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('reports');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageError, setImageError] = useState<string | null>(null);
  const [productFormError, setProductFormError] = useState<string | null>(null);

  // Variant draft fields
  const [variantLabelInput, setVariantLabelInput] = useState('');
  const [variantColorInput, setVariantColorInput] = useState('');
  const [variantDeltaInput, setVariantDeltaInput] = useState('0');

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  // Change Passcode fields (requires current passcode re-verification)
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [newPasscodeConfirm, setNewPasscodeConfirm] = useState('');
  const [isUpdatingPasscode, setIsUpdatingPasscode] = useState(false);
  const [changePasscodeMsg, setChangePasscodeMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const openCreateModal = () => {
    setEditingProduct(createEmptyProductDraft());
    setIsCreatingNew(true);
    setProductFormError(null);
    setImageError(null);
    setImageUrlInput('');
  };

  const openEditModal = (product: Product) => {
    const cloned: Product = {
      ...product,
      images: [...product.images],
      variants: product.variants.map((v) => ({ ...v })),
      fragranceNotes: product.fragranceNotes ? { ...product.fragranceNotes } : undefined,
      keyIngredients: product.keyIngredients ? { ...product.keyIngredients } : undefined,
    };
    setEditingProduct(cloned);
    setIsCreatingNew(false);
    setProductFormError(null);
    setImageError(null);
    setImageUrlInput('');
  };

  const handleToggleBestseller = (productId: string) => {
    onSaveProducts(
      products.map((p) =>
        p.id === productId ? { ...p, isBestseller: !p.isBestseller } : p
      )
    );
  };

  const handleToggleInStock = (productId: string) => {
    onSaveProducts(
      products.map((p) => {
        if (p.id !== productId) return p;
        const nextInStock = !p.inStock;
        return {
          ...p,
          inStock: nextInStock,
          stockQuantity: nextInStock ? Math.max(1, p.stockQuantity) : 0,
        };
      })
    );
  };

  const handleDeleteProduct = (productId: string) => {
    onSaveProducts(products.filter((p) => p.id !== productId));
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingProduct) return;

    setImageError(null);
    const validation = await validateUploadedImageFile(file);
    if (!validation.valid) {
      setImageError(validation.error ?? 'تعذر قبول هذه الصورة.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeRenderableImageSrc(reader.result)) {
        setEditingProduct((prev) =>
          prev
            ? {
                ...prev,
                images: [reader.result as string, ...prev.images.filter(Boolean)].slice(0, 6),
              }
            : null
        );
      } else {
        setImageError('صيغة الصورة غير مدعومة.');
      }
    };
    reader.onerror = () => {
      setImageError('تعذر قراءة ملف الصورة. يرجى المحاولة مرة أخرى.');
    };
    reader.readAsDataURL(file);
  };

  const handleAddImageUrl = () => {
    if (!editingProduct) return;
    setImageError(null);
    const validation = validateUserImageUrl(imageUrlInput);
    if (!validation.valid || !validation.sanitized) {
      setImageError(validation.error ?? 'رابط الصورة غير صالح.');
      return;
    }
    setEditingProduct({
      ...editingProduct,
      images: [...editingProduct.images, validation.sanitized].slice(0, 6),
    });
    setImageUrlInput('');
  };

  const handleRemoveImageAt = (index: number) => {
    if (!editingProduct) return;
    const nextImages = editingProduct.images.filter((_, idx) => idx !== index);
    setEditingProduct({
      ...editingProduct,
      images: nextImages.length > 0 ? nextImages : [getStudioArtDataUri('packaging-stone')],
    });
  };

  const handleAddVariant = () => {
    if (!editingProduct) return;
    const cleanLabel = sanitizePlainText(variantLabelInput, 40);
    if (!cleanLabel) return;
    const safeColor = sanitizeHexColor(variantColorInput);
    const parsedDelta = Number(variantDeltaInput);
    const safeDelta = Number.isFinite(parsedDelta)
      ? Math.max(-50_000_000, Math.min(50_000_000, Math.round(parsedDelta)))
      : 0;

    const newVar: ProductVariant = {
      label: cleanLabel,
      colorHex: safeColor,
      priceDelta: safeDelta,
    };
    setEditingProduct({
      ...editingProduct,
      variants: [...editingProduct.variants, newVar].slice(0, 12),
    });
    setVariantLabelInput('');
    setVariantColorInput('');
    setVariantDeltaInput('0');
  };

  const handleRemoveVariant = (index: number) => {
    if (!editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      variants: editingProduct.variants.filter((_, i) => i !== index),
    });
  };

  const handleSaveProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const cleanName = sanitizePlainText(editingProduct.name, 100);
    const cleanBrand = sanitizePlainText(editingProduct.brand, 60) || 'أورا';
    const cleanDesc = sanitizePlainText(editingProduct.description, 800);
    const cleanUsage = sanitizePlainText(editingProduct.usageMethod ?? '', 300) || undefined;
    const cleanTip = sanitizePlainText(editingProduct.auraTip ?? '', 260) || undefined;

    if (cleanName.length < 2) {
      setProductFormError('يرجى إدخال اسم المنتج (حرفان على الأقل).');
      return;
    }
    if (!Number.isFinite(editingProduct.price) || editingProduct.price < 500 || editingProduct.price > 50_000_000) {
      setProductFormError('يرجى إدخال سعر صحيح بالدينار العراقي.');
      return;
    }
    if (cleanDesc.length < 5) {
      setProductFormError('يرجى إدخال وصف مختصر للمنتج (5 أحرف على الأقل).');
      return;
    }

    const safeImages = editingProduct.images.filter(isSafeRenderableImageSrc).slice(0, 6);

    const safeStock = Math.max(0, Math.min(100_000, Math.round(editingProduct.stockQuantity || 0)));
    const sanitized: Product = {
      ...editingProduct,
      sku: sanitizePlainText(editingProduct.sku ?? '', 32) || undefined,
      name: cleanName,
      brand: cleanBrand,
      description: cleanDesc,
      usageMethod: cleanUsage,
      auraTip: cleanTip,
      stockQuantity: safeStock,
      inStock: editingProduct.inStock && safeStock > 0,
      expiryDate: editingProduct.expiryDate || undefined,
      isGiftSuitable: Boolean(editingProduct.isGiftSuitable),
      price: Math.round(editingProduct.price),
      oldPrice:
        editingProduct.oldPrice && editingProduct.oldPrice > editingProduct.price
          ? Math.min(50_000_000, Math.round(editingProduct.oldPrice))
          : undefined,
      images: safeImages.length > 0 ? safeImages : [getStudioArtDataUri('packaging-stone')],
      variants:
        editingProduct.variants.length > 0
          ? editingProduct.variants.map((v) => ({
              label: sanitizePlainText(v.label, 40) || 'القياس القياسي',
              colorHex: v.colorHex ? sanitizeHexColor(v.colorHex) : undefined,
              priceDelta: Number.isFinite(v.priceDelta) ? Math.round(v.priceDelta ?? 0) : 0,
            }))
          : [{ label: 'القياس القياسي', priceDelta: 0 }],
      fragranceNotes: editingProduct.fragranceNotes
        ? {
            top: sanitizePlainText(editingProduct.fragranceNotes.top, 120),
            heart: sanitizePlainText(editingProduct.fragranceNotes.heart, 120),
            base: sanitizePlainText(editingProduct.fragranceNotes.base, 120),
          }
        : undefined,
      keyIngredients: editingProduct.keyIngredients
        ? {
            first: sanitizePlainText(editingProduct.keyIngredients.first, 120),
            second: sanitizePlainText(editingProduct.keyIngredients.second, 120),
            third: sanitizePlainText(editingProduct.keyIngredients.third, 120),
          }
        : undefined,
    };

    if (isCreatingNew) {
      onSaveProducts([sanitized, ...products]);
    } else {
      onSaveProducts(products.map((p) => (p.id === sanitized.id ? sanitized : p)));
    }
    setEditingProduct(null);
    setProductFormError(null);
    setImageError(null);
  };

  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);

    const cleanName = sanitizePlainText(settingsDraft.storeName, 80);
    const cleanPhone = sanitizeDigitsOnly(settingsDraft.whatsappNumber, 15);

    if (cleanName.length < 2) {
      setSettingsError('يرجى إدخال اسم المتجر بشكل صحيح.');
      return;
    }
    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      setSettingsError('يرجى إدخال رقم واتساب دولي صحيح (10 إلى 15 رقماً بدون علامة +).');
      return;
    }

    const sanitizedFees: Record<string, number> = {};
    for (const [gov, fee] of Object.entries(settingsDraft.deliveryFees)) {
      sanitizedFees[gov] = Math.max(0, Math.min(500_000, Math.round(Number(fee) || 0)));
    }

    const nextSettings: StoreSettings = {
      storeName: cleanName,
      whatsappNumber: cleanPhone,
      deliveryFees: sanitizedFees,
    };

    onSaveSettings(nextSettings);
    setSettingsDraft(nextSettings);
    setSettingsSavedMsg(true);
    window.setTimeout(() => setSettingsSavedMsg(false), 2200);
  };

  const handleChangePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePasscodeMsg(null);

    if (!currentPasscode.trim()) {
      setChangePasscodeMsg({
        type: 'err',
        text: 'يرجى إدخال رمز الدخول الحالي للتحقق أولاً.',
      });
      return;
    }

    setIsUpdatingPasscode(true);
    try {
      const currentOk = await verifyPasscode(currentPasscode, adminCredential);
      if (!currentOk) {
        setChangePasscodeMsg({
          type: 'err',
          text: 'رمز الدخول الحالي غير صحيح.',
        });
        return;
      }

      const strengthErr = validatePasscodeStrength(newPasscode);
      if (strengthErr) {
        setChangePasscodeMsg({ type: 'err', text: strengthErr });
        return;
      }

      if (newPasscode.trim() !== newPasscodeConfirm.trim()) {
        setChangePasscodeMsg({ type: 'err', text: 'رمزا الدخول الجديدان غير متطابقين.' });
        return;
      }

      if (newPasscode.trim() === currentPasscode.trim()) {
        setChangePasscodeMsg({
          type: 'err',
          text: 'يرجى اختيار رمز جديد يختلف عن الرمز الحالي.',
        });
        return;
      }

      const freshCredential = await hashPasscode(newPasscode);
      onSaveCredential(freshCredential);
      setCurrentPasscode('');
      setNewPasscode('');
      setNewPasscodeConfirm('');
      setChangePasscodeMsg({ type: 'ok', text: 'تم تحديث رمز الدخول بنجاح وتشفيره.' });
      window.setTimeout(() => setChangePasscodeMsg(null), 3000);
    } finally {
      setIsUpdatingPasscode(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E9DFD6] pb-4">
        <div>
          <h1 className="font-heading text-xl font-extrabold text-[#26171C] sm:text-2xl">
            لوحة تحكم المتجر
          </h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6F5B61] sm:text-sm">
            <ShieldCheck className="h-4 w-4 text-[#5B1B2E]" />
            <span>جلسة محمية · تُقفل تلقائياً بعد 15 دقيقة من عدم النشاط</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLockOut}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E9DFD6] bg-white px-3.5 text-xs font-bold text-[#26171C] transition-colors hover:bg-[#F6EAEB]"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>قفل اللوحة</span>
          </button>
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#26171C] px-4 text-xs font-bold text-white transition-colors hover:bg-[#413350]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>عرض المتجر</span>
          </button>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'reports'
              ? 'bg-[#5B1B2E] text-white'
              : 'bg-[#F6EAEB] text-[#26171C] hover:bg-[#EAE1F3]'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>التقارير والملخص</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'products'
              ? 'bg-[#5B1B2E] text-white'
              : 'bg-[#F6EAEB] text-[#26171C] hover:bg-[#EAE1F3]'
          }`}
        >
          <Package className="h-4 w-4" />
          <span>المنتجات ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'inventory'
              ? 'bg-[#5B1B2E] text-white'
              : 'bg-[#F6EAEB] text-[#26171C] hover:bg-[#EAE1F3]'
          }`}
        >
          <Boxes className="h-4 w-4" />
          <span>المخزون والصلاحية</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'orders'
              ? 'bg-[#5B1B2E] text-white'
              : 'bg-[#F6EAEB] text-[#26171C] hover:bg-[#EAE1F3]'
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>الطلبات ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('customers')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'customers'
              ? 'bg-[#5B1B2E] text-white'
              : 'bg-[#F6EAEB] text-[#26171C] hover:bg-[#EAE1F3]'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>العملاء</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('offers')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'offers'
              ? 'bg-[#5B1B2E] text-white'
              : 'bg-[#F6EAEB] text-[#26171C] hover:bg-[#EAE1F3]'
          }`}
        >
          <Tag className="h-4 w-4" />
          <span>العروض والكوبونات</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSettingsDraft(settings);
            setSettingsError(null);
            setActiveTab('settings');
          }}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
            activeTab === 'settings'
              ? 'bg-[#5B1B2E] text-white'
              : 'bg-[#F6EAEB] text-[#26171C] hover:bg-[#EAE1F3]'
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>الإعدادات</span>
        </button>
      </div>

      {/* TAB: REPORTS */}
      {activeTab === 'reports' && (
        <AdminReportsTab products={products} orders={orders} reviews={reviews} />
      )}

      {/* TAB: INVENTORY & EXPIRY */}
      {activeTab === 'inventory' && (
        <AdminInventoryTab products={products} onSaveProducts={onSaveProducts} />
      )}

      {/* TAB: CUSTOMERS */}
      {activeTab === 'customers' && (
        <AdminCustomersTab orders={orders} storeName={settings.storeName} />
      )}

      {/* TAB: OFFERS, COUPONS & REVIEWS */}
      {activeTab === 'offers' && (
        <AdminOffersCouponsTab
          coupons={coupons}
          offers={offers}
          reviews={reviews}
          products={products}
          onSaveCoupons={onSaveCoupons}
          onSaveOffers={onSaveOffers}
          onDeleteReview={onDeleteReview}
        />
      )}

      {/* TAB 1: PRODUCTS CRUD */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-extrabold text-[#26171C]">
              قائمة المنتجات ({products.length})
            </h2>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#5B1B2E] px-4 text-xs font-bold text-white transition-colors hover:bg-[#431220]"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة منتج جديد</span>
            </button>
          </div>

          <div className="space-y-3">
            {products.map((product) => {
              const safeImg =
                product.images[0] && isSafeRenderableImageSrc(product.images[0])
                  ? product.images[0]
                  : getStudioArtDataUri('packaging-stone');
              return (
                <div
                  key={product.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E9DFD6] bg-white p-4 shadow-[0_6px_22px_-12px_rgba(45,35,56,0.1)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={safeImg}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 shrink-0 rounded-xl bg-[#F6EAEB] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-extrabold text-[#26171C] line-clamp-1">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6F5B61]">
                        {product.brand} · {CATEGORY_LABELS[product.category]} ·{' '}
                        <span className="font-label font-bold text-[#5B1B2E] tabular-nums">
                          {formatIQD(product.price)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleBestseller(product.id)}
                      className={`font-label rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                        product.isBestseller
                          ? 'border-[#5B1B2E] bg-[#F6EAEB] text-[#5B1B2E]'
                          : 'border-[#E9DFD6] bg-white text-[#6F5B61]'
                      }`}
                    >
                      {product.isBestseller ? 'الأكثر طلباً ✓' : 'تمييز كأكثر طلباً'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleInStock(product.id)}
                      className={`font-label rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                        product.inStock
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-rose-200 bg-rose-50 text-rose-800'
                      }`}
                    >
                      {product.inStock ? 'متوفر' : 'نفدت الكمية'}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      aria-label={`تعديل ${product.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9DFD6] text-[#26171C] hover:bg-[#F6EAEB]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      aria-label={`حذف ${product.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS LOG */}
      {activeTab === 'orders' && (() => {
        const filteredOrders = orders.filter((order) => {
          if (orderStatusFilter !== 'all' && order.status !== orderStatusFilter) return false;
          const q = orderSearch.trim().toLowerCase();
          if (q) {
            const hay = `${order.id} ${order.customerName} ${order.customerPhone} ${order.governorate}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-base font-extrabold text-[#26171C]">
                سجل الطلبات المستلمة ({filteredOrders.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  maxLength={60}
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(sanitizeLiveInput(e.target.value, 60))}
                  placeholder="بحث برقم الطلب أو الاسم أو الهاتف..."
                  className="h-9 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value as OrderStatus | 'all')}
                  className="h-9 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs font-bold text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                >
                  <option value="all">كل الحالات</option>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-[#E9DFD6] bg-[#F6EAEB]/60 p-10 text-center">
                <p className="font-heading text-sm font-bold text-[#26171C]">لا توجد طلبات مطابقة</p>
                <p className="mt-1 text-xs text-[#6F5B61]">
                  ستظهر هنا تلقائياً جميع الطلبات المرسلة عبر سلة التسوق.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const customerDigits = order.customerPhone.replace(/[^\d]/g, '');
                  const waPhone = customerDigits.startsWith('07')
                    ? `964${customerDigits.slice(1)}`
                    : customerDigits;
                  const followUpUrl = buildWhatsAppUrl(
                    waPhone,
                    `مرحباً ${order.customerName}، معكِ فريق ${settings.storeName}. تحديث بخصوص طلبكِ رقم #${order.id}: الحالة الحالية (${order.status}).`
                  );
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#E9DFD6] bg-white p-4 shadow-[0_6px_22px_-12px_rgba(45,35,56,0.1)] sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9DFD6] pb-3">
                        <div>
                          <span className="font-label text-sm font-extrabold text-[#5B1B2E] tabular-nums">
                            #{order.id}
                          </span>
                          <span className="mx-2 text-[#6F5B61]">·</span>
                          <span className="text-sm font-bold text-[#26171C]">
                            {order.customerName}
                          </span>
                          <p className="mt-0.5 text-xs text-[#6F5B61]">
                            {order.customerPhone} · {order.governorate} — {order.address}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-label text-sm font-extrabold text-[#26171C] tabular-nums">
                            {formatIQD(order.total)}
                          </span>
                          <label className="sr-only" htmlFor={`status-${order.id}`}>
                            حالة الطلب {order.id}
                          </label>
                          <select
                            id={`status-${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="h-9 rounded-xl border border-[#E9DFD6] bg-[#F6EAEB] px-3 text-xs font-bold text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <a
                            href={followUpUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label inline-flex h-9 items-center gap-1 rounded-xl bg-[#26171C] px-3 text-xs font-bold text-white hover:bg-[#413350]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>واتساب</span>
                          </a>
                        </div>
                      </div>

                      <ul className="mt-3 space-y-1 text-xs text-[#6F5B61]">
                        {order.items.map((item, idx) => (
                          <li key={idx}>
                            • {item.productName} ({item.variantLabel}) × {item.quantity} —{' '}
                            <span className="font-label font-semibold text-[#26171C] tabular-nums">
                              {formatIQD(item.unitPrice * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB 3: STORE SETTINGS & CHANGE PASSCODE */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSettingsSubmit}
            className="space-y-4 rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-[0_8px_24px_-14px_rgba(45,35,56,0.1)] sm:p-6 lg:col-span-7"
          >
            <h2 className="font-heading text-base font-extrabold text-[#26171C]">
              معلومات المتجر وأجور التوصيل
            </h2>

            <div>
              <label htmlFor="setting-store-name" className="block text-xs font-bold text-[#26171C]">
                اسم المتجر
              </label>
              <input
                id="setting-store-name"
                type="text"
                maxLength={80}
                value={settingsDraft.storeName}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    storeName: sanitizeLiveInput(e.target.value, 80),
                  })
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E9DFD6] px-3.5 text-sm text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="setting-whatsapp" className="block text-xs font-bold text-[#26171C]">
                رقم الواتساب لاستلام الطلبات (مع رمز الدولة بدون +)
              </label>
              <input
                id="setting-whatsapp"
                type="text"
                dir="ltr"
                maxLength={15}
                value={settingsDraft.whatsappNumber}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    whatsappNumber: sanitizeDigitsOnly(e.target.value, 15),
                  })
                }
                placeholder="9647700000000"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E9DFD6] px-3.5 text-right text-sm tabular-nums text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
              />
            </div>

            <div>
              <p className="text-xs font-bold text-[#26171C]">
                أجور التوصيل حسب المحافظة (د.ع)
              </p>
              <div className="mt-2 grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto pl-1 sm:grid-cols-2">
                {Object.entries(settingsDraft.deliveryFees).map(([gov, fee]) => (
                  <div
                    key={gov}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E9DFD6] bg-[#F6EAEB]/50 px-3 py-2"
                  >
                    <label
                      htmlFor={`fee-${gov}`}
                      className="text-xs font-bold text-[#26171C]"
                    >
                      {gov}
                    </label>
                    <input
                      id={`fee-${gov}`}
                      type="number"
                      min={0}
                      max={500000}
                      step={500}
                      value={fee}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          deliveryFees: {
                            ...settingsDraft.deliveryFees,
                            [gov]: Math.max(0, Math.min(500000, Number(e.target.value) || 0)),
                          },
                        })
                      }
                      className="h-8 w-24 rounded-lg border border-[#E9DFD6] bg-white px-2 text-left text-xs font-bold tabular-nums text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {settingsError && (
              <p className="text-xs font-bold text-rose-700">{settingsError}</p>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#5B1B2E] px-6 text-xs font-bold text-white transition-colors hover:bg-[#431220]"
              >
                <Check className="h-4 w-4" />
                <span>حفظ الإعدادات</span>
              </button>
              {settingsSavedMsg && (
                <span className="text-xs font-bold text-emerald-700">
                  تم حفظ الإعدادات بنجاح
                </span>
              )}
            </div>
          </form>

          {/* Change Passcode Card (Requires Re-Verification of Current Passcode) */}
          <form
            onSubmit={handleChangePasscode}
            className="h-fit space-y-4 rounded-3xl border border-[#E9DFD6] bg-white p-5 shadow-[0_8px_24px_-14px_rgba(45,35,56,0.1)] sm:p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#5B1B2E]" />
              <h2 className="font-heading text-base font-extrabold text-[#26171C]">
                تغيير رمز الدخول السري
              </h2>
            </div>

            <div>
              <label htmlFor="current-passcode" className="block text-xs font-bold text-[#26171C]">
                رمز الدخول الحالي *
              </label>
              <input
                id="current-passcode"
                type="password"
                autoComplete="current-password"
                maxLength={MAX_PASSCODE_LENGTH}
                value={currentPasscode}
                onChange={(e) => setCurrentPasscode(e.target.value)}
                placeholder="أدخلي الرمز الحالي للتحقق"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E9DFD6] px-3.5 text-sm font-bold text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="new-passcode" className="block text-xs font-bold text-[#26171C]">
                الرمز الجديد ({MIN_PASSCODE_LENGTH} أحرف أو أرقام على الأقل) *
              </label>
              <input
                id="new-passcode"
                type="password"
                autoComplete="new-password"
                maxLength={MAX_PASSCODE_LENGTH}
                value={newPasscode}
                onChange={(e) => setNewPasscode(e.target.value)}
                placeholder="أدخلي الرمز الجديد"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E9DFD6] px-3.5 text-sm font-bold text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="new-passcode-confirm" className="block text-xs font-bold text-[#26171C]">
                تأكيد الرمز الجديد *
              </label>
              <input
                id="new-passcode-confirm"
                type="password"
                autoComplete="new-password"
                maxLength={MAX_PASSCODE_LENGTH}
                value={newPasscodeConfirm}
                onChange={(e) => setNewPasscodeConfirm(e.target.value)}
                placeholder="أعيدي كتابة الرمز الجديد"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E9DFD6] px-3.5 text-sm font-bold text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
              />
            </div>

            {changePasscodeMsg && (
              <p
                className={`text-xs font-bold ${
                  changePasscodeMsg.type === 'ok' ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {changePasscodeMsg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={isUpdatingPasscode}
              className="h-11 w-full rounded-xl bg-[#26171C] text-xs font-bold text-white transition-colors hover:bg-[#413350] disabled:opacity-50"
            >
              {isUpdatingPasscode ? 'جارٍ التحديث...' : 'تحديث رمز الدخول'}
            </button>
          </form>
        </div>
      )}

      {/* PRODUCT ADD/EDIT MODAL */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#26171C]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={isCreatingNew ? 'إضافة منتج جديد' : 'تعديل المنتج'}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-[#E9DFD6] pb-4">
              <h3 className="font-heading text-lg font-extrabold text-[#26171C]">
                {isCreatingNew ? 'إضافة منتج جديد' : 'تعديل بيانات المنتج'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="إغلاق نموذج المنتج"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#6F5B61] hover:bg-[#F6EAEB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProductForm} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prod-name" className="block text-xs font-bold text-[#26171C]">
                    اسم المنتج *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    maxLength={100}
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: sanitizeLiveInput(e.target.value, 100),
                      })
                    }
                    className="mt-1 h-11 w-full rounded-xl border border-[#E9DFD6] px-3 text-sm text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prod-brand" className="block text-xs font-bold text-[#26171C]">
                    الماركة
                  </label>
                  <input
                    id="prod-brand"
                    type="text"
                    maxLength={60}
                    value={editingProduct.brand}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        brand: sanitizeLiveInput(e.target.value, 60),
                      })
                    }
                    className="mt-1 h-11 w-full rounded-xl border border-[#E9DFD6] px-3 text-sm text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prod-category" className="block text-xs font-bold text-[#26171C]">
                    الفئة
                  </label>
                  <select
                    id="prod-category"
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="mt-1 h-11 w-full rounded-xl border border-[#E9DFD6] bg-white px-3 text-sm text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="prod-price" className="block text-xs font-bold text-[#26171C]">
                      السعر (د.ع) *
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      min={500}
                      max={50000000}
                      step={500}
                      value={editingProduct.price}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: Math.max(0, Math.min(50000000, Number(e.target.value) || 0)),
                        })
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-[#E9DFD6] px-3 text-sm tabular-nums text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-old-price" className="block text-xs font-bold text-[#26171C]">
                      السعر السابق (اختياري)
                    </label>
                    <input
                      id="prod-old-price"
                      type="number"
                      min={0}
                      max={50000000}
                      step={500}
                      value={editingProduct.oldPrice ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          oldPrice: e.target.value
                            ? Math.min(50000000, Number(e.target.value))
                            : undefined,
                        })
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-[#E9DFD6] px-3 text-sm tabular-nums text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                  <div>
                    <label htmlFor="prod-sku" className="block text-xs font-bold text-[#26171C]">
                      رمز المنتج (SKU)
                    </label>
                    <input
                      id="prod-sku"
                      type="text"
                      maxLength={32}
                      value={editingProduct.sku ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          sku: sanitizeLiveInput(e.target.value, 32),
                        })
                      }
                      placeholder="AU-SK-001"
                      className="mt-1 h-11 w-full rounded-xl border border-[#E9DFD6] px-3 text-xs uppercase text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-stock" className="block text-xs font-bold text-[#26171C]">
                      الكمية في المخزون
                    </label>
                    <input
                      id="prod-stock"
                      type="number"
                      min={0}
                      max={100000}
                      value={editingProduct.stockQuantity}
                      onChange={(e) => {
                        const qty = Math.max(0, Math.min(100000, Number(e.target.value) || 0));
                        setEditingProduct({
                          ...editingProduct,
                          stockQuantity: qty,
                          inStock: qty > 0,
                        });
                      }}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E9DFD6] px-3 text-xs tabular-nums text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-expiry" className="block text-xs font-bold text-[#26171C]">
                      تاريخ انتهاء الصلاحية
                    </label>
                    <input
                      id="prod-expiry"
                      type="date"
                      value={editingProduct.expiryDate ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          expiryDate: e.target.value || undefined,
                        })
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-[#E9DFD6] px-3 text-xs text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Skin/Hair Types & Concerns Tags */}
              <div className="space-y-3 rounded-2xl bg-[#F6EAEB]/50 p-4">
                <div>
                  <p className="text-xs font-extrabold text-[#26171C]">نوع البشرة أو الشعر المناسب</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SKIN_HAIR_TYPES.map((type) => {
                      const active = (editingProduct.skinTypes ?? []).includes(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            const curr = editingProduct.skinTypes ?? [];
                            const next: SkinHairType[] = active
                              ? curr.filter((t) => t !== type)
                              : [...curr, type];
                            setEditingProduct({ ...editingProduct, skinTypes: next });
                          }}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                            active
                              ? 'border-[#5B1B2E] bg-[#5B1B2E] text-white'
                              : 'border-[#E9DFD6] bg-white text-[#26171C]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-extrabold text-[#26171C]">الاحتياج والهدف</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {BEAUTY_CONCERNS.map((concern) => {
                      const active = (editingProduct.concerns ?? []).includes(concern);
                      return (
                        <button
                          key={concern}
                          type="button"
                          onClick={() => {
                            const curr = editingProduct.concerns ?? [];
                            const next: BeautyConcern[] = active
                              ? curr.filter((c) => c !== concern)
                              : [...curr, concern];
                            setEditingProduct({ ...editingProduct, concerns: next });
                          }}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                            active
                              ? 'border-[#26171C] bg-[#26171C] text-white'
                              : 'border-[#E9DFD6] bg-white text-[#26171C]'
                          }`}
                        >
                          {concern}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="prod-desc" className="block text-xs font-bold text-[#26171C]">
                  الوصف الكامل *
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  maxLength={800}
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: sanitizeLiveInput(e.target.value, 800),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#E9DFD6] p-3 text-sm text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                />
              </div>

              {/* Images: Validated JPEG/PNG/WEBP upload (max 2MB) or HTTPS URL */}
              <div className="space-y-3 rounded-2xl bg-[#F6EAEB]/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold text-[#26171C]">
                      صور المنتج
                    </span>
                    <p className="text-[11px] text-[#6F5B61]">
                      JPG / PNG / WEBP فقط · الحد الأقصى 2 ميجابايت
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#5B1B2E]/25 bg-white px-3 py-1.5 text-xs font-bold text-[#5B1B2E] hover:bg-[#F6EAEB]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>رفع صورة من الجهاز</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    maxLength={2048}
                    value={imageUrlInput}
                    onChange={(e) => {
                      setImageUrlInput(e.target.value);
                      setImageError(null);
                    }}
                    placeholder="أو الصقي رابط صورة آمن (https://...)"
                    className="h-10 flex-1 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs text-[#26171C] focus:border-[#5B1B2E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="rounded-xl bg-[#26171C] px-4 text-xs font-bold text-white"
                  >
                    إضافة
                  </button>
                </div>

                {imageError && (
                  <p className="text-xs font-bold text-rose-700">{imageError}</p>
                )}

                <div className="flex flex-wrap gap-2">
                  {editingProduct.images.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative h-16 w-16 overflow-hidden rounded-xl border border-[#E9DFD6] bg-white"
                    >
                      {isSafeRenderableImageSrc(img) && (
                        <img
                          src={img}
                          alt={`صورة ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImageAt(idx)}
                        aria-label={`حذف صورة ${idx + 1}`}
                        className="absolute top-0.5 left-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#26171C]/80 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Variants (Sizes or Shades) */}
              <div className="space-y-3 rounded-2xl bg-[#F6EAEB]/70 p-4">
                <p className="text-xs font-extrabold text-[#26171C]">
                  الأحجام أو الدرجات المتوفرة
                </p>
                <div className="flex flex-wrap gap-2">
                  {editingProduct.variants.map((v, i) => (
                    <div
                      key={i}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#E9DFD6] bg-white px-3 py-1.5 text-xs font-bold text-[#26171C]"
                    >
                      {v.colorHex && (
                        <span
                          className="h-3 w-3 rounded-full border border-[#26171C]/20"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      )}
                      <span>{v.label}</span>
                      {v.priceDelta ? (
                        <span className="font-label text-[#5B1B2E] tabular-nums">
                          (+{formatIQD(v.priceDelta)})
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(i)}
                        aria-label={`حذف خيار ${v.label}`}
                        className="text-rose-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    maxLength={40}
                    value={variantLabelInput}
                    onChange={(e) => setVariantLabelInput(sanitizeLiveInput(e.target.value, 40))}
                    placeholder="الاسم (مثال: 100 مل)"
                    className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs sm:col-span-2"
                  />
                  <input
                    type="text"
                    maxLength={7}
                    value={variantColorInput}
                    onChange={(e) => setVariantColorInput(e.target.value.slice(0, 7))}
                    placeholder="لون اختياري #9E3B59"
                    className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      value={variantDeltaInput}
                      onChange={(e) => setVariantDeltaInput(e.target.value)}
                      placeholder="فارق السعر"
                      className="h-10 w-full rounded-xl border border-[#E9DFD6] bg-white px-2.5 text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      className="shrink-0 rounded-xl bg-[#5B1B2E] px-3 text-xs font-bold text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Fragrance Notes or Key Ingredients */}
              <div className="space-y-3 rounded-2xl bg-[#F6EAEB]/70 p-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-extrabold text-[#26171C]">
                    نوع التفاصيل الثلاثية:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({ ...editingProduct, detailsType: 'notes' })
                    }
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      editingProduct.detailsType === 'notes'
                        ? 'bg-[#5B1B2E] text-white'
                        : 'bg-white text-[#26171C]'
                    }`}
                  >
                    نوتات عطرية
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({ ...editingProduct, detailsType: 'ingredients' })
                    }
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      editingProduct.detailsType === 'ingredients'
                        ? 'bg-[#5B1B2E] text-white'
                        : 'bg-white text-[#26171C]'
                    }`}
                  >
                    مكونات فعالة
                  </button>
                </div>

                {editingProduct.detailsType === 'notes' ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      maxLength={120}
                      value={editingProduct.fragranceNotes?.top ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          fragranceNotes: {
                            top: sanitizeLiveInput(e.target.value, 120),
                            heart: editingProduct.fragranceNotes?.heart ?? '',
                            base: editingProduct.fragranceNotes?.base ?? '',
                          },
                        })
                      }
                      placeholder="النوتات العليا"
                      className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
                    />
                    <input
                      type="text"
                      maxLength={120}
                      value={editingProduct.fragranceNotes?.heart ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          fragranceNotes: {
                            top: editingProduct.fragranceNotes?.top ?? '',
                            heart: sanitizeLiveInput(e.target.value, 120),
                            base: editingProduct.fragranceNotes?.base ?? '',
                          },
                        })
                      }
                      placeholder="قلب العطر"
                      className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
                    />
                    <input
                      type="text"
                      maxLength={120}
                      value={editingProduct.fragranceNotes?.base ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          fragranceNotes: {
                            top: editingProduct.fragranceNotes?.top ?? '',
                            heart: editingProduct.fragranceNotes?.heart ?? '',
                            base: sanitizeLiveInput(e.target.value, 120),
                          },
                        })
                      }
                      placeholder="القاعدة العطرية"
                      className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      maxLength={120}
                      value={editingProduct.keyIngredients?.first ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          keyIngredients: {
                            first: sanitizeLiveInput(e.target.value, 120),
                            second: editingProduct.keyIngredients?.second ?? '',
                            third: editingProduct.keyIngredients?.third ?? '',
                          },
                        })
                      }
                      placeholder="المكون الأول"
                      className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
                    />
                    <input
                      type="text"
                      maxLength={120}
                      value={editingProduct.keyIngredients?.second ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          keyIngredients: {
                            first: editingProduct.keyIngredients?.first ?? '',
                            second: sanitizeLiveInput(e.target.value, 120),
                            third: editingProduct.keyIngredients?.third ?? '',
                          },
                        })
                      }
                      placeholder="المكون الثاني"
                      className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
                    />
                    <input
                      type="text"
                      maxLength={120}
                      value={editingProduct.keyIngredients?.third ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          keyIngredients: {
                            first: editingProduct.keyIngredients?.first ?? '',
                            second: editingProduct.keyIngredients?.second ?? '',
                            third: sanitizeLiveInput(e.target.value, 120),
                          },
                        })
                      }
                      placeholder="المكون الثالث"
                      className="h-10 rounded-xl border border-[#E9DFD6] bg-white px-3 text-xs"
                    />
                  </div>
                )}
              </div>

              {/* Aura Tip & Usage Method */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="prod-aura-tip" className="block text-xs font-bold text-[#26171C]">
                    نصيحة أورا (تظهر في صفحة المنتج)
                  </label>
                  <textarea
                    id="prod-aura-tip"
                    rows={2}
                    maxLength={260}
                    value={editingProduct.auraTip ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        auraTip: sanitizeLiveInput(e.target.value, 260),
                      })
                    }
                    placeholder="نصيحة دافئة وقصيرة لاستخدام المنتج..."
                    className="mt-1 w-full rounded-xl border border-[#E9DFD6] p-2.5 text-xs focus:border-[#5B1B2E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="prod-usage" className="block text-xs font-bold text-[#26171C]">
                    طريقة الاستخدام (للبشرة والمكياج)
                  </label>
                  <textarea
                    id="prod-usage"
                    rows={2}
                    maxLength={300}
                    value={editingProduct.usageMethod ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        usageMethod: sanitizeLiveInput(e.target.value, 300),
                      })
                    }
                    placeholder="مثال: ضعي 3 قطرات على بشرة نظيفة..."
                    className="mt-1 w-full rounded-xl border border-[#E9DFD6] p-2.5 text-xs focus:border-[#5B1B2E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#26171C]">
                  <input
                    type="checkbox"
                    checked={editingProduct.isBestseller}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isBestseller: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#5B1B2E]"
                  />
                  <span>الأكثر طلباً</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#26171C]">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isGiftSuitable)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isGiftSuitable: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#5B1B2E]"
                  />
                  <span>مناسب للهدايا</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#26171C]">
                  <input
                    type="checkbox"
                    checked={editingProduct.inStock}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        inStock: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#5B1B2E]"
                  />
                  <span>متوفر في المخزون</span>
                </label>
              </div>

              {productFormError && (
                <p className="text-xs font-bold text-rose-700">{productFormError}</p>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-[#E9DFD6] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-xl border border-[#E9DFD6] px-5 py-2.5 text-xs font-bold text-[#26171C] hover:bg-[#F6EAEB]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#5B1B2E] px-6 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#431220]"
                >
                  {isCreatingNew ? 'إضافة المنتج' : 'حفظ التعديلات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanelContent;
