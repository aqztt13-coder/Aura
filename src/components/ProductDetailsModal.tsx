import React, { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { CartItem, CategoryRecord, Order, Product, ProductReview } from '../types';
import {
  isSafeRenderableImageSrc,
  sanitizeLiveInput,
  sanitizePlainText,
} from '../utils/security';
import {
  buildWhatsAppInquiryUrl,
  formatIQD,
  getCategoryLabel,
  getDiscountPercent,
  getProductRatingStats,
  getVariantUnitPrice,
  getVisibleReviews,
  SKIN_HAIR_TYPES,
  verifyReviewPurchase,
} from '../utils/storeLogic';

interface ProductDetailsModalProps {
  product: Product | null;
  allProducts: Product[];
  categories?: CategoryRecord[];
  orders?: Order[];
  cart?: CartItem[];
  reviews: ProductReview[];
  storeName: string;
  whatsappNumber: string;
  isWishlisted: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantLabel: string, quantity: number) => void;
  onSubmitReview: (review: ProductReview) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  allProducts,
  categories,
  orders = [],
  cart = [],
  reviews,
  storeName,
  whatsappNumber,
  isWishlisted,
  onClose,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
  onSubmitReview,
}) => {
  const [imageIndex, setImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const scrollPaneRef = useRef<HTMLDivElement | null>(null);

  // Genuine user review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSkinType, setReviewSkinType] = useState('');
  const [reviewOrderId, setReviewOrderId] = useState('');
  const [reviewOrderPhone, setReviewOrderPhone] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setImageIndex(0);
      setSelectedVariant(product.variants[0]?.label ?? 'القياس القياسي');
      setQuantity(1);
      setFailedImages({});
      setShowReviewForm(false);
      setReviewError(null);
      setReviewOrderId('');
      setReviewOrderPhone('');
      if (scrollPaneRef.current) {
        scrollPaneRef.current.scrollTop = 0;
      }
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const images =
    product.images.length > 0
      ? product.images.filter((src) => isSafeRenderableImageSrc(src))
      : [];
  const safeImageIndex = Math.min(imageIndex, Math.max(0, images.length - 1));
  const unitPrice = getVariantUnitPrice(product, selectedVariant);
  const discountPct = getDiscountPercent(product.price, product.oldPrice);
  const isAvailable = product.inStock && product.stockQuantity > 0;
  const inCartQtyForProduct = cart
    .filter((c) => c.productId === product.id)
    .reduce((sum, c) => sum + c.quantity, 0);
  const remainingAddableStock = Math.max(
    0,
    (product.stockQuantity ?? 0) - inCartQtyForProduct
  );
  const maxSelectableQty = Math.max(1, Math.min(20, remainingAddableStock || 1));

  const productReviews = getVisibleReviews(reviews).filter(
    (r) => r.productId === product.id
  );
  const ratingStats = getProductRatingStats(product.id, reviews);

  // Related & complementary products (same category or overlapping skin/hair suitability)
  const relatedProducts = allProducts
    .filter((candidate) => candidate.id !== product.id && candidate.inStock)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === product.category) score += 3;
      if (candidate.brand === product.brand) score += 2;
      if (
        product.skinTypes?.some((st) => candidate.skinTypes?.includes(st))
      ) {
        score += 2;
      }
      if (candidate.isBestseller) score += 1;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.candidate);

  const nextImage = () => {
    if (images.length <= 1) return;
    setImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    if (images.length <= 1) return;
    setImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleAdd = () => {
    if (!isAvailable || remainingAddableStock <= 0) return;
    onAddToCart(product, selectedVariant, Math.min(quantity, remainingAddableStock));
    onClose();
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizePlainText(reviewName, 60);
    const cleanComment = sanitizePlainText(reviewComment, 500);
    const cleanOrderId = sanitizePlainText(reviewOrderId, 30);
    const cleanOrderPhone = sanitizePlainText(reviewOrderPhone, 20);

    if (cleanName.length < 2) {
      setReviewError('يرجى كتابة اسمكِ (حرفين على الأقل).');
      return;
    }
    if (cleanComment.length < 8) {
      setReviewError('يرجى مشاركة تجربتكِ بوضوح (8 أحرف على الأقل).');
      return;
    }

    let isVerifiedPurchase = false;
    let verifiedOrderId: string | undefined;

    if (cleanOrderId || cleanOrderPhone) {
      if (!cleanOrderId || !cleanOrderPhone) {
        setReviewError(
          'لتوثيق الشراء يرجى إدخال رقم الطلب ورقم الهاتف معاً، أو تركهما فارغين لنشر التقييم كمشاركة عامة.'
        );
        return;
      }
      const verification = verifyReviewPurchase(
        orders,
        product.id,
        cleanOrderId,
        cleanOrderPhone
      );
      if (!verification.verified) {
        setReviewError(
          'تعذر التحقق من الطلب لهذا المنتج (تأكدي من رقم الطلب والهاتف وأن الطلب غير ملغى)، أو امسحي الحقلين لنشره كمشاركة عامة.'
        );
        return;
      }
      isVerifiedPurchase = true;
      verifiedOrderId = verification.matchedOrderId;
    }

    onSubmitReview({
      id: `rev-${Date.now()}`,
      productId: product.id,
      authorName: cleanName,
      rating: Math.max(1, Math.min(5, reviewRating)),
      skinOrHairType: reviewSkinType ? sanitizePlainText(reviewSkinType, 50) : undefined,
      comment: cleanComment,
      createdAt: new Date().toISOString(),
      status: 'approved',
      isVerifiedPurchase,
      verifiedOrderId,
    });

    setReviewName('');
    setReviewRating(5);
    setReviewSkinType('');
    setReviewOrderId('');
    setReviewOrderPhone('');
    setReviewComment('');
    setReviewError(null);
    setShowReviewForm(false);
  };

  const whatsappInquiryUrl = buildWhatsAppInquiryUrl(
    whatsappNumber,
    storeName,
    `${product.name} (${selectedVariant})`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A1219]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`تفاصيل ${product.name}`}
    >
      <div className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-[#E9DFD6] bg-[#FFFDFB] shadow-2xl sm:rounded-3xl md:grid md:grid-cols-12">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة المنتج"
          className="absolute top-4 left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#E9DFD6] bg-[#FFFDFB]/95 text-[#26171C] shadow-xs transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Gallery Column */}
        <div className="relative flex flex-col bg-[#F5EEE6] md:col-span-5">
          <div className="relative aspect-[4/3.6] w-full overflow-hidden md:aspect-auto md:flex-1">
            {images[safeImageIndex] && !failedImages[safeImageIndex] ? (
              <img
                src={images[safeImageIndex]}
                alt={`${product.name} - صورة ${safeImageIndex + 1}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [safeImageIndex]: true }))
                }
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#FAF6F2] to-[#F6EAEB] p-6 text-center">
                <Sparkles className="h-10 w-10 text-[#C6A472]" />
                <p className="font-heading mt-3 text-base font-extrabold text-[#26171C]">
                  {product.name}
                </p>
              </div>
            )}

            {discountPct && (
              <span className="font-label absolute top-4 right-4 rounded-lg bg-[#5B1B2E] px-3 py-1 text-xs font-bold text-[#FAF6F2] tabular-nums">
                خصم {discountPct}%
              </span>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevImage}
                  aria-label="الصورة السابقة"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFFDFB]/90 text-[#26171C] shadow-sm transition-colors hover:bg-[#FFFDFB] hover:text-[#5B1B2E]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="الصورة التالية"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFFDFB]/90 text-[#26171C] shadow-sm transition-colors hover:bg-[#FFFDFB] hover:text-[#5B1B2E]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              </>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-2 md:hidden">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImageIndex(idx)}
                    aria-label={`عرض الصورة ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === safeImageIndex ? 'w-6 bg-[#5B1B2E]' : 'w-2 bg-[#FFFDFB]/85'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="hidden items-center justify-center gap-2.5 border-t border-[#E9DFD6] bg-[#FAF6F2] px-4 py-3 md:flex">
              {images.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setImageIndex(idx)}
                  aria-label={`معاينة الصورة ${idx + 1}`}
                  className={`h-14 w-14 overflow-hidden rounded-xl border-2 transition-all ${
                    idx === safeImageIndex
                      ? 'border-[#5B1B2E] shadow-xs'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Contiguous Purchase Module Column */}
        <div
          ref={scrollPaneRef}
          className="flex flex-1 flex-col overflow-y-auto md:col-span-7 md:max-h-[92vh]"
        >
          <div className="space-y-6 p-6 sm:p-8">
            {/* Header & Pricing Block */}
            <div>
              <div className="font-label flex flex-wrap items-center gap-2 text-xs text-[#6F5B61]">
                <span className="font-bold text-[#5B1B2E]">{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{getCategoryLabel(product.category, categories)}</span>
                {product.sku && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span dir="ltr" className="font-mono text-[11px] text-[#6F5B61]">
                      {product.sku}
                    </span>
                  </>
                )}
              </div>

              <h2 className="font-heading mt-1.5 text-2xl font-extrabold text-[#26171C] sm:text-[28px]">
                {product.name}
              </h2>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#E9DFD6] pb-4">
                <div className="font-label flex items-baseline gap-3">
                  <span className="text-2xl font-extrabold text-[#5B1B2E] tabular-nums">
                    {formatIQD(unitPrice)}
                  </span>
                  {product.oldPrice && product.oldPrice > product.price && (
                    <span className="text-sm text-[#6F5B61] line-through tabular-nums">
                      {formatIQD(product.oldPrice)}
                    </span>
                  )}
                </div>

                <div className="font-label flex items-center gap-3 text-xs">
                  {ratingStats.count > 0 && (
                    <span className="inline-flex items-center gap-1 font-bold text-[#26171C] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#C6A472] text-[#C6A472]" />
                      {ratingStats.average} ({ratingStats.count})
                    </span>
                  )}
                  <span
                    className={`font-bold ${
                      !isAvailable
                        ? 'text-[#9B2C3E]'
                        : product.stockQuantity <= 5
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {!isAvailable
                      ? 'نفد من المخزون مؤقتاً'
                      : product.stockQuantity <= 5
                        ? `متبقي ${product.stockQuantity} قطع فقط`
                        : 'متوفر للتوصيل الفوري'}
                  </span>
                </div>
              </div>
            </div>

            {/* Variant / Shade / Volume Selector */}
            {product.variants.length > 0 && (
              <div>
                <p className="font-label text-xs font-bold text-[#26171C]">
                  {product.variants.some((v) => v.colorHex)
                    ? 'اختاري الدرجة المفضلة:'
                    : 'اختاري الحجم أو الخيار:'}{' '}
                  <span className="text-[#5B1B2E]">{selectedVariant}</span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant === variant.label;
                    return (
                      <button
                        key={variant.label}
                        type="button"
                        onClick={() => setSelectedVariant(variant.label)}
                        className={`font-label inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                          isSelected
                            ? 'border-[#5B1B2E] bg-[#F6EAEB] text-[#5B1B2E]'
                            : 'border-[#E9DFD6] bg-[#FFFDFB] text-[#26171C] hover:border-[#C98A95]'
                        }`}
                      >
                        {variant.colorHex && (
                          <span
                            className="h-4 w-4 rounded-full border border-[#26171C]/15"
                            style={{ backgroundColor: variant.colorHex }}
                          />
                        )}
                        <span>{variant.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Description */}
            <p className="text-sm leading-relaxed text-[#6F5B61]">
              {product.description}
            </p>

            {/* Skin/Hair Compatibility & Beauty Benefits */}
            {((product.skinTypes && product.skinTypes.length > 0) ||
              (product.concerns && product.concerns.length > 0)) && (
              <div className="space-y-2 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-4 text-xs">
                {product.skinTypes && product.skinTypes.length > 0 && (
                  <p className="text-[#6F5B61]">
                    <span className="font-heading font-bold text-[#26171C]">
                      مناسب لـ:{' '}
                    </span>
                    {product.skinTypes.join(' · ')}
                  </p>
                )}
                {product.concerns && product.concerns.length > 0 && (
                  <p className="text-[#6F5B61]">
                    <span className="font-heading font-bold text-[#26171C]">
                      الفوائد الأساسية:{' '}
                    </span>
                    {product.concerns.join(' · ')}
                  </p>
                )}
              </div>
            )}

            {/* 3-Column Fragrance Pyramid OR Key Ingredients */}
            <div>
              <h3 className="font-heading text-sm font-extrabold text-[#26171C]">
                {product.detailsType === 'notes'
                  ? 'الهرم العطري'
                  : 'المكونات الفعالة'}
              </h3>

              {product.detailsType === 'notes' && product.fragranceNotes ? (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-3.5 text-center">
                    <Sparkles className="mx-auto h-4 w-4 text-[#C6A472]" />
                    <p className="font-label mt-1.5 text-xs font-bold text-[#5B1B2E]">
                      النوتات العليا
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#6F5B61]">
                      {product.fragranceNotes.top}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-3.5 text-center">
                    <Heart className="mx-auto h-4 w-4 text-[#C98A95]" />
                    <p className="font-label mt-1.5 text-xs font-bold text-[#5B1B2E]">
                      قلب العطر
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#6F5B61]">
                      {product.fragranceNotes.heart}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-3.5 text-center">
                    <Droplets className="mx-auto h-4 w-4 text-[#5B1B2E]" />
                    <p className="font-label mt-1.5 text-xs font-bold text-[#5B1B2E]">
                      القاعدة العطرية
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#6F5B61]">
                      {product.fragranceNotes.base}
                    </p>
                  </div>
                </div>
              ) : product.keyIngredients ? (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    product.keyIngredients.first,
                    product.keyIngredients.second,
                    product.keyIngredients.third,
                  ]
                    .filter(Boolean)
                    .map((ingredient, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-3.5"
                      >
                        <p className="font-label text-[11px] font-bold text-[#C6A472]">
                          مكون فعال 0{i + 1}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#26171C]">
                          {ingredient}
                        </p>
                      </div>
                    ))}
                </div>
              ) : null}
            </div>

            {/* Directions for Use */}
            {product.usageMethod && (
              <div className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-4">
                <p className="font-heading text-xs font-extrabold text-[#26171C]">
                  طريقة الاستخدام
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#6F5B61]">
                  {product.usageMethod}
                </p>
              </div>
            )}

            {/* Aura Tip */}
            {product.auraTip && (
              <div className="rounded-xl border border-[#E8D6D8] bg-[#F6EAEB]/65 p-4">
                <p className="font-heading text-xs font-extrabold text-[#5B1B2E]">
                  نصيحة خبيرة أورا
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#26171C]">
                  {product.auraTip}
                </p>
              </div>
            )}

            {/* Genuine Interactive Reviews Section (Zero Fake Reviews) */}
            <div className="space-y-4 border-t border-[#E9DFD6] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-[#26171C]">
                    تقييمات وتجارب الزبونات ({ratingStats.count})
                  </h3>
                  {ratingStats.count > 0 && (
                    <p className="font-label mt-0.5 text-xs text-[#6F5B61] tabular-nums">
                      متوسط التقييم: {ratingStats.average} من 5
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowReviewForm((prev) => !prev)}
                  className="font-label rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3.5 py-2 text-xs font-bold text-[#5B1B2E] transition-colors hover:border-[#5B1B2E] hover:bg-[#F6EAEB]"
                >
                  {showReviewForm ? 'إلغاء التقييم' : 'أضيفي تقييمكِ'}
                </button>
              </div>

              {showReviewForm && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="space-y-3 rounded-2xl border border-[#E9DFD6] bg-[#FAF6F2] p-4"
                >
                  <div>
                    <span className="font-label block text-xs font-bold text-[#26171C]">
                      تقييمكِ للمنتج
                    </span>
                    <div className="mt-1.5 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`${star} نجوم`}
                          className="p-1"
                        >
                          <Star
                            className={`h-5 w-5 transition-colors ${
                              star <= reviewRating
                                ? 'fill-[#C6A472] text-[#C6A472]'
                                : 'text-[#D6C7BC]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={reviewName}
                      onChange={(e) => setReviewName(sanitizeLiveInput(e.target.value, 60))}
                      placeholder="الاسم (مثال: سارة علي)"
                      maxLength={60}
                      className="w-full rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3.5 py-2.5 text-xs text-[#26171C] outline-none focus:border-[#5B1B2E]"
                    />
                    <select
                      value={reviewSkinType}
                      onChange={(e) => setReviewSkinType(e.target.value)}
                      className="w-full rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3.5 py-2.5 text-xs text-[#26171C] outline-none focus:border-[#5B1B2E]"
                    >
                      <option value="">نوع البشرة أو الشعر (اختياري)</option>
                      {SKIN_HAIR_TYPES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] p-3 space-y-2">
                    <p className="font-label text-[11px] font-bold text-[#5B1B2E]">
                      توثيق الشراء (اختياري)
                    </p>
                    <p className="text-[11px] text-[#6F5B61]">
                      إذا اشتريتِ هذا المنتج مسبقاً، أدخلي رقم طلبكِ ورقم الهاتف للحصول على شارة «شراء موثّق».
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={reviewOrderId}
                        onChange={(e) =>
                          setReviewOrderId(sanitizeLiveInput(e.target.value, 30))
                        }
                        placeholder="رقم الطلب (مثال: AU-260301-1042)"
                        maxLength={30}
                        className="w-full rounded-lg border border-[#E9DFD6] bg-[#FAF6F2] px-3 py-2 text-xs text-[#26171C] outline-none focus:border-[#5B1B2E]"
                      />
                      <input
                        type="tel"
                        dir="ltr"
                        value={reviewOrderPhone}
                        onChange={(e) =>
                          setReviewOrderPhone(sanitizeLiveInput(e.target.value, 20))
                        }
                        placeholder="رقم الهاتف المستخدم بالطلب"
                        maxLength={20}
                        className="w-full rounded-lg border border-[#E9DFD6] bg-[#FAF6F2] px-3 py-2 text-xs text-[#26171C] outline-none focus:border-[#5B1B2E]"
                      />
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) =>
                      setReviewComment(sanitizeLiveInput(e.target.value, 500))
                    }
                    placeholder="شاركي تجربتكِ الصادقة مع المنتج (الملمس، الرائحة، النتيجة)..."
                    maxLength={500}
                    className="w-full rounded-xl border border-[#E9DFD6] bg-[#FFFDFB] px-3.5 py-2.5 text-xs text-[#26171C] outline-none focus:border-[#5B1B2E]"
                  />

                  {reviewError && (
                    <p className="text-xs font-bold text-[#9B2C3E]">{reviewError}</p>
                  )}

                  <button
                    type="submit"
                    className="font-label rounded-xl bg-[#5B1B2E] px-5 py-2.5 text-xs font-bold text-[#FAF6F2] transition-colors hover:bg-[#431220]"
                  >
                    نشر التقييم
                  </button>
                </form>
              )}

              {productReviews.length === 0 ? (
                <div className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2]/70 p-4 text-center text-xs text-[#6F5B61]">
                  لا توجد تقييمات لهذا المنتج بعد — كوني أول من تشارك تجربتها الحقيقية مع عميلات {storeName}.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {productReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2]/60 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-xs font-extrabold text-[#26171C]">
                            {rev.authorName}
                          </span>
                          {rev.isVerifiedPurchase && rev.verifiedOrderId && (
                            <span className="font-label inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                              <BadgeCheck className="h-3 w-3" />
                              شراء موثّق
                            </span>
                          )}
                          {rev.skinOrHairType && (
                            <span className="font-label text-[11px] text-[#6F5B61]">
                              · {rev.skinOrHairType}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5 text-[#C6A472]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < rev.rating ? 'fill-current' : 'text-[#E9DFD6]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#26171C]">
                        {rev.comment}
                      </p>
                      <p className="font-label mt-1.5 text-[10px] text-[#6F5B61]">
                        {new Date(rev.createdAt).toLocaleDateString('ar-IQ')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Related & Complementary Products */}
            {relatedProducts.length > 0 && (
              <div className="space-y-3 border-t border-[#E9DFD6] pt-5">
                <h3 className="font-heading text-sm font-extrabold text-[#26171C]">
                  منتجات متناغمة ومكملة لروتينكِ
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {relatedProducts.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectProduct(rel)}
                      className="group flex items-center gap-3 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] p-2.5 text-right transition-colors hover:border-[#5B1B2E] sm:flex-col sm:items-stretch sm:p-2.5"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F5EEE6] sm:aspect-[4/3] sm:h-auto sm:w-full">
                        <img
                          src={rel.images[0]}
                          alt={rel.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-label text-[10px] text-[#6F5B61]">
                          {rel.brand}
                        </p>
                        <p className="font-heading text-xs font-extrabold text-[#26171C] line-clamp-1 group-hover:text-[#5B1B2E]">
                          {rel.name}
                        </p>
                        <p className="font-label mt-0.5 text-xs font-bold text-[#5B1B2E] tabular-nums">
                          {formatIQD(rel.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Bottom Purchase Bar */}
          <div className="sticky bottom-0 mt-auto space-y-2.5 border-t border-[#E9DFD6] bg-[#FFFDFB]/95 px-6 py-4 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3">
              {/* Quantity Stepper */}
              <div className="flex h-12 items-center rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="flex h-10 w-9 items-center justify-center rounded-lg text-[#26171C] hover:bg-[#F6EAEB]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-label w-8 text-center text-sm font-extrabold text-[#26171C] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxSelectableQty, q + 1))}
                  aria-label="زيادة الكمية"
                  className="flex h-10 w-9 items-center justify-center rounded-lg text-[#26171C] hover:bg-[#F6EAEB]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Primary Add to Bag CTA */}
              <button
                type="button"
                disabled={!isAvailable || remainingAddableStock <= 0}
                onClick={handleAdd}
                className="font-label flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#5B1B2E] px-5 text-sm font-bold text-[#FAF6F2] transition-all hover:bg-[#431220] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ShoppingBag className="h-4 w-4 text-[#EFE5D4]" />
                <span>
                  {!isAvailable
                    ? 'غير متوفر حالياً'
                    : remainingAddableStock <= 0
                      ? 'الكمية المتوفرة مضافة في حقيبتكِ'
                      : `أضيفي للحقيبة · ${formatIQD(unitPrice * Math.min(quantity, remainingAddableStock))}`}
                </span>
              </button>

              {/* Wishlist Toggle */}
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                  isWishlisted
                    ? 'border-[#5B1B2E] bg-[#5B1B2E] text-[#FAF6F2]'
                    : 'border-[#E9DFD6] bg-[#FFFDFB] text-[#26171C] hover:bg-[#F6EAEB] hover:text-[#5B1B2E]'
                }`}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <a
              href={whatsappInquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9DFD6] bg-[#FAF6F2] py-2 text-xs font-bold text-[#26171C] transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <MessageCircle className="h-4 w-4 text-emerald-700" />
              <span>استفسري عن هذا المنتج مباشرة عبر واتساب</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
