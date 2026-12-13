import React, { useState } from 'react';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { isSafeRenderableImageSrc } from '../utils/security';
import { CATEGORY_LABELS, formatIQD } from '../utils/storeLogic';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}) => {
  const [imgError, setImgError] = useState(false);
  const rawImage = product.images[0];
  const primaryImage = rawImage && isSafeRenderableImageSrc(rawImage) ? rawImage : '';

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#EAE4DC] bg-white shadow-[0_6px_24px_-12px_rgba(45,35,56,0.09)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_32px_-14px_rgba(139,107,177,0.2)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4EFF8]">
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          aria-label={`عرض تفاصيل ${product.name}`}
          className="block h-full w-full text-right focus-visible:outline-2 focus-visible:outline-[#8B6BB1]"
        >
          {primaryImage && !imgError ? (
            <img
              src={primaryImage}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FAF8F5] to-[#F4EFF8] p-4 text-center">
              <Sparkles className="h-7 w-7 text-[#8B6BB1]" />
              <span className="mt-2 text-xs font-semibold text-[#2D2338] line-clamp-2">
                {product.name}
              </span>
            </div>
          )}
        </button>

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
              ? 'bg-[#8B6BB1] text-white shadow-sm'
              : 'bg-white/90 text-[#2D2338] shadow-xs hover:bg-white hover:text-[#8B6BB1]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="font-label flex items-center justify-between gap-1.5 text-[11px] text-[#6C5F7A] sm:text-xs">
            <span className="truncate">
              {product.brand} · {CATEGORY_LABELS[product.category]}
            </span>
            {!product.inStock ? (
              <span className="shrink-0 font-bold text-rose-700">نفد مؤقتاً</span>
            ) : product.isBestseller ? (
              <span className="hidden shrink-0 font-bold text-[#8B6BB1] sm:inline">
                الأكثر طلباً
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            className="font-heading mt-1.5 block w-full text-right text-sm font-extrabold leading-snug text-[#2D2338] transition-colors hover:text-[#8B6BB1] sm:text-base line-clamp-2"
          >
            {product.name}
          </button>
        </div>

        <div className="mt-3.5 flex flex-col gap-2.5 border-t border-[#EAE4DC]/80 pt-3.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-label flex items-baseline gap-2 sm:flex-col sm:gap-0">
            <span className="text-sm font-extrabold text-[#2D2338] tabular-nums sm:text-base">
              {formatIQD(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-xs text-[#6C5F7A] line-through tabular-nums">
                {formatIQD(product.oldPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onQuickAdd(product)}
            aria-label={`إضافة ${product.name} إلى السلة`}
            className="font-label inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#F4EFF8] px-3.5 py-2 text-xs font-bold text-[#8B6BB1] transition-all duration-200 hover:bg-[#8B6BB1] hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 sm:w-auto"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{product.inStock ? 'أضيفي للسلة' : 'غير متوفر'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
