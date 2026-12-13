import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product, ProductReview } from '../types';
import { getProductRatingStats } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface WishlistViewProps {
  products: Product[];
  reviews: ProductReview[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onExplore: () => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  products,
  reviews,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onExplore,
}) => {
  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="space-y-7 pb-10">
      <div className="border-b border-[#EAE4DC] pb-5">
        <h1 className="font-heading text-2xl font-extrabold text-[#2D2338] sm:text-3xl">
          قائمة مفضلتكِ
        </h1>
        <p className="mt-1 text-sm text-[#6C5F7A]">
          {wishlistedProducts.length > 0
            ? `حفظتِ ${wishlistedProducts.length} قطعة أعجبتكِ للرجوع إليها وقتما تحبين`
            : 'مساحتكِ الخاصة لحفظ العطور ومستحضرات العناية التي لفتت نظركِ'}
        </p>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="rounded-3xl border border-[#EAE4DC] bg-white px-6 py-16 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F4EFF8] text-[#8B6BB1]">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="font-heading mt-4 text-lg font-extrabold text-[#2D2338]">
            مفضلتكِ ما زالت تنتظر أول اختيار
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6C5F7A]">
            اضغطي على القلب الصغير بجانب أي عطر أو كريم يعجبكِ، وسنحتفظ به هنا لتعودي إليه بهدوء.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="font-label mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#8B6BB1] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#74559A] active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>اكتشفي التشكيلة</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {wishlistedProducts.map((product) => {
            const rating = getProductRatingStats(product.id, reviews);
            return (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={true}
                ratingAverage={rating.average}
                ratingCount={rating.count}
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
