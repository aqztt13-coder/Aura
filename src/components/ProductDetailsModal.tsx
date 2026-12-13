import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { isSafeRenderableImageSrc } from '../utils/security';
import {
  CATEGORY_LABELS,
  formatIQD,
  getVariantUnitPrice,
} from '../utils/storeLogic';

interface ProductDetailsModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantLabel: string, quantity: number) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveSlide(0);
      setSelectedVariant(product.variants[0]?.label ?? 'القياس القياسي');
      setQuantity(1);
      setAddedFeedback(false);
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

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % images.length);
  };

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleAdd = () => {
    if (!product.inStock) return;
    onAddToCart(product, selectedVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2D2338]/55 backdrop-blur-xs md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-[#EAE4DC] bg-white shadow-2xl md:grid md:grid-cols-12 md:rounded-3xl">
        {/* Close Action */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق تفاصيل المنتج"
          className="absolute top-4 left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#2D2338] shadow-md transition-colors hover:bg-white active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Multi-Image Slider Column */}
        <div className="relative bg-[#F4EFF8] md:col-span-6 md:flex md:flex-col md:justify-between">
          <div className="relative aspect-[4/3] w-full overflow-hidden md:h-full md:min-h-[440px] md:aspect-auto">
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

            {/* Pagination Dots */}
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
        </div>

        {/* Product Info & Contiguous Purchase Module */}
        <div className="flex flex-1 flex-col justify-between overflow-y-auto bg-white p-5 sm:p-7 md:col-span-6">
          <div className="space-y-5">
            <div>
              <div className="font-label flex items-center gap-2 text-xs font-bold text-[#6C5F7A]">
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_LABELS[product.category]}</span>
                {product.isBestseller && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#8B6BB1]">الأكثر طلباً</span>
                  </>
                )}
              </div>

              <h2 className="font-heading mt-1.5 text-xl font-extrabold text-[#2D2338] sm:text-2xl">
                {product.name}
              </h2>

              <div className="font-label mt-2.5 flex items-baseline gap-3">
                <span className="text-xl font-extrabold text-[#8B6BB1] tabular-nums sm:text-2xl">
                  {formatIQD(currentPrice)}
                </span>
                {currentOldPrice && (
                  <span className="text-sm text-[#6C5F7A] line-through tabular-nums">
                    {formatIQD(currentOldPrice)}
                  </span>
                )}
              </div>
            </div>

            {/* Volume / Shade Selector */}
            {product.variants.length > 0 && (
              <div>
                <p className="font-label text-xs font-bold text-[#2D2338]">
                  {product.variants.some((v) => v.colorHex)
                    ? 'اختاري الدرجة التي تليق بكِ:'
                    : 'اختاري الحجم أو الخيار:'}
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

            {/* 3-Column Key Active Ingredients & Usage Method */}
            {product.detailsType === 'ingredients' && product.keyIngredients && (
              <div className="space-y-3">
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-[#2D2338]">
                    المكونات الفعالة وطريقة الاستخدام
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

                {product.usageMethod && (
                  <p className="rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] px-4 py-3 text-xs leading-relaxed text-[#6C5F7A]">
                    <span className="font-label font-bold text-[#2D2338]">
                      طريقة الاستخدام:{' '}
                    </span>
                    {product.usageMethod}
                  </p>
                )}
              </div>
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
          </div>

          {/* Quantity Stepper + Add to Cart CTA */}
          <div className="mt-6 flex items-center gap-3 border-t border-[#EAE4DC] pt-4">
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
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                aria-label="زيادة الكمية"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#2D2338] transition-colors hover:bg-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className="font-label flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#8B6BB1] px-4 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#74559A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                {!product.inStock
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
        </div>
      </div>
    </div>
  );
};
