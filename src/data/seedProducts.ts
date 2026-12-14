import {
  BrandRecord,
  CategoryRecord,
  EditorialArticle,
  OfferNotification,
  Product,
  PromoCoupon,
  SiteContentConfig,
  StoreSettings,
} from '../types';
import { getStudioArtDataUri } from '../utils/productArt';

export const HERO_BANNER_IMAGE = '/src/assets/images/aura_luxury_hero_1797250411782.jpg';
export const EDITORIAL_JOURNAL_IMAGE =
  '/src/assets/images/aura_beauty_editorial_1797250411349.jpg';

export const BEAUTY_JOURNAL_ARTICLES: EditorialArticle[] = [
  {
    id: 'journal-evening-glow',
    categoryLabel: 'العناية بالبشرة',
    title: 'روتين المساء الهادئ لاستعادة إشراقة البشرة المجهدة',
    excerpt:
      'ثلاث خطوات مدروسة لتنظيف البشرة بعمق، تغذيتها بالنياسيناميد والهيالورونيك، وحبس الترطيب طوال الليل دون إثقال.',
    readTime: '3 دقائق قراءة',
    steps: [
      'ابدئي بغسول الأزهار اللطيف لإزالة شوائب اليوم والمكياج الخفيف مع الحفاظ على الحاجز الطبيعي للبشرة.',
      'على بشرة ما زالت ندية قليلاً، طبّقي 3 قطرات من سيروم الإشراقة اليومية بالطبطبة اللطيفة لتوحيد الملمس.',
      'اختتمي بطبقة مخملية من كريم الترطيب الهادئ الغني بالسيراميد والبانثينول لتستيقظي ببشرة ناعمة ومرتاحة.',
    ],
    recommendedProductIds: [
      'aura-floral-cleanser',
      'aura-daily-glow-serum',
      'aura-calm-moisturizer',
    ],
  },
  {
    id: 'journal-silk-hair',
    categoryLabel: 'العناية بالشعر',
    title: 'كيف تعيدين اللمعان والمرونة للشعر الجاف والتالف؟',
    excerpt:
      'دليل عملي لدمج الزيوت النباتية الخفيفة مع الترطيب الأسبوعي العميق لحماية الأطراف من الحرارة والهيشان.',
    readTime: '4 دقائق قراءة',
    steps: [
      'استخدمي ماسك الترطيب العميق للشعر مرة أسبوعياً على الأطراف لمدة 10 دقائق لتغذية الألياف بالكيراتين النباتي وزبدة الشيا.',
      'قبل التصفيف أو بعد تجفيف الشعر بالمنشفة، وزّعي قطرتين من سيروم الأرغان المغذّي على منتصف الشعر والأطراف.',
      'خلال اليوم، أضيفي رشة خفيفة من ميست إكليل الجبل والخزامى لانتعاش فوري وعطر ناعم لا يثقل الخصلات.',
    ],
    recommendedProductIds: [
      'aura-repair-hair-mask',
      'aura-argan-silk-hair-oil',
      'aura-rosemary-hair-mist',
    ],
  },
  {
    id: 'journal-signature-scent',
    categoryLabel: 'فن العطور',
    title: 'أسرار ثبات العطر النسائي الناعم من الصباح حتى المساء',
    excerpt:
      'لماذا يتغير ثبات العطر بين بشرة وأخرى؟ قواعد بسيطة لترطيب نقاط النبض ومزج الروائح بأسلوب راقٍ.',
    readTime: 'دقيقتان قراءة',
    steps: [
      'طبّقي العطر دائماً بعد ترطيب البشرة بكريم غير معطّر لتحتفظ البشرة بالنوتات الوسطى والقاعدية لساعات أطول.',
      'رشّي العطر من مسافة 15 سم على المعصمين وخلف الأذن وتجنّبي فرك المعصمين للحفاظ على تدرج الهرم العطري.',
      'اختاري عطر ندى الخزامى لانتعاش الصباح، أو عطر فانيلا المساء لحضور دافئ وراقٍ في السهرات.',
    ],
    recommendedProductIds: [
      'aura-lavender-dew',
      'aura-marble-musk',
      'aura-evening-vanilla',
    ],
  },
];

export const DEFAULT_DELIVERY_FEES: Record<string, number> = {
  'بغداد': 5000,
  'أربيل': 6000,
  'البصرة': 6000,
  'النجف الأشرف': 5500,
  'كربلاء المقدسة': 5500,
  'بابل': 5500,
  'السليمانية': 6500,
  'دهوك': 7000,
  'نينوى': 6500,
  'كركوك': 6000,
  'الأنبار': 6500,
  'ديالى': 6000,
  'واسط': 6000,
  'ذي قار': 6500,
  'ميسان': 6500,
  'المثنى': 7000,
  'القادسية': 6000,
  'صلاح الدين': 6500,
};

