import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { CategoryRecord, Product, ProductReview } from '../types';
import { getProductRatingStats } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface WishlistViewProps {
  products: Product[];
  categories?: CategoryRecord[];
  reviews: ProductReview[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onExplore: () => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  products,
  categories,
  reviews,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onExplore,
}) => {
  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="space-y-8 pb-10">
      <div className="border-b border-[#E9DFD6] pb-5">
        <p
          dir="ltr"
          className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]"
        >
          SAVED CURATION
        </p>
        <h1 className="font-heading mt-1 text-2xl font-extrabold text-[#26171C] sm:text-3xl">
          قائمة مفضلتكِ
        </h1>
        <p className="mt-1 text-sm text-[#6F5B61]">
          {wishlistedProducts.length > 0
            ? `احتفظتِ بـ ${wishlistedProducts.length} منتجات مختارة لتعودي إليها متى شئتِ.`
            : 'احفظي عطركِ أو مستحضركِ المفضل بالضغط على رمز القلب لتجديه هنا بسهولة.'}
        </p>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="rounded-3xl border border-[#E9DFD6] bg-[#FFFDFB] p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F6EAEB] text-[#5B1B2E]">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="font-heading mt-5 text-lg font-extrabold text-[#26171C]">
            قائمة المفضلة فارغة حالياً
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#6F5B61]">
            تصفحي تشكيلة أورا من العطور ومستحضرات العناية بالبشرة والشعر واحفظي القطع التي لفتت انتباهكِ.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="font-label mt-6 inline-flex items-center gap-2 rounded-xl bg-[#5B1B2E] px-6 py-3 text-sm font-bold text-[#FAF6F2] transition-colors hover:bg-[#431220]"
          >
            <ShoppingBag className="h-4 w-4 text-[#EFE5D4]" />
            <span>استكشفي التشكيلة</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {wishlistedProducts.map((product) => {
            const stats = getProductRatingStats(product.id, reviews);
            return (
              <ProductCard
                key={product.id}
                product={product}
                categories={categories}
                isWishlisted={true}
                ratingAverage={stats.average}
                ratingCount={stats.count}
                onToggleWishlist={onToggleWishlist}
                onOpenProduct={onOpenProduct}
                onQuickAdd={onQuickAdd}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
