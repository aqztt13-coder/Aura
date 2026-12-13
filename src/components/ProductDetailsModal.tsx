import React, { useEffect, useState } from 'react';
import {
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
import { Product, ProductReview } from '../types';
import {
  isSafeRenderableImageSrc,
  sanitizeLiveInput,
  sanitizePlainText,
} from '../utils/security';
import {
  buildWhatsAppInquiryUrl,
  CATEGORY_LABELS,
  formatIQD,
  getDiscountPercent,
  getProductRatingStats,
  getVariantUnitPrice,
  SKIN_HAIR_TYPES,
} from '../utils/storeLogic';

interface ProductDetailsModalProps {
  product: Product | null;
  reviews: ProductReview[];
  storeName: string;
  whatsappNumber: string;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantLabel: string, quantity: number) => void;
  onSubmitReview: (review: ProductReview) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  reviews,
  storeName,
  whatsappNumber,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onSubmitReview,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Genuine user review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSkinType, setReviewSkinType] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveSlide(0);
      setSelectedVariant(product.variants[0]?.label ?? 'القياس القياسي');
      setQuantity(1);
      setAddedFeedback(false);
      setShowReviewForm(false);
      setReviewError(null);
      setReviewSubmitted(false);
    }
  }, [product]);

  if (!product) return null;

  const safeImages = product.images.filter(isSafeRenderableImageSrc);
  const images = safeImages.length > 0 ? safeImages : [''];
  const currentPrice = getVariantUnitPrice(product, selectedVariant);
  const currentOldPrice =
    product.oldPrice && product.oldPrice > product.price
      ? product.oldPrice + (currentPrice - product.price)
      : undefined;
  const discountPct = getDiscountPercent(currentPrice, currentOldPrice);
  const isAvailable = product.inStock && product.stockQuantity > 0;
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const ratingStats = getProductRatingStats(product.id, reviews);

  const whatsappInquiryHref = buildWhatsAppInquiryUrl(
    whatsappNumber,
    storeName,
    product.name,
    selectedVariant
  );

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % images.length);
  };

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleAdd = () => {
    if (!isAvailable) return;
    onAddToCart(product, selectedVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = sanitizePlainText(reviewAuthor, 60);
    const cleanComment = sanitizePlainText(reviewComment, 500);
    if (cleanAuthor.length < 2) {
      setReviewError('يرجى كتابة اسمكِ (حرفان على الأقل).');
      return;
    }
    if (cleanComment.length < 6) {
      setReviewError('شاركي تجربتكِ في جملة واضحة (6 أحرف على الأقل).');
      return;
    }

    onSubmitReview({
      id: `rev-${Date.now()}`,
      productId: product.id,
      authorName: cleanAuthor,
      rating: Math.max(1, Math.min(5, reviewRating)),
      skinOrHairType: reviewSkinType || undefined,
      comment: cleanComment,
      createdAt: new Date().toISOString(),
    });

    setReviewAuthor('');
    setReviewRating(5);
    setReviewSkinType('');
    setReviewComment('');
    setReviewError(null);
    setShowReviewForm(false);
    setReviewSubmitted(true);
    window.setTimeout(() => setReviewSubmitted(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2D2338]/55 backdrop-blur-xs md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-[#EAE4DC] bg-white shadow-2xl md:grid md:grid-cols-12 md:rounded-3xl">
        {/* Close Action */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق تفاصيل المنتج"
          className="absolute top-4 left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#2D2338] shadow-md transition-colors hover:bg-white active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Multi-Image Slider & Thumbnails Column */}
        <div className="relative flex flex-col justify-between bg-[#F4EFF8] md:col-span-5">
          <div className="relative aspect-[4/3] w-full flex-1 overflow-hidden md:min-h-[380px] md:aspect-auto">
            {images[activeSlide] ? (
              <img
                src={images[activeSlide]}
                alt={`${product.name} - صورة ${activeSlide + 1}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Sparkles className="h-12 w-12 text-[#8B6BB1]" />
              </div>
            )}

            {discountPct && (
              <span className="font-label absolute top-4 right-4 rounded-xl bg-[#2D2338]/90 px-3 py-1 text-xs font-bold text-white tabular-nums">
                خصم {discountPct}%
              </span>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="الصورة السابقة"
                  className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#2D2338] shadow-sm transition-colors hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="الصورة التالية"
                  className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#2D2338] shadow-sm transition-colors hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              </>
            )}

            {images.length > 1 && (
              <div className="absolute inset-x-0 bottom-3.5 flex items-center justify-center gap-2">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`عرض الصورة ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all ${
                      activeSlide === idx
                        ? 'w-7 bg-[#8B6BB1]'
                        : 'w-2.5 bg-white/85 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Thumbnail strip on desktop */}
          {images.length > 1 && (
            <div className="hidden items-center justify-center gap-2 border-t border-[#EAE4DC] bg-[#FAF8F5] p-3 md:flex">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`h-14 w-14 overflow-hidden rounded-xl border-2 transition-all ${
                    activeSlide === idx
                      ? 'border-[#8B6BB1] opacity-100'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`معاينة ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Purchase Column */}
        <div className="flex flex-1 flex-col justify-between overflow-y-auto bg-white p-5 sm:p-7 md:col-span-7">
          <div className="space-y-5">
            <div>
              <div className="font-label flex flex-wrap items-center gap-2 text-xs font-bold text-[#6C5F7A]">
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_LABELS[product.category]}</span>
                {product.sku && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums opacity-75">{product.sku}</span>
                  </>
                )}
                {ratingStats.count > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#2D2338] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#8B6BB1] text-[#8B6BB1]" />
                      {ratingStats.average} ({ratingStats.count})
                    </span>
                  </>
                )}
              </div>

              <h2 className="font-heading mt-1.5 text-xl font-extrabold text-[#2D2338] sm:text-2xl">
                {product.name}
              </h2>

              <div className="font-label mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-xl font-extrabold text-[#8B6BB1] tabular-nums sm:text-2xl">
                    {formatIQD(currentPrice)}
                  </span>
                  {currentOldPrice && (
                    <span className="text-sm text-[#6C5F7A] line-through tabular-nums">
                      {formatIQD(currentOldPrice)}
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs font-bold ${
                    !isAvailable
                      ? 'text-rose-700'
                      : product.stockQuantity <= 5
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }`}
                >
                  {!isAvailable
                    ? 'نفدت الكمية مؤقتاً'
                    : product.stockQuantity <= 5
                      ? `متبقّي ${product.stockQuantity} قطع فقط`
                      : 'متوفر للتوصيل الفوري'}
                </span>
              </div>
            </div>

            {/* Volume / Shade Selector */}
            {product.variants.length > 0 && (
              <div>
                <p className="font-label text-xs font-bold text-[#2D2338]">
                  {product.variants.some((v) => v.colorHex)
                    ? `اختاري الدرجة: ${selectedVariant}`
                    : `اختاري الحجم أو الخيار: ${selectedVariant}`}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant === variant.label;
                    return (
                      <button
                        key={variant.label}
                        type="button"
                        onClick={() => setSelectedVariant(variant.label)}
                        aria-pressed={active}
                        className={`font-label inline-flex min-h-[40px] items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-bold transition-all active:scale-[0.98] ${
                          active
                            ? 'border-[#8B6BB1] bg-[#F4EFF8] text-[#8B6BB1]'
                            : 'border-[#EAE4DC] bg-[#FAF8F5] text-[#2D2338] hover:border-[#8B6BB1]/45'
                        }`}
                      >
                        {variant.colorHex && (
                          <span
                            className="h-4 w-4 rounded-full border border-[#2D2338]/15"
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

            {/* Honest Friendly Description */}
            <p className="text-sm leading-relaxed text-[#6C5F7A]">
              {product.description}
            </p>

            {/* Suitability (Skin/Hair Type & Concerns) */}
            {((product.skinTypes && product.skinTypes.length > 0) ||
              (product.concerns && product.concerns.length > 0)) && (
              <div className="rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] p-3.5 text-xs">
                {product.skinTypes && product.skinTypes.length > 0 && (
                  <p className="text-[#6C5F7A]">
                    <span className="font-label font-bold text-[#2D2338]">مناسب لـ: </span>
                    {product.skinTypes.join(' · ')}
                  </p>
                )}
                {product.concerns && product.concerns.length > 0 && (
                  <p className="mt-1 text-[#6C5F7A]">
                    <span className="font-label font-bold text-[#2D2338]">الفوائد الأساسية: </span>
                    {product.concerns.join(' · ')}
                  </p>
                )}
              </div>
            )}

            {/* 3-Column Fragrance Notes */}
            {product.detailsType === 'notes' && product.fragranceNotes && (
              <div>
                <h3 className="font-heading text-sm font-extrabold text-[#2D2338]">
                  الهرم العطري
                </h3>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl border border-[#EAE4DC]/80 bg-[#FAF8F5] p-3 text-center">
                    <Sparkles className="mx-auto h-4 w-4 text-[#8B6BB1]" />
                    <p className="font-label mt-1.5 text-[11px] font-bold text-[#2D2338]">
                      النوتات العليا
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[#6C5F7A]">
                      {product.fragranceNotes.top}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#EAE4DC]/80 bg-[#FAF8F5] p-3 text-center">
                    <Heart className="mx-auto h-4 w-4 text-[#8B6BB1]" />
                    <p className="font-label mt-1.5 text-[11px] font-bold text-[#2D2338]">
                      قلب العطر
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[#6C5F7A]">
                      {product.fragranceNotes.heart}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#EAE4DC]/80 bg-[#FAF8F5] p-3 text-center">
                    <Droplets className="mx-auto h-4 w-4 text-[#8B6BB1]" />
                    <p className="font-label mt-1.5 text-[11px] font-bold text-[#2D2338]">
                      القاعدة العطرية
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[#6C5F7A]">
                      {product.fragranceNotes.base}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3-Column Key Active Ingredients */}
            {product.detailsType === 'ingredients' && product.keyIngredients && (
              <div>
                <h3 className="font-heading text-sm font-extrabold text-[#2D2338]">
                  المكونات الفعالة
                </h3>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl border border-[#EAE4DC]/80 bg-[#FAF8F5] p-3 text-center">
                    <Droplets className="mx-auto h-4 w-4 text-[#8B6BB1]" />
                    <p className="mt-1.5 text-[11px] font-semibold leading-snug text-[#2D2338]">
                      {product.keyIngredients.first}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#EAE4DC]/80 bg-[#FAF8F5] p-3 text-center">
                    <Sparkles className="mx-auto h-4 w-4 text-[#8B6BB1]" />
                    <p className="mt-1.5 text-[11px] font-semibold leading-snug text-[#2D2338]">
                      {product.keyIngredients.second}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#EAE4DC]/80 bg-[#FAF8F5] p-3 text-center">
                    <Heart className="mx-auto h-4 w-4 text-[#8B6BB1]" />
                    <p className="mt-1.5 text-[11px] font-semibold leading-snug text-[#2D2338]">
                      {product.keyIngredients.third}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Usage Method */}
            {product.usageMethod && (
              <p className="rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] px-4 py-3 text-xs leading-relaxed text-[#6C5F7A]">
                <span className="font-label font-bold text-[#2D2338]">
                  طريقة الاستخدام:{' '}
                </span>
                {product.usageMethod}
              </p>
            )}

            {/* Subtle Aura's Tip Callout */}
            {product.auraTip && (
              <div className="rounded-2xl border border-[#EAE4DC] bg-[#F4EFF8] px-4 py-3.5">
                <p className="font-label text-xs font-extrabold text-[#8B6BB1]">
                  نصيحة أورا
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#2D2338]/90">
                  {product.auraTip}
                </p>
              </div>
            )}

            {/* Genuine Customer Reviews Section (Zero Fake Reviews) */}
            <div className="space-y-3 border-t border-[#EAE4DC] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-[#2D2338]">
                    تقييمات وتجارب الزبونات ({ratingStats.count})
                  </h3>
                  {ratingStats.count > 0 && (
                    <p className="font-label mt-0.5 text-xs text-[#6C5F7A] tabular-nums">
                      المتوسط الفعلي: {ratingStats.average} من 5
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowReviewForm((prev) => !prev)}
                  className="font-label rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-bold text-[#8B6BB1] transition-colors hover:bg-[#F4EFF8]"
                >
                  {showReviewForm ? 'إلغاء' : 'أضيفي تقييمكِ'}
                </button>
              </div>

              {reviewSubmitted && (
                <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
                  شكراً لمشاركتكِ الصادقة! تم نشر تقييمكِ بنجاح.
                </p>
              )}

              {showReviewForm && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="space-y-3 rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-xs font-bold text-[#2D2338]">
                      تقييمكِ للمنتج:
                    </span>
                    <div className="flex items-center gap-1" role="radiogroup" aria-label="اختيار النجوم">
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
                                ? 'fill-[#8B6BB1] text-[#8B6BB1]'
                                : 'text-[#EAE4DC]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={60}
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(sanitizeLiveInput(e.target.value, 60))}
                      placeholder="اسمكِ (مثال: نور)"
                      className="h-10 rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs text-[#2D2338] focus:border-[#8B6BB1] focus:outline-none"
                    />
                    <select
                      value={reviewSkinType}
                      onChange={(e) => setReviewSkinType(e.target.value)}
                      className="h-10 rounded-xl border border-[#EAE4DC] bg-white px-3 text-xs text-[#2D2338] focus:border-[#8B6BB1] focus:outline-none"
                    >
                      <option value="">نوع بشرتكِ أو شعركِ (اختياري)</option>
                      {SKIN_HAIR_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    rows={2}
                    maxLength={500}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(sanitizeLiveInput(e.target.value, 500))}
                    placeholder="اكتبي رأيكِ الصادق حول القوام أو الرائحة أو النتيجة..."
                    className="w-full rounded-xl border border-[#EAE4DC] bg-white p-3 text-xs text-[#2D2338] focus:border-[#8B6BB1] focus:outline-none"
                  />

                  {reviewError && (
                    <p className="text-xs font-bold text-rose-700">{reviewError}</p>
                  )}

                  <button
                    type="submit"
                    className="font-label rounded-xl bg-[#8B6BB1] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#74559A]"
                  >
                    نشر التقييم
                  </button>
                </form>
              )}

              {productReviews.length === 0 ? (
                <p className="rounded-2xl border border-[#EAE4DC]/80 bg-[#FAF8F5] px-4 py-3 text-xs text-[#6C5F7A]">
                  لا توجد تقييمات لهذا المنتج بعد — كوني أول من تشارك تجربتها الحقيقية مع صديقات أورا.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {productReviews.slice(0, 5).map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-[#EAE4DC]/80 bg-[#FAF8F5] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-label text-xs font-extrabold text-[#2D2338]">
                            {rev.authorName}
                          </span>
                          {rev.skinOrHairType && (
                            <span className="text-[11px] text-[#6C5F7A]">
                              · {rev.skinOrHairType}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5" aria-label={`${rev.rating} من 5`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-3 w-3 ${
                                s <= rev.rating
                                  ? 'fill-[#8B6BB1] text-[#8B6BB1]'
                                  : 'text-[#EAE4DC]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6C5F7A]">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quantity Stepper + Add to Cart + WhatsApp Inquiry CTA */}
          <div className="mt-6 space-y-2.5 border-t border-[#EAE4DC] pt-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 items-center rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="إنقاص الكمية"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#2D2338] transition-colors hover:bg-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-label w-8 text-center text-sm font-extrabold text-[#2D2338] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))
                  }
                  aria-label="زيادة الكمية"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#2D2338] transition-colors hover:bg-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!isAvailable}
                onClick={handleAdd}
                className="font-label flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#8B6BB1] px-4 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#74559A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {!isAvailable
                    ? 'غير متوفر حالياً'
                    : addedFeedback
                      ? 'أُضيف إلى سلتكِ بكل حب ✓'
                      : 'أضيفي إلى السلة'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={
                  isWishlisted
                    ? `إزالة ${product.name} من المفضلة`
                    : `إضافة ${product.name} إلى المفضلة`
                }
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all active:scale-95 ${
                  isWishlisted
                    ? 'border-[#8B6BB1] bg-[#8B6BB1] text-white'
                    : 'border-[#EAE4DC] bg-[#FAF8F5] text-[#2D2338] hover:bg-[#F4EFF8]'
                }`}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <a
              href={whatsappInquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label flex h-10 w-full items-center justify-center gap-2 rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] text-xs font-bold text-[#2D2338] transition-colors hover:border-[#8B6BB1]/40 hover:bg-[#F4EFF8]"
            >
              <MessageCircle className="h-4 w-4 text-[#8B6BB1]" />
              <span>استفسري عن هذا المنتج مباشرة عبر واتساب</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