export const DEFAULT_THEME = {
  primaryColor: '#5B1B2E',
  primaryHoverColor: '#431220',
  secondaryColor: '#F6EAEB',
  backgroundColor: '#FAF6F2',
  accentGoldColor: '#C6A472',
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'أورا — عطور ومستحضرات تجميل وعناية يومية',
  tagline: 'دار عربية مختصة بالعطور النسائية الفاخرة ومستحضرات العناية بالبشرة والشعر والمكياج اليومي، مع توصيل سريع وآمن لجميع محافظات العراق والدفع عند الاستلام.',
  whatsappNumber: '9647700000000',
  deliveryFees: DEFAULT_DELIVERY_FEES,
  theme: { ...DEFAULT_THEME },
  socialLinks: {
    instagram: '',
    facebook: '',
    tiktok: '',
    snapchat: '',
  },
  contact: {
    phone: '+964 770 000 0000',
    email: 'hello@aura-iraq.example',
    city: 'بغداد، العراق',
    workingHours: 'يومياً من 10:00 صباحاً حتى 10:00 مساءً',
  },
  seo: {
    homeTitle: 'أورا | عطور ومستحضرات تجميل وعناية بالبشرة والشعر',
    homeDescription:
      'أورا.. روتينكِ اليومي للراحة والجمال. عطور هادئة ومستحضرات عناية بالبشرة والشعر ومكياج ناعم مع توصيل سريع لجميع محافظات العراق والدفع عند الاستلام.',
  },
};

export const DEFAULT_CATEGORIES: CategoryRecord[] = [
  {
    id: 'perfumes',
    name: 'عطور ناعمة',
    subtitle: 'عطور ناعمة بتركيز فاخر وثبات يومي',
    icon: 'spray',
    order: 0,
    isVisible: true,
  },
  {
    id: 'skincare',
    name: 'عناية بالبشرة',
    subtitle: 'سيرومات ومرطّبات لطيفة لكل أنواع البشرة',
    icon: 'droplets',
    order: 1,
    isVisible: true,
  },
  {
    id: 'haircare',
    name: 'عناية بالشعر',
    subtitle: 'زيوت نباتية وماسك تغذية عميقة للشعر',
    icon: 'wind',
    order: 2,
    isVisible: true,
  },
  {
    id: 'makeup',
    name: 'مكياج يومي',
    subtitle: 'درجات مخملية لإطلالة يومية متوازنة',
    icon: 'palette',
    order: 3,
    isVisible: true,
  },
  {
    id: 'gifts',
    name: 'مجموعات الدلال والهدايا',
    subtitle: 'بوكسات فاخرة بتغليف أنيق جاهز للإهداء',
    icon: 'gift',
    order: 4,
    isVisible: true,
  },
];

