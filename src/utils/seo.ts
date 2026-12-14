import { AppView, Product, ProductReview, StoreSettings } from '../types';
import { getProductRatingStats } from './storeLogic';

const PRODUCT_JSONLD_ID = 'aura-product-jsonld';
const DEFAULT_FAVICON_HREF = '/logo.png';

const VIEW_META: Record<AppView, { title: string; description: string }> = {
  home: {
    title: 'أورا | عطور ومستحضرات تجميل وعناية بالبشرة والشعر',
    description:
      'أورا.. روتينكِ اليومي للراحة والجمال. عطور هادئة ومستحضرات عناية بالبشرة والشعر ومكياج ناعم مع توصيل سريع لجميع محافظات العراق والدفع عند الاستلام.',
  },
  explore: {
    title: 'تصفح المنتجات والبحث الذكي | أورا',
    description:
      'ابحثي وفلترِي مستحضرات العناية بالبشرة والشعر والعطور والمكياج حسب الماركة ونوع البشرة والسعر في متجر أورا.',
  },
  wishlist: {
    title: 'المفضلة | أورا',
    description: 'قائمة منتجاتكِ المفضلة من العطور ومستحضرات العناية والتجميل في متجر أورا.',
  },
  cart: {
    title: 'سلة التسوق وإتمام الطلب | أورا',
    description:
      'أتمّي طلبكِ بسهولة دون الحاجة للتسجيل مع الدفع عند الاستلام وتوصيل لجميع محافظات العراق.',
  },
  'track-order': {
    title: 'تتبع الطلب | أورا',
    description: 'تابعي حالة طلبكِ من متجر أورا بسهولة باستخدام رقم الطلب المرجعي ورقم الهاتف دون الحاجة لحساب.',
  },
  admin: {
    title: 'لوحة الإدارة | أورا',
    description: 'إدارة منتجات وطلبات ومخزون متجر أورا.',
  },
};

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

export function syncPageSeo(
  activeView: AppView,
  settings: StoreSettings,
  selectedProduct: Product | null,
  reviews: ProductReview[]
): void {
  if (typeof document === 'undefined') return;

  const storeName = settings.storeName || 'أورا';

  const homeTitle = settings.seo?.homeTitle?.trim() || VIEW_META.home.title.replace('أورا', storeName);
  const homeDesc = settings.seo?.homeDescription?.trim() || VIEW_META.home.description;

  const baseTitle = selectedProduct
    ? `${selectedProduct.name} — ${selectedProduct.brand} | ${storeName}`
    : activeView === 'home'
      ? homeTitle
      : VIEW_META[activeView].title.replace('أورا', storeName);

  const baseDesc = selectedProduct
    ? selectedProduct.description.slice(0, 160)
    : activeView === 'home'
      ? homeDesc
      : VIEW_META[activeView].description;

  document.title = baseTitle;
  setMetaContent('meta[name="description"]', baseDesc);
  setMetaContent('meta[property="og:title"]', baseTitle);
  setMetaContent('meta[property="og:description"]', baseDesc);
  setMetaContent('meta[name="twitter:title"]', baseTitle);
  setMetaContent('meta[name="twitter:description"]', baseDesc);

  // Sync dynamic favicon if customized in Admin Settings
  const faviconHref = settings.favicon?.trim() || DEFAULT_FAVICON_HREF;
  let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!iconLink) {
    iconLink = document.createElement('link');
    iconLink.setAttribute('rel', 'icon');
    document.head.appendChild(iconLink);
  }
  if (iconLink.getAttribute('href') !== faviconHref) {
    iconLink.setAttribute('href', faviconHref);
  }

  const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
  setMetaContent('meta[property="og:url"]', canonicalUrl);

  // Sync dynamic Product JSON-LD when viewing a product; remove when closed
  const existing = document.getElementById(PRODUCT_JSONLD_ID);
  if (!selectedProduct) {
    if (existing) existing.remove();
    return;
  }

  const ratingStats = getProductRatingStats(selectedProduct.id, reviews);
  const imageUrl = selectedProduct.images[0]?.startsWith('http')
    ? selectedProduct.images[0]
    : `${window.location.origin}${selectedProduct.images[0] ?? '/logo.png'}`;

  const productSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: selectedProduct.name,
    description: selectedProduct.description,
    image: imageUrl,
    sku: selectedProduct.sku ?? selectedProduct.id,
    brand: {
      '@type': 'Brand',
      name: selectedProduct.brand,
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'IQD',
      price: selectedProduct.price,
      availability:
        selectedProduct.inStock && (selectedProduct.stockQuantity ?? 1) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      url: canonicalUrl,
    },
  };

  // Only emit aggregateRating when real customer reviews exist (zero fake ratings)
  if (ratingStats.count > 0) {
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: ratingStats.average,
      reviewCount: ratingStats.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  const scriptEl =
    existing instanceof HTMLScriptElement
      ? existing
      : document.createElement('script');
  scriptEl.id = PRODUCT_JSONLD_ID;
  scriptEl.type = 'application/ld+json';
  scriptEl.textContent = JSON.stringify(productSchema);
  if (!existing) {
    document.head.appendChild(scriptEl);
  }
}
