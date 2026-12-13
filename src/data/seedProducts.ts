import { OfferNotification, Product, StoreSettings } from '../types';
import { getStudioArtDataUri } from '../utils/productArt';

export const HERO_BANNER_IMAGE = '/src/assets/images/aura_hero_marble_1797168151052.jpg';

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

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'أورا — عطور ومستحضرات تجميل وعناية يومية',
  whatsappNumber: '9647700000000',
  deliveryFees: DEFAULT_DELIVERY_FEES,
};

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
    auraTip:
      'رشّيه على معصميكِ وخلف الأذن مباشرة بعد ترطيب بشرتكِ بكريم غير معطّر، وستلاحظين كيف يبقى أثره الناعم لساعات أطول.',
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
  {
    id: 'aura-marble-musk',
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
    auraTip:
      'رشة خفيفة واحدة على ياقة ملابسكِ أو شالكِ تمنحكِ هالة نظافة ناعمة طوال اليوم من دون مبالغة.',
    isBestseller: true,
    inStock: true,
    isNew: false,
    isGiftSuitable: true,
  },
  {
    id: 'aura-evening-vanilla',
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
    auraTip:
      'لا تفركي معصميكِ بعد الرش حتى لا تتغيّر نوتات الفانيلا الدافئة؛ اتركيه يجف بهدوء على بشرتكِ.',
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },

  // 2. عناية بالبشرة (Skincare)
  {
    id: 'aura-daily-glow-serum',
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
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: false,
  },
  {
    id: 'aura-calm-moisturizer',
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
    isBestseller: true,
    inStock: true,
    isNew: false,
    isGiftSuitable: false,
  },
  {
    id: 'aura-floral-cleanser',
    name: 'غسول الأزهار اللطيف',
    brand: 'أورا كير',
    category: 'skincare',
    price: 34000,
    images: [
      getStudioArtDataUri('gentle-floral-cleanser'),
      getStudioArtDataUri('packaging-stone'),
    ],
    description:
      'غسول يومي برغوة حريرية خفيفة ينظّف البشرة من آثار اليوم والمكياج الخفيف من دون أن يترك ذلك الإحساس المزعج بالشدّ أو الجفاف.',
    variants: [
      { label: '150 مل', priceDelta: 0 },
    ],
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
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: false,
  },

  // 3. مكياج يومي (Everyday Makeup)
  {
    id: 'aura-velvet-lip-tint',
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
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
  {
    id: 'aura-soft-blush',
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
    isBestseller: false,
    inStock: true,
    isNew: false,
    isGiftSuitable: true,
  },
  {
    id: 'aura-natural-mascara',
    name: 'ماسكارا طبيعية للرموش',
    brand: 'أورا بيوتي',
    category: 'makeup',
    price: 31000,
    images: [
      getStudioArtDataUri('natural-mascara-wand'),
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
    isBestseller: false,
    inStock: true,
    isNew: false,
    isGiftSuitable: false,
  },

  // 4. مجموعات الدلال والهدايا (Self-Care & Gift Sets)
  {
    id: 'aura-evening-relax-box',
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
    auraTip:
      'أشعلي الشمعة لمدة نصف ساعة قبل النوم مع رشة خفيفة من العطر على وسادتكِ لتحوّلي غرفتكِ إلى مساحة هدوء حقيقية.',
    isBestseller: true,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
  {
    id: 'aura-perfume-care-set',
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
    auraTip:
      'اختيار آمن ومضمون كهدية لأن رائحته نظيفة ومناسبة لكل الأذواق، كما أن السيروم يلائم جميع أنواع البشرة.',
    isBestseller: true,
    inStock: true,
    isNew: false,
    isGiftSuitable: true,
  },
  {
    id: 'aura-morning-glow-box',
    name: 'صندوق إشراقة الصباح',
    brand: 'أورا',
    category: 'gifts',
    price: 118000,
    images: [
      getStudioArtDataUri('morning-glow-box'),
      '/src/assets/images/aura_makeup_tint_1797168154142.jpg',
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
    isBestseller: false,
    inStock: true,
    isNew: true,
    isGiftSuitable: true,
  },
];