export const DEFAULT_BRANDS: BrandRecord[] = [
  {
    id: 'brand-aura',
    name: 'أورا',
    tagline: 'عطور ناعمة وبوكسات هدايا',
    specialty: 'روائح هادئة بثبات يومي',
    order: 0,
    isFeatured: true,
    isVisible: true,
  },
  {
    id: 'brand-aura-care',
    name: 'أورا كير',
    tagline: 'عناية متوازنة بالبشرة',
    specialty: 'تركيبات لطيفة خالية من القسوة',
    order: 1,
    isFeatured: true,
    isVisible: true,
  },
  {
    id: 'brand-aura-hair',
    name: 'أورا هير',
    tagline: 'تغذية وعناية بالشعر',
    specialty: 'زيوت نباتية وماسك ترطيب عميق',
    order: 2,
    isFeatured: true,
    isVisible: true,
  },
  {
    id: 'brand-aura-beauty',
    name: 'أورا بيوتي',
    tagline: 'مكياج يومي طبيعي',
    specialty: 'درجات مخملية تليق بكل إطلالة',
    order: 3,
    isFeatured: true,
    isVisible: true,
  },
];

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  heroBanners: [
    {
      id: 'hero-main',
      kicker: 'MAISON AURA',
      title: 'أورا.. فخامة الجمال الهادئ كل يوم',
      subtitle:
        'عطور نسائية راقية، ومستحضرات عناية بالبشرة والشعر ومكياج يومي بتركيبات متوازنة، مع توصيل مريح لجميع محافظات العراق والدفع عند الاستلام.',
      image: HERO_BANNER_IMAGE,
      primaryCtaLabel: 'اكتشفي التشكيلة',
      primaryCtaFilter: 'all',
      secondaryCtaLabel: 'بوكسات الهدايا',
      secondaryCtaFilter: 'gifts',
      isVisible: true,
      order: 0,
    },
  ],
  promoBanners: [],
  featuredSections: {
    showCategories: true,
    showOffersStrip: true,
    showBestSellers: true,
    showBrands: true,
    showCuratedEdits: true,
    showBeautyJournal: true,
    showReviewsSpotlight: true,
    showFullCatalog: true,
  },
  infoPages: {
    about: {
      kicker: 'THE HOUSE OF AURA',
      title: 'قصة أورا وفلسفة الجمال الهادئ',
      intro:
        'ولدت «أورا» لتعيد تعريف العناية اليومية بوصفها لحظة هدوء وثقة، بعيداً عن التعقيد والمبالغة.',
      sections: [
        {
          heading: 'تركيبات مختارة بعناية وشفافية كاملة',
          body: 'نختار كل عطر ومستحضر عناية بالبشرة والشعر ومكياج يومي بناءً على نقاء المكونات ولطفها على البشرة الحساسة، مع توضيح كامل للمكونات الفعالة وطريقة الاستخدام وتاريخ الصلاحية.',
        },
        {
          heading: 'تجربة تسوق راقية تليق بكِ في العراق',
          body: 'من لحظة تصفح المنتجات وحتى استلام الطلب بتغليف أنيق عند باب منزلكِ، نحرص على تجربة واضحة وسريعة بالدينار العراقي والدفع عند الاستلام.',
        },
      ],
    },
    shipping: {
      kicker: 'DELIVERY & CARE',
      title: 'الشحن والتوصيل لجميع محافظات العراق',
      intro:
        'نصل إلى جميع المحافظات العراقية بتغليف محمي يحفظ العطور ومستحضرات العناية من الحرارة والصدمات.',
      sections: [
        {
          heading: 'مدة التوصيل المتوقعة',
          body: 'داخل بغداد خلال 24 إلى 48 ساعة عمل، وللمحافظات الأخرى خلال 2 إلى 4 أيام عمل، مع تأكيد فوري للطلب عبر واتساب.',
        },
        {
          heading: 'رسوم التوصيل والدفع عند الاستلام',
          body: 'تظهر كلفة التوصيل بوضوح عند اختيار محافظتكِ في حقيبة التسوق، مع إمكانية الدفع نقداً عند الاستلام بكل أمان وراحة بال.',
        },
      ],
    },
    returns: {
      kicker: 'PEACE OF MIND',
      title: 'سياسة الاستبدال والاسترجاع',
      intro: 'ثقتكِ في كل قطعة تطلبينها من أورا أولوية دائمة لدينا.',
      sections: [
        {
          heading: 'شروط الاستبدال السريع',
          body: 'يمكنكِ طلب استبدال أي منتج خلال 3 أيام من الاستلام في حال وجود أي تلف أثناء الشحن أو خطأ في الصنف أو الدرجة، بشرط بقاء المنتج مغلقاً وبحالته الأصلية.',
        },
        {
          heading: 'طريقة تقديم الطلب',
          body: 'تواصلي معنا مباشرة عبر واتساب مع ذكر رقم الطلب (#AU-...) وسيقوم فريق خدمة العميلات بمعالجة طلبكِ بأسرع وقت ممكن.',
        },
      ],
    },
    faq: {
      kicker: 'QUESTIONS & ANSWERS',
      title: 'الأسئلة الشائعة',
      intro: 'إجابات سريعة على أكثر الأسئلة التي تصلنا من عميلات أورا.',
      sections: [
        {
          heading: 'هل أحتاج لإنشاء حساب لإتمام الطلب؟',
          body: 'لا على الإطلاق. التسوق في أورا متاح مباشرة كضيفة دون الحاجة للتسجيل أو إنشاء حساب أو كلمة مرور — فقط أدخلي بيانات التوصيل عند إتمام الطلب.',
        },
        {
          heading: 'كيف أتابع حالة طلبي بعد إرساله؟',
          body: 'يمكنكِ متابعة حالة طلبكِ مباشرة من صفحة «تتبع الطلب» بإدخال رقم الطلب المرجعي ورقم الهاتف المستخدم عند الطلب، أو عبر زر المتابعة المباشرة على واتساب.',
        },
        {
          heading: 'هل المنتجات مناسبة للبشرة الحساسة؟',
          body: 'نوضح في صفحة كل منتج نوع البشرة أو الشعر المناسب له والمكونات الأساسية، كما يمكنكِ استخدام الفلاتر المتقدمة للبحث حسب نوع بشرتكِ واحتياجكِ بدقة.',
        },
      ],
    },
    privacy: {
      kicker: 'PRIVACY & TRUST',
      title: 'الخصوصية وأمان بياناتكِ',
      intro:
        'نحترم خصوصيتكِ ونستخدم بيانات التوصيل فقط لتجهيز طلبكِ والتواصل معكِ بخصوص الشحن دون إنشاء أي حسابات عملاء.',
      sections: [
        {
          heading: 'استخدام محدود لبيانات الطلب فقط',
          body: 'تُحفظ بيانات الاسم والهاتف والعنوان ضمن سجل الطلب لأغراض التوصيل وخدمة العميلات فقط، ولا يُنشأ أي حساب عميل ولا تتم مشاركتها مع أي أطراف خارجية.',
        },
        {
          heading: 'أمان المنصة والوصول الإداري',
          body: 'تطبق المنصة معايير حماية صارمة وتنقية للمدخلات وحماية حصرية للوحة الإدارة بتشفير حديث وقفل تلقائي لمنع أي وصول غير مصرح به.',
        },
      ],
    },
  },
};

export const DEFAULT_COUPONS: PromoCoupon[] = [
  {
    code: 'WELCOME10',
    discountRate: 0.1,
    label: 'خصم ترحيبي 10%',
    isActive: true,
    expiresAt: '2027-12-31',
  },
  {
    code: 'AURA15',
    discountRate: 0.15,
    minSubtotal: 100000,
    label: 'خصم 15% للطلبات فوق 100,000 د.ع',
    isActive: true,
    expiresAt: '2027-12-31',
  },
];

export const BRAND_SHOWCASE: {
  name: string;
  tagline: string;
  specialty: string;
}[] = DEFAULT_BRANDS.map((b) => ({
  name: b.name,
  tagline: b.tagline,
  specialty: b.specialty,
}));

