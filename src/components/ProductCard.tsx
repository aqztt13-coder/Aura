import React, { useState } from 'react';
import { Heart, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { CategoryRecord, Product } from '../types';
import { isSafeRenderableImageSrc } from '../utils/security';
import { formatIQD, getCategoryLabel, getDiscountPercent } from '../utils/storeLogic';

interface ProductCardProps {
  product: Product;
  categories?: CategoryRecord[];
  isWishlisted: boolean;
  ratingAverage?: number;
  ratingCount?: number;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  categories,
  isWishlisted,
  ratingAverage = 0,
  ratingCount = 0,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}) => {
  const [imgError, setImgError] = useState(false);
  const rawImage = product.images[0];
  const primaryImage = rawImage && isSafeRenderableImageSrc(rawImage) ? rawImage : '';
  const isAvailable = product.inStock && product.stockQuantity > 0;
  const discountPct = getDiscountPercent(product.price, product.oldPrice);
  const shadeSwatches = product.variants.filter((v) => v.colorHex).slice(0, 4);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C98A95] hover:shadow-[0_14px_34px_-18px_rgba(91,27,46,0.22)]">
      <div className="relative aspect-[4/4] w-full overflow-hidden bg-[#F5EEE6]">
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          aria-label={`عرض تفاصيل ${product.name}`}
          className="block h-full w-full text-right focus-visible:outline-2 focus-visible:outline-[#5B1B2E]"
        >
          {primaryImage && !imgError ? (
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FAF6F2] to-[#F6EAEB] p-4 text-center">
              <Sparkles className="h-7 w-7 text-[#C6A472]" />
              <span className="mt-2 text-xs font-semibold text-[#26171C] line-clamp-2">
                {product.name}
              </span>
            </div>
          )}
        </button>

        {/* Single quiet label max — zero badge spam */}
        {discountPct ? (
          <span className="font-label absolute top-3 right-3 rounded-lg bg-[#5B1B2E] px-2.5 py-1 text-[11px] font-bold text-[#FAF6F2] tabular-nums">
            وفّري {discountPct}%
          </span>
        ) : product.isNew ? (
          <span className="font-label absolute top-3 right-3 rounded-lg border border-[#E9DFD6] bg-[#FFFDFB]/95 px-2.5 py-1 text-[11px] font-bold text-[#5B1B2E]">
            وصل حديثاً
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `إزالة ${product.name} من المفضلة`
              : `إضافة ${product.name} إلى المفضلة`
          }
          className={`absolute top-3 left-3 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 active:scale-90 ${
            isWishlisted
              ? 'bg-[#5B1B2E] text-[#FAF6F2] shadow-sm'
              : 'bg-[#FFFDFB]/90 text-[#26171C] hover:bg-[#FFFDFB] hover:text-[#5B1B2E]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          {/* Unboxed clean metadata with typographic separator */}
          <div className="font-label flex items-center justify-between gap-2 text-[11px] text-[#6F5B61] sm:text-xs">
            <span className="truncate">
              {product.brand} · {getCategoryLabel(product.category, categories)}
            </span>
            {!isAvailable ? (
              <span className="shrink-0 font-bold text-[#9B2C3E]">نفد مؤقتاً</span>
            ) : ratingCount > 0 ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-[#26171C] tabular-nums">
                <Star className="h-3 w-3 fill-[#C6A472] text-[#C6A472]" />
                {ratingAverage}
              </span>
            ) : product.isBestseller ? (
              <span className="hidden shrink-0 font-bold text-[#5B1B2E] sm:inline">
                الأكثر طلباً
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            className="font-heading mt-1.5 block w-full text-right text-sm font-extrabold leading-snug text-[#26171C] transition-colors hover:text-[#5B1B2E] sm:text-base line-clamp-2"
          >
            {product.name}
          </button>

          {shadeSwatches.length > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5" aria-label="الدرجات المتوفرة">
              {shadeSwatches.map((v) => (
                <span
                  key={v.label}
                  title={v.label}
                  className="h-3.5 w-3.5 rounded-full border border-[#26171C]/15"
                  style={{ backgroundColor: v.colorHex }}
                />
              ))}
              <span className="font-label text-[11px] text-[#6F5B61]">
                {product.variants.length} درجات
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E9DFD6] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-label flex items-baseline gap-2 sm:flex-col sm:gap-0">
            <span className="text-sm font-extrabold text-[#26171C] tabular-nums sm:text-base">
              {formatIQD(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-xs text-[#6F5B61] line-through tabular-nums">
                {formatIQD(product.oldPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => onQuickAdd(product)}
            aria-label={`إضافة ${product.name} إلى السلة`}
            className="font-label inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#F6EAEB] px-3.5 py-2 text-xs font-bold text-[#5B1B2E] transition-all duration-200 hover:bg-[#5B1B2E] hover:text-[#FAF6F2] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 sm:w-auto"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{isAvailable ? 'أضيفي للحقيبة' : 'غير متوفر'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