export const STORE_NOTIFICATIONS: OfferNotification[] = [
  {
    id: 'offer-welcome10',
    title: 'أهلاً بكِ في أورا.. هدية 10% لطلبكِ الأول',
    description:
      'لأن بدايتكِ معنا تعني لنا الكثير، استخدمي رمز WELCOME10 في السلة واحصلي على خصم 10% على أي منتج تحبينه.',
    code: 'WELCOME10',
    dateLabel: 'متاح دائماً',
  },
  {
    id: 'offer-aura15',
    title: 'تغليف هدايا ناعم + خصم 15% مع AURA15',
    description:
      'إذا كان طلبكِ فوق 100,000 د.ع، استخدمي رمز AURA15 واستمتعي بخصم 15% مع تغليف أورا الهادئ مجاناً.',
    code: 'AURA15',
    dateLabel: 'عرض الأسبوع',
  },
  {
    id: 'offer-delivery',
    title: 'توصيل مريح لباب بيتكِ في كل العراق',
    description:
      'اطلبي بكل راحة بال وادفعي عند الاستلام، مع تغليف آمن يحافظ على عطوركِ ومستحضراتكِ طوال الطريق.',
    dateLabel: 'من أورا لكِ',
  },
];

export const SEED_PRODUCTS: Product[] = [
  // 1. عطور ناعمة (Soft Perfumes)
  {
    id: 'aura-lavender-dew',
    sku: 'AU-PF-001',
    name: 'عطر ندى الخزامى',
    brand: 'أورا',
    category: 'perfumes',
    price: 92000,
    oldPrice: 108000,
    images: [
      '/src/assets/images/aura_perfume_lavender_1797168151892.jpg',
      getStudioArtDataUri('notes-calm-card'),
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'عطر هادئ يشبه صباحاً مريحاً بعد يوم طويل؛ يبدأ بلمسة خزامى طبيعي ناعم مع البرغموت ويستقر على مسك أبيض دافئ يرافقكِ بلطف من دون أن يكون ثقيلاً أو مزعجاً.',
    variants: [
      { label: '50 مل', priceDelta: 0 },
      { label: '100 مل', priceDelta: 32000 },
    ],
    detailsType: 'notes',
    fragranceNotes: {
      top: 'الخزامى الطازج، البرغموت الناعم، قطرات الكمثرى',
      heart: 'الياسمين الأبيض، زهرة القطن، السوسن الهادئ',
      base: 'المسك الأبيض، خشب الأرز، فانيلا خفيفة',
    },
    usageMethod:
      'رشّيه على نقاط النبض (المعصمين وخلف الأذن والرقبة) من مسافة 15 سم دون فرك.',
    auraTip:
      'رشّيه على معصميكِ وخلف الأذن مباشرة بعد ترطيب بشرتكِ بكريم غير معطّر، وستلاحظين كيف يبقى أثره الناعم لساعات أطول.',
    skinTypes: ['جميع أنواع البشرة', 'بشرة حساسة'],
    concerns: ['ثبات يومي'],
    stockQuantity: 18,
    expiryDate: '2028-06-30',
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
  {
    id: 'aura-marble-musk',
    sku: 'AU-PF-002',
    name: 'عطر مسك الرخام',
    brand: 'أورا',
    category: 'perfumes',
    price: 105000,
    images: [
      '/src/assets/images/perfume_royal_iris_1797158142892.jpg',
      getStudioArtDataUri('notes-calm-card'),
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'رائحة نظيفة ومريحة تذكّركِ بنعومة القطن والبودرة الراقية. مثالي للعمل والجامعة ولكل يوم تريدين فيه حضوراً أنيقاً وهادئاً يشبهكِ.',
    variants: [
      { label: '50 مل', priceDelta: 0 },
      { label: '100 مل', priceDelta: 35000 },
    ],
    detailsType: 'notes',
    fragranceNotes: {
      top: 'الشاي الأبيض، زهر اللوز، نسيم اليوسفي',
      heart: 'السوسن البودري، الفاوانيا البيضاء، المسك الصافي',
      base: 'خشب الصندل الكريمي، الكشمير، عنبر أبيض ناعم',
    },
    usageMethod:
      'مثالي للرش على نقاط النبض والملابس القطنية لإحساس نظافة يدوم طوال الدوام.',
    auraTip:
      'رشة خفيفة واحدة على ياقة ملابسكِ أو شالكِ تمنحكِ هالة نظافة ناعمة طوال اليوم من دون مبالغة.',
    skinTypes: ['جميع أنواع البشرة'],
    concerns: ['ثبات يومي'],
    stockQuantity: 14,
    expiryDate: '2028-09-15',
    isBestseller: true,
    inStock: true,
    isNew: false,
    isGiftSuitable: true,
  },
  {
    id: 'aura-evening-vanilla',
    sku: 'AU-PF-003',
    name: 'عطر فانيلا المساء',
    brand: 'أورا',
    category: 'perfumes',
    price: 88000,
    images: [
      '/src/assets/images/perfume_amber_rose_1797158143194.jpg',
      getStudioArtDataUri('notes-calm-card'),
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'فانيلا دافئة وغير سكرية، ممزوجة مع بتلات الورد الناعم ولمسة تونكا هادئة. رفيقكِ المثالي لأمسيات الشتاء وجلسات القهوة الهادئة مع صديقاتكِ.',
    variants: [
      { label: '50 مل', priceDelta: 0 },
      { label: '100 مل', priceDelta: 30000 },
    ],
    detailsType: 'notes',
    fragranceNotes: {
      top: 'زهر البرتقال، اللوز المحمّص، الفلفل الوردي الخفيف',
      heart: 'الورد الدمشقي، حبوب التونكا، الكراميل الهادئ',
      base: 'فانيلا مدغشقر، العنبر الدافئ، المسك المخملي',
    },
    usageMethod:
      'رشتان خلف الأذن وعلى المعصمين في المساء لثبات دافئ يرافقكِ لساعات.',
    auraTip:
      'لا تفركي معصميكِ بعد الرش حتى لا تتغيّر نوتات الفانيلا الدافئة؛ اتركيه يجف بهدوء على بشرتكِ.',
    skinTypes: ['جميع أنواع البشرة'],
    concerns: ['ثبات يومي'],
    stockQuantity: 9,
    expiryDate: '2028-03-20',
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },

  // 2. عناية بالبشرة (Skincare)
  {
    id: 'aura-daily-glow-serum',
    sku: 'AU-SK-001',
    name: 'سيروم الإشراقة اليومية',
    brand: 'أورا كير',
    category: 'skincare',
    price: 58000,
    oldPrice: 68000,
    images: [
      '/src/assets/images/aura_skincare_serum_1797168152696.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'سيروم خفيف تمتصّه البشرة خلال ثوانٍ من دون أي لزوجة. يمنح وجهكِ نضارة صافية ويوحّد الملمس تدريجياً ليبدو روتينكِ الصباحي أبسط وأجمل.',
    variants: [
      { label: '30 مل', priceDelta: 0 },
      { label: '50 مل', priceDelta: 22000 },
    ],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'النياسيناميد (5%) لتوحيد اللون وتنعيم المسام بلطف',
      second: 'حمض الهيالورونيك لترطيب عميق وامتلاء صحي',
      third: 'خلاصة البابونج لتهدئة البشرة الحساسة ومنحها راحة',
    },
    usageMethod:
      'ضعي 3 قطرات على بشرة نظيفة ورطبة قليلاً صباحاً ومساءً، ووزّعيه بالطبطبة اللطيفة قبل المرطّب.',
    auraTip:
      'أفضل وقت لتطبيقه هو بعد غسل وجهكِ مباشرة وبشرتكِ ما زالت ندية قليلاً؛ هكذا يحبس الترطيب بشكل مضاعف.',
    skinTypes: ['جميع أنواع البشرة', 'بشرة مختلطة', 'بشرة دهنية', 'بشرة حساسة'],
    concerns: ['إشراقة وتوحيد اللون', 'ترطيب عميق'],
    stockQuantity: 22,
    expiryDate: '2027-07-15',
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: false,
  },
  {
    id: 'aura-calm-moisturizer',
    sku: 'AU-SK-002',
    name: 'كريم الترطيب الهادئ',
    brand: 'أورا كير',
    category: 'skincare',
    price: 49000,
    images: [
      '/src/assets/images/skincare_botanical_serum_1797158143946.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'مرطّب بقوام سحابي ناعم يهدّئ البشرة المجهدة ويعيد لها راحتها من أول استخدام. خالٍ من العطور القوية ومناسب جداً للبشرة الجافة والمختلطة والحساسة.',
    variants: [
      { label: '50 مل', priceDelta: 0 },
      { label: '100 مل', priceDelta: 24000 },
    ],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'السيراميد النباتي لدعم حاجز البشرة وحمايتها',
      second: 'البانثينول (فيتامين B5) لتهدئة الجفاف والاحمرار',
      third: 'السكوالان الخفيف لنعومة مخملية بلا لمعان دهني',
    },
    usageMethod:
      'خذي كمية بحجم حبة اللوز ودلّكيها بلطف على الوجه والرقبة كخطوة أخيرة في روتينكِ المسائي أو قبل واقي الشمس.',
    auraTip:
      'إذا شعرتِ بجفاف في الجو، ضعي طبقة إضافية خفيفة قبل النوم كقناع ليلي وستستيقظين ببشرة ناعمة ومرتاحة.',
    skinTypes: ['بشرة جافة', 'بشرة حساسة', 'بشرة مختلطة'],
    concerns: ['ترطيب عميق', 'تهدئة البشرة'],
    stockQuantity: 4,
    expiryDate: '2027-02-10',
    isBestseller: true,
    inStock: true,
    isNew: false,
    isGiftSuitable: false,
  },
  {
    id: 'aura-floral-cleanser',
    sku: 'AU-SK-003',
    name: 'غسول الأزهار اللطيف',
    brand: 'أورا كير',
    category: 'skincare',
    price: 34000,
    images: [
      '/src/assets/images/aura_cleanser_bottle_1797182594786.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'غسول يومي برغوة حريرية خفيفة ينظّف البشرة من آثار اليوم والمكياج الخفيف من دون أن يترك ذلك الإحساس المزعج بالشدّ أو الجفاف.',
    variants: [{ label: '150 مل', priceDelta: 0 }],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'ماء الورد المقطّر لانتعاش فوري وتنظيف لطيف',
      second: 'الغليسيرين النباتي للحفاظ على رطوبة البشرة الطبيعية',
      third: 'مستخلص الشوفان المهدّئ للبشرة المتعبة',
    },
    usageMethod:
      'دلّكي ضغطة واحدة على بشرة مبللة بماء فاتر لمدة 30 ثانية بحركات دائرية ناعمة ثم اشطفيه بلطف.',
    auraTip:
      'استخدمي ماءً فاتراً وليس ساخناً أثناء غسل وجهكِ، وجفّفي بشرتكِ بالطبطبة بمنشفة ناعمة لتحافظي على هدوئها.',
    skinTypes: ['جميع أنواع البشرة', 'بشرة حساسة', 'بشرة جافة'],
    concerns: ['تهدئة البشرة', 'ترطيب عميق'],
    stockQuantity: 16,
    expiryDate: '2027-05-25',
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: false,
  },

  // 3. عناية بالشعر (Haircare)
  {
    id: 'aura-argan-hair-serum',
    sku: 'AU-HR-001',
    name: 'سيروم الأرغان المغذّي للشعر',
    brand: 'أورا هير',
    category: 'haircare',
    price: 46000,
    oldPrice: 54000,
    images: [
      '/src/assets/images/aura_haircare_oil_1797182597487.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'سيروم خفيف بقطرات زيت الأرغان النقي وبذور الكتان يمنح أطراف شعركِ لمعاناً صحياً ويحميها من حرارة التصفيف والهيشان من دون أي ملمس دهني ثقيل.',
    variants: [
      { label: '50 مل', priceDelta: 0 },
      { label: '100 مل', priceDelta: 22000 },
    ],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'زيت الأرغان المغربي البارد لتغذية الأطراف المتقصفة',
      second: 'فيتامين E لحماية الشعرة من حرارة المجفّف والجفاف',
      third: 'السكوالان النباتي الخفيف للمعان حريري فوري',
    },
    usageMethod:
      'وزّعي قطرتين إلى ثلاث قطرات بين راحتي يديكِ ومرّريها على منتصف وأطراف الشعر الرطب أو الجاف.',
    auraTip:
      'ابدئي دائماً بكمية صغيرة جداً على الأطراف أولاً؛ قطرتان تكفيان للشعر المتوسط لتعطي لمعة نظيفة بلا تثقيل.',
    skinTypes: ['شعر جاف وتالف', 'جميع أنواع الشعر'],
    concerns: ['تنعيم ولمعان', 'تقوية وتكثيف'],
    stockQuantity: 19,
    expiryDate: '2027-11-20',
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
  {
    id: 'aura-silky-hair-mask',
    sku: 'AU-HR-002',
    name: 'ماسك الترطيب العميق للشعر',
    brand: 'أورا هير',
    category: 'haircare',
    price: 52000,
    images: [
      '/src/assets/images/aura_haircare_mask_1797182595752.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'ماسك كريمي غني يعيد الحيوية والنعومة للشعر المجهد من الصبغة أو الحرارة؛ يسهل تمشيط الشعر فوراً ويتركه حريرياً ومرطّباً طوال الأسبوع.',
    variants: [{ label: '250 مل', priceDelta: 0 }],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'زبدة الشيا الخام لإعادة بناء نعومة الألياف الجافة',
      second: 'بروتين الحرير النباتي لتقليل التكسر والتشابك',
      third: 'البانثينول (B5) لترطيب عميق ومرونة واضحة',
    },
    usageMethod:
      'بعد الشامبو، وزّعي كمية مناسبة على أطراف الشعر المبلل واتركيه من 7 إلى 10 دقائق ثم اشطفيه بماء فاتر.',
    auraTip:
      'لنتيجة مضاعفة مرة أسبوعياً، لُفّي شعركِ بمنشفة دافئة أثناء وضع الماسك لتتفتح المسام ويمتص التغذية بعمق.',
    skinTypes: ['شعر جاف وتالف', 'جميع أنواع الشعر'],
    concerns: ['ترطيب عميق', 'تنعيم ولمعان'],
    stockQuantity: 12,
    expiryDate: '2027-04-30',
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: false,
  },
  {
    id: 'aura-rosemary-hair-mist',
    sku: 'AU-HR-003',
    name: 'ميست إكليل الجبل والخزامى للشعر',
    brand: 'أورا هير',
    category: 'haircare',
    price: 38000,
    images: [
      '/src/assets/images/aura_haircare_mist_1797182615754.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'رذاذ نباتي خالٍ من الكحول المجفّف، ينعش فروة الرأس ويعطّر خصلات الشعر برائحة عشبية هادئة مع دعم حيوية الجذور وتقليل النفشة اليومية.',
    variants: [{ label: '100 مل', priceDelta: 0 }],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'مقطّر إكليل الجبل الطبيعي لتنشيط حيوية الفروة',
      second: 'ماء الخزامى الهادئ لعطر ناعم يدوم دون تجفيف',
      third: 'البيوتين الخفيف لدعم قوة ولمعان الشعرة',
    },
    usageMethod:
      'رشّيه على الجذور النظيفة مع تدليك خفيف بأطراف الأصابع، أو على طول الشعر لإنتعاش وعطر لطيف.',
    auraTip:
      'احتفظي به في حقيبتكِ اليومية؛ رشة سريعة بعد الخروج تمنح شعركِ رائحة نظافة هادئة ولمعة مرتّبة.',
    skinTypes: ['جميع أنواع الشعر', 'شعر دهني وخفيف'],
    concerns: ['تقوية وتكثيف', 'ثبات يومي'],
    stockQuantity: 5,
    expiryDate: '2027-01-25',
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },

  // 4. مكياج يومي (Everyday Makeup)
  {
    id: 'aura-velvet-lip-tint',
    sku: 'AU-MK-001',
    name: 'تنت الشفاه المخملي',
    brand: 'أورا بيوتي',
    category: 'makeup',
    price: 28000,
    oldPrice: 34000,
    images: [
      '/src/assets/images/aura_makeup_tint_1797168154142.jpg',
      getStudioArtDataUri('swatch-velvet-tint'),
    ],
    description:
      'تنت شفاه خفيف بتركيبة مخملية مرطّبة يعطيكِ لوناً طبيعياً يشبه تورّد الشفاه الصادق. لا يسبّب جفافاً ويبقى ثابتاً بلطف طوال الدوام.',
    variants: [
      { label: 'ورد الخزامى', colorHex: '#B56576' },
      { label: 'توتي هادئ', colorHex: '#9A5B7A' },
      { label: 'خوخ دافئ', colorHex: '#D89A8E' },
      { label: 'خشب الورد', colorHex: '#C97C86' },
    ],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'زيت الجوجوبا النقي لنعومة مستمرة بلا تشقق',
      second: 'زبدة الشيا الخفيفة لراحة الشفاه طوال اليوم',
      third: 'فيتامين E لحماية لون الشفاه الطبيعي',
    },
    usageMethod:
      'ضعي نقطتين في منتصف الشفاه وادمجيهما بأطراف أصابعكِ لإطلالة ناعمة، أو مرّريه بالكامل للون أوضح.',
    auraTip:
      'ضعي لمسة صغيرة جداً منه على وجنتيكِ وادمجيه سريعاً لتحصلي على تناغم طبيعي ومشرق في دقيقة واحدة.',
    skinTypes: ['جميع أنواع البشرة', 'بشرة جافة'],
    concerns: ['إطلالة طبيعية', 'ثبات يومي'],
    stockQuantity: 27,
    expiryDate: '2027-10-15',
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
  {
    id: 'aura-soft-blush',
    sku: 'AU-MK-002',
    name: 'بلاشر ناعم بلمسة حريرية',
    brand: 'أورا بيوتي',
    category: 'makeup',
    price: 35000,
    images: [
      '/src/assets/images/makeup_velvet_lipstick_1797158142259.jpg',
      getStudioArtDataUri('swatch-velvet-tint'),
    ],
    description:
      'بلاشر كريمي-بودري يندمج مع البشرة بسهولة تامة كأنه إشراقة طبيعية من الداخل، بدرجات هادئة تليق بكل ألوان البشرة ومن دون تكتل.',
    variants: [
      { label: 'وردي ناعم', colorHex: '#D79CA7' },
      { label: 'مشمشي هادئ', colorHex: '#DDA58E' },
      { label: 'بنفسجي دافئ', colorHex: '#B88EB5' },
    ],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'السكوالان النباتي لدمج سلس فوق البشرة أو الفاونديشن',
      second: 'بودرة الحرير الدقيقة لملمس ناعم غير لامع',
      third: 'زيت اللوز الحلو للمسة صحية مريحة',
    },
    usageMethod:
      'ربّتي بفرشاة ناعمة أو بأطراف أصابعكِ على أعلى الخدين واسحبي اللون قليلاً نحو الصدغين.',
    auraTip:
      'لإطلالة مشرقة ومريحة، ضعي لمسة خفيفة جداً على جسر الأنف أيضاً وستبدين وكأنكِ استيقظتِ للتو بنشاط.',
    skinTypes: ['جميع أنواع البشرة', 'بشرة مختلطة', 'بشرة دهنية'],
    concerns: ['إطلالة طبيعية', 'ثبات يومي'],
    stockQuantity: 15,
    expiryDate: '2028-01-10',
    isBestseller: false,
    inStock: true,
    isNew: false,
    isGiftSuitable: true,
  },
  {
    id: 'aura-natural-mascara',
    sku: 'AU-MK-003',
    name: 'ماسكارا طبيعية للرموش',
    brand: 'أورا بيوتي',
    category: 'makeup',
    price: 31000,
    images: [
      '/src/assets/images/aura_mascara_tube_1797182594974.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'ماسكارا يومية ترفع الرموش وتفرّقها بنعومة من دون تكتّل أو ثقل على الجفن، وتُزال بسهولة في نهاية اليوم من دون أن تؤذي رموشكِ.',
    variants: [
      { label: 'أسود ناعم', colorHex: '#2D2338' },
      { label: 'بني طبيعي', colorHex: '#6E5247' },
    ],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'زيت الخروع المغذّي لدعم مرونة الرموش',
      second: 'البانثينول لتقوية الشعرة وحمايتها من التكسر',
      third: 'شمع الأرز الطبيعي لثبات خفيف بلا تلطّخ',
    },
    usageMethod:
      'مرّري الفرشاة من جذور الرموش للأعلى بحركة متعرجة خفيفة؛ طبقة واحدة تكفي ليومكِ وطبقتان لمسائكِ.',
    auraTip:
      'لا تضخّي الفرشاة داخل العبوة كثيراً حتى لا يدخل الهواء وتبقى تركيبتها ناعمة ورطبة لفترة أطول.',
    skinTypes: ['جميع أنواع البشرة', 'بشرة حساسة'],
    concerns: ['إطلالة طبيعية', 'تقوية وتكثيف'],
    stockQuantity: 11,
    expiryDate: '2027-06-18',
    isBestseller: false,
    inStock: true,
    isNew: false,
    isGiftSuitable: false,
  },

  // 5. مجموعات الدلال والهدايا (Self-Care & Gift Sets)
  {
    id: 'aura-evening-relax-box',
    sku: 'AU-GF-001',
    name: 'بوكس الاسترخاء المسائي',
    brand: 'أورا',
    category: 'gifts',
    price: 145000,
    oldPrice: 168000,
    images: [
      '/src/assets/images/aura_gift_box_1797168152832.jpg',
      '/src/assets/images/aura_perfume_lavender_1797168151892.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'صندوق هادئ صمّمناه ليكون هديتكِ الأجمل لنفسكِ أو لصديقتكِ المقربة؛ يجمع عطر ندى الخزامى 50 مل مع شمعة خزفية برائحة القطن والخزامى وكريم الترطيب الهادئ داخل علبة كتان فاخرة.',
    variants: [
      { label: 'البوكس الكامل', priceDelta: 0 },
      { label: 'البوكس + بطاقة إهداء مكتوبة بخط ناعم', priceDelta: 5000 },
    ],
    detailsType: 'notes',
    fragranceNotes: {
      top: 'الخزامى الطبيعي، البرغموت، نسيم القطن النظيف',
      heart: 'زهر البابونج، الياسمين الأبيض، السوسن',
      base: 'المسك الأبيض، الفانيلا الدافئة، خشب الصندل',
    },
    usageMethod:
      'يُقدّم جاهزاً بتغليف أورا الكتاني مع إمكانية إضافة رسالة إهداء خاصة في ملاحظات الطلب.',
    auraTip:
      'أشعلي الشمعة لمدة نصف ساعة قبل النوم مع رشة خفيفة من العطر على وسادتكِ لتحوّلي غرفتكِ إلى مساحة هدوء حقيقية.',
    skinTypes: ['جميع أنواع البشرة', 'بشرة حساسة'],
    concerns: ['تهدئة البشرة', 'ثبات يومي'],
    stockQuantity: 8,
    expiryDate: '2028-04-01',
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
  {
    id: 'aura-perfume-care-set',
    sku: 'AU-GF-002',
    name: 'مجموعة عطر وعناية يومية',
    brand: 'أورا',
    category: 'gifts',
    price: 135000,
    images: [
      '/src/assets/images/giftset_royal_coffret_1797158141848.jpg',
      '/src/assets/images/aura_skincare_serum_1797168152696.jpg',
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'ثنائي متناغم يختصر روتينكِ اليومي في علبة أنيقة: عطر مسك الرخام 50 مل وسيروم الإشراقة اليومية 30 مل، مع تغليف أورا الهادئ الجاهز للتقديم مباشرة.',
    variants: [
      { label: 'المجموعة الأساسية', priceDelta: 0 },
      { label: 'المجموعة + بطاقة إهداء خاصة', priceDelta: 5000 },
    ],
    detailsType: 'notes',
    fragranceNotes: {
      top: 'الشاي الأبيض، زهر اللوز، انتعاش الحمضيات الهادئة',
      heart: 'السوسن البودري، الفاوانيا، المسك النقي',
      base: 'الكشمير الدافئ، خشب الصندل، العنبر الأبيض',
    },
    usageMethod:
      'مثالية كهدية راقية للمناسبات والأعياد مع تغليف أورا المبطّن لحماية العبوات الزجاجية.',
    auraTip:
      'اختيار آمن ومضمون كهدية لأن رائحته نظيفة ومناسبة لكل الأذواق، كما أن السيروم يلائم جميع أنواع البشرة.',
    skinTypes: ['جميع أنواع البشرة'],
    concerns: ['إشراقة وتوحيد اللون', 'ثبات يومي'],
    stockQuantity: 10,
    expiryDate: '2027-12-01',
    isBestseller: true,
    inStock: true,
    isNew: false,
    isGiftSuitable: true,
  },
  {
    id: 'aura-morning-glow-box',
    sku: 'AU-GF-003',
    name: 'صندوق إشراقة الصباح',
    brand: 'أورا',
    category: 'gifts',
    price: 118000,
    oldPrice: 132000,
    images: [
      '/src/assets/images/hero_luxury_beauty_1797158142511.jpg',
      '/src/assets/images/aura_makeup_tint_1797168154142.jpg',
      '/src/assets/images/aura_cleanser_bottle_1797182594786.jpg',
    ],
    description:
      'كل ما تحتاجينه لصباح سريع ومرتّب في علبة واحدة: غسول الأزهار اللطيف، كريم الترطيب الهادئ، وتنت الشفاه المخملي بدرجة ورد الخزامى.',
    variants: [
      { label: 'درجة ورد الخزامى', colorHex: '#B56576', priceDelta: 0 },
      { label: 'درجة خوخ دافئ', colorHex: '#D89A8E', priceDelta: 0 },
    ],
    detailsType: 'ingredients',
    keyIngredients: {
      first: 'ماء الورد المقطّر لتنظيف صباحي منعش',
      second: 'السيراميد والبانثينول لترطيب مريح طوال اليوم',
      third: 'زيت الجوجوبا للشفاه لإطلالة ناعمة وطبيعية',
    },
    usageMethod:
      'ابدئي بالغسول، ثم طبقة خفيفة من الكريم المرطّب، واختمي بلمسة من التنت لتكوني جاهزة خلال ثلاث دقائق.',
    auraTip:
      'احتفظي بهذا الصندوق مرتّباً على طاولة التسريحة؛ وجود خطواتكِ الثلاث معاً يسهّل عليكِ الالتزام بروتينكِ كل صباح.',
    skinTypes: ['جميع أنواع البشرة', 'بشرة جافة', 'بشرة حساسة'],
    concerns: ['ترطيب عميق', 'إطلالة طبيعية'],
    stockQuantity: 7,
    expiryDate: '2027-09-01',
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
];
