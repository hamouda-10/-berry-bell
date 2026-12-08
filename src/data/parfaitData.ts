export interface ParfaitStep {
  id: string;
  index: number;
  shortCode: string;
  barLabel: string;
  name: string;
  spec: string;
  buttonText: string;
  priceEgp: number;
  word: string;
  wordColor: string;
  dotColor: string;
  cursorFill: string;
  previewLabel: string;
  layerY: number;
  optional?: boolean;
  videoUrl: string;
}

export const BASE_PRICE_EGP = 95;
export const JAR_CX_RATIO = 0.4945;
export const FILL_TOPS = [83.3, 72, 61, 47.5, 42, 34, 24, 19];

export const PARFAIT_STEPS: ParfaitStep[] = [
  {
    id: 'granola',
    index: 0,
    shortCode: '01',
    barLabel: 'جرانولا',
    name: 'جرانولا محمصة',
    spec: 'جرانولا محضّرة بالمنزل · ٦٠ جم',
    buttonText: 'أضف الجرانولا',
    priceEgp: 35,
    word: 'الأساس',
    wordColor: '#b07a4a',
    dotColor: '#c9935a',
    cursorFill: '#c9935a',
    previewLabel: 'معاينة · بعد الجرانولا',
    layerY: 77.1,
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115749_1f847817-1bde-439e-9b01-0dbe5eeb4c58.mp4',
  },
  {
    id: 'yogurt',
    index: 1,
    shortCode: '02',
    barLabel: 'زبادي',
    name: 'زبادي يوناني',
    spec: 'زبادي يوناني كريمي كثيف · ١٠٠ جم',
    buttonText: 'اسكب الزبادي',
    priceEgp: 40,
    word: 'زبادي يوناني',
    wordColor: '#c79aa8',
    dotColor: '#ffffff',
    cursorFill: '#fbf3f5',
    previewLabel: 'معاينة · بعد الزبادي اليوناني',
    layerY: 66.7,
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115758_93bc3c63-90b2-48a9-bf10-7b8ad3052065.mp4',
  },
  {
    id: 'compote',
    index: 2,
    shortCode: '03',
    barLabel: 'كومبوت',
    name: 'كومبوت التوت',
    spec: 'كومبوت الفراولة والتوت الأحمر · ٨٠ جم',
    buttonText: 'امزج الكومبوت',
    priceEgp: 35,
    word: 'دوامة التوت',
    wordColor: '#b8405f',
    dotColor: '#b0244a',
    cursorFill: '#b0244a',
    previewLabel: 'معاينة · بعد كومبوت التوت',
    layerY: 53.5,
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115802_48abe274-3e87-4fa1-b0d7-8092545c8125.mp4',
  },
  {
    id: 'honey',
    index: 3,
    shortCode: '04',
    barLabel: 'عسل',
    name: 'عسل الزهور',
    spec: 'عسل زهور بري خام · ١٥ جم',
    buttonText: 'قطّر العسل',
    priceEgp: 20,
    word: 'عسل طبيعي',
    wordColor: '#c99545',
    dotColor: '#d6a24a',
    cursorFill: '#d6a24a',
    previewLabel: 'معاينة · بعد العسل البري',
    layerY: 45,
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115806_2939e195-9e24-4ebe-a4ff-70753ed07e07.mp4',
  },
  {
    id: 'cloud',
    index: 4,
    shortCode: '05',
    barLabel: 'غيمة',
    name: 'غيمة الزبادي',
    spec: 'زبادي يوناني مخفوق ناعم · ١٠٠ جم',
    buttonText: 'أضف الغيمة',
    priceEgp: 35,
    word: 'غيمة ناعمة',
    wordColor: '#c79aa8',
    dotColor: '#ffffff',
    cursorFill: '#fbf3f5',
    previewLabel: 'معاينة · بعد غيمة الزبادي',
    layerY: 35.6,
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115810_244334b2-acea-4313-acb1-236a47fb11b5.mp4',
  },
  {
    id: 'berries',
    index: 5,
    shortCode: '06',
    barLabel: 'فواكه',
    name: 'توت وفراولة طازجة',
    spec: 'توت أحمر وفراولة مقطوفة يومياً · ٣٠ جم',
    buttonText: 'زيّن بالفواكه',
    priceEgp: 25,
    word: 'توت طازج',
    wordColor: '#c2405e',
    dotColor: '#e2557c',
    cursorFill: '#e2557c',
    previewLabel: 'معاينة · بعد التوت الطازج',
    layerY: 28.5,
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115814_4623161b-42d6-4902-acc4-abb4d4511d96.mp4',
  },
  {
    id: 'crunch',
    index: 6,
    shortCode: '07',
    barLabel: 'الختام',
    name: 'القرشة الأخيرة',
    spec: 'فتات جرانولا وفستق ونعناع · ٨ جم',
    buttonText: 'انثر الكرانش',
    priceEgp: 20,
    word: 'القرشة',
    wordColor: '#b9894f',
    dotColor: '#9aae5a',
    cursorFill: '#9aae5a',
    previewLabel: 'معاينة · مكتمل بالكرانش',
    layerY: 19.4,
    optional: true,
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_120046_2b0e20af-d1af-47a2-afa7-8a8ad6c3dd66.mp4',
  },
];

export type ProductCategory = 'all' | 'parfaits' | 'signature' | 'boxes';

export interface ProductSize {
  id: string;
  label: string;
  volume: string;
  priceDelta: number;
}

export interface ShopProduct {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  priceEgp: number;
  volumeLabel: string;
  calories: string;
  protein: string;
  tag?: string;
  image: string;
  accentColor: string;
  description: string;
  layers: { name: string; color: string; weight: string }[];
  sizes: ProductSize[];
}

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'mango-passion',
    name: 'بارفيه مانجو وباشن فروت',
    subtitle: 'استوائي منعش بعسل الزهور',
    category: 'parfaits',
    categoryLabel: 'برطمانات البارفيه',
    priceEgp: 285,
    volumeLabel: '٣٥٠ مل',
    calories: '٣٤٠ سعرة',
    protein: '١٨ جم بروتين',
    tag: 'الأكثر طلباً',
    image: '/src/assets/images/parfait_mango_passion_1796755514917.jpg',
    accentColor: '#e59a24',
    description:
      'طبقات متوازنة من الجرانولا الذهبية المحمصة بالعسل، الزبادي اليوناني المُصفّى، وكومبوت مانجو ألفونسو مع بذور الباشن فروت المنعشة ومكعبات المانجو الطازجة.',
    layers: [
      { name: 'جرانولا الشوفان واللوز', color: '#c9935a', weight: '٦٠ جم' },
      { name: 'زبادي يوناني كريمي', color: '#ffffff', weight: '١٨٠ جم' },
      { name: 'كومبوت مانجو وباشن فروت', color: '#e59a24', weight: '٨٠ جم' },
      { name: 'مكعبات مانجو ونعناع طازج', color: '#7fa14f', weight: '٣٥ جم' },
    ],
    sizes: [
      { id: '350ml', label: 'برطمان قياسي', volume: '٣٥٠ مل', priceDelta: 0 },
      { id: '500ml', label: 'برطمان كبير', volume: '٥٠٠ مل', priceDelta: 85 },
    ],
  },
  {
    id: 'pistachio-rose',
    name: 'بارفيه فستق وورد دمشقي',
    subtitle: 'كريمة فستق صقلي مع بتلات الورد',
    category: 'signature',
    categoryLabel: 'إصدارات خاصة',
    priceEgp: 340,
    volumeLabel: '٣٥٠ مل',
    calories: '٤١٠ سعرة',
    protein: '٢١ جم بروتين',
    tag: 'إصدار خاص',
    image: '/src/assets/images/parfait_pistachio_rose_1796755517539.jpg',
    accentColor: '#8ba359',
    description:
      'تحفة شرقية بنكهة عصرية؛ زبادي يوناني مخملي تتخلله كريمة الفستق المحمص وعسل الزهور البري، يعلوه فستق مجروش طازج وبتلات الورد الدمشقي العطرية.',
    layers: [
      { name: 'جرانولا اللوز المحمص', color: '#c9935a', weight: '٥٥ جم' },
      { name: 'كريمة الفستق الصقلي', color: '#8ba359', weight: '٦٥ جم' },
      { name: 'غيمة الزبادي المخفوق', color: '#ffffff', weight: '١٧٠ جم' },
      { name: 'فستق مجروش وبتلات ورد', color: '#d8738c', weight: '٢٠ جم' },
    ],
    sizes: [
      { id: '350ml', label: 'برطمان قياسي', volume: '٣٥٠ مل', priceDelta: 0 },
      { id: '500ml', label: 'برطمان كبير', volume: '٥٠٠ مل', priceDelta: 95 },
    ],
  },
  {
    id: 'blueberry-lavender',
    name: 'بارفيه توت أزرق وعسل لافندر',
    subtitle: 'كومبوت التوت البري مع عسل زهري',
    category: 'parfaits',
    categoryLabel: 'برطمانات البارفيه',
    priceEgp: 310,
    volumeLabel: '٣٥٠ مل',
    calories: '٣٢٥ سعرة',
    protein: '١٩ جم بروتين',
    image: '/src/assets/images/parfait_blueberry_lavender_1796755518589.jpg',
    accentColor: '#4c3a7a',
    description:
      'كومبوت التوت الأزرق البري المطبوخ على نار هادئة دون سكر مضاف، ممزوج بعسل اللافندر النقي فوق زبادي يوناني كثيف وطبقة جرانولا مقرمشة.',
    layers: [
      { name: 'جرانولا الشوفان المحمصة', color: '#c9935a', weight: '٦٠ جم' },
      { name: 'زبادي يوناني طبيعي', color: '#ffffff', weight: '١٨٠ جم' },
      { name: 'كومبوت توت أزرق بري', color: '#4c3a7a', weight: '٧٥ جم' },
      { name: 'عسل لافندر وتوت أزرق طازج', color: '#d6a24a', weight: '٣٠ جم' },
    ],
    sizes: [
      { id: '350ml', label: 'برطمان قياسي', volume: '٣٥٠ مل', priceDelta: 0 },
      { id: '500ml', label: 'برطمان كبير', volume: '٥٠٠ مل', priceDelta: 90 },
    ],
  },
  {
    id: 'lotus-caramel',
    name: 'بارفيه لوتس وكراميل مملح',
    subtitle: 'بسكويت مكرمل مع كراميل بحري وبيكان',
    category: 'signature',
    categoryLabel: 'إصدارات خاصة',
    priceEgp: 295,
    volumeLabel: '٣٥٠ مل',
    calories: '٤٣٠ سعرة',
    protein: '١٧ جم بروتين',
    image: '/src/assets/images/parfait_lotus_caramel_1796755519275.jpg',
    accentColor: '#a66232',
    description:
      'لمحبي النكهات الدافئة؛ فتات البسكويت المكرمل بالقرفة مع دوامة الكراميل المملح بملح البحر وزبادي يوناني خفيف ومكسرات البيكان المحمصة.',
    layers: [
      { name: 'فتات بسكويت مكرمل بالقرفة', color: '#9c5a2b', weight: '٦٥ جم' },
      { name: 'زبادي يوناني مخفوق', color: '#ffffff', weight: '١٨٠ جم' },
      { name: 'صوص كراميل مملح محضّر يومياً', color: '#c97b32', weight: '٦٥ جم' },
      { name: 'بيكان محمص وشرائح بسكويت', color: '#78421d', weight: '٢٥ جم' },
    ],
    sizes: [
      { id: '350ml', label: 'برطمان قياسي', volume: '٣٥٠ مل', priceDelta: 0 },
      { id: '500ml', label: 'برطمان كبير', volume: '٥٠٠ مل', priceDelta: 85 },
    ],
  },
  {
    id: 'dark-cherry-cacao',
    name: 'بارفيه كرز أسود وكاكاو خام',
    subtitle: 'كومبوت الكرز الداكن مع حبيبات الكاكاو',
    category: 'parfaits',
    categoryLabel: 'برطمانات البارفيه',
    priceEgp: 320,
    volumeLabel: '٣٥٠ مل',
    calories: '٣٦٠ سعرة',
    protein: '٢٠ جم بروتين',
    image: '/src/assets/images/parfait_dark_cherry_cacao_1796755520290.jpg',
    accentColor: '#7a1d3a',
    description:
      'تناغم غني بين جرانولا الكاكاو الداكن، الزبادي اليوناني البارد، كومبوت الكرز الأسود الطبيعي، ورشة من حبيبات الكاكاو الخام والكرز الطازج.',
    layers: [
      { name: 'جرانولا الكاكاو الخام', color: '#5c382a', weight: '٦٠ جم' },
      { name: 'زبادي يوناني كثيف', color: '#ffffff', weight: '١٨٠ جم' },
      { name: 'كومبوت كرز أسود طبيعي', color: '#7a1d3a', weight: '٨٠ جم' },
      { name: 'كرز طازج وحبيبات كاكاو', color: '#3b2530', weight: '٣٠ جم' },
    ],
    sizes: [
      { id: '350ml', label: 'برطمان قياسي', volume: '٣٥٠ مل', priceDelta: 0 },
      { id: '500ml', label: 'برطمان كبير', volume: '٥٠٠ مل', priceDelta: 90 },
    ],
  },
  {
    id: 'tasting-box-4',
    name: 'صندوق التذوق العائلي',
    subtitle: '٤ برطمانات مختارة مع ملاعق نحاسية',
    category: 'boxes',
    categoryLabel: 'صناديق الهدايا',
    priceEgp: 1090,
    volumeLabel: '٤ × ٣٥٠ مل',
    calories: 'توفير ١٥٪',
    protein: 'مثالي للهدايا',
    tag: 'توصيل مجاني',
    image: '/src/assets/images/berrybell_tasting_box_1796755521493.jpg',
    accentColor: '#b0244a',
    description:
      'صندوق هدايا أنيق مبطن للحفاظ على البرودة يضم ٤ برطمانات زجاجية من أشهر نكهات بيري بيل: الفراولة والتوت، المانجو والباشن فروت، الفستق والورد، والتوت الأزرق.',
    layers: [
      { name: 'بارفيه الفراولة والتوت الكلاسيكي', color: '#d8738c', weight: '٣٥٠ مل' },
      { name: 'بارفيه مانجو وباشن فروت', color: '#e59a24', weight: '٣٥٠ مل' },
      { name: 'بارفيه فستق وورد دمشقي', color: '#8ba359', weight: '٣٥٠ مل' },
      { name: 'بارفيه توت أزرق وعسل لافندر', color: '#4c3a7a', weight: '٣٥٠ مل' },
    ],
    sizes: [
      { id: 'box-4', label: 'صندوق ٤ برطمانات', volume: '٤ × ٣٥٠ مل', priceDelta: 0 },
      { id: 'box-6', label: 'صندوق ٦ برطمانات', volume: '٦ × ٣٥٠ مل', priceDelta: 490 },
    ],
  },
];

export interface ExtraTopping {
  id: string;
  name: string;
  weight: string;
  priceEgp: number;
}

export const EXTRA_TOPPINGS: ExtraTopping[] = [
  { id: 'extra-granola', name: 'جرانولا محمصة إضافية', weight: '٤٠ جم', priceEgp: 30 },
  { id: 'extra-honey', name: 'عسل زهور بري خام', weight: '٢٥ جم', priceEgp: 25 },
  { id: 'extra-pistachio', name: 'فستق حلبي مجروش', weight: '٢٠ جم', priceEgp: 45 },
  { id: 'extra-berries', name: 'توت أحمر وفراولة طازجة', weight: '٣٥ جم', priceEgp: 40 },
];

export interface GovernorateZone {
  id: string;
  label: string;
  shippingEgp: number;
  eta: string;
}

export const EGYPT_ZONES: GovernorateZone[] = [
  { id: 'cairo-central', label: 'القاهرة — الزمالك / المعادي / جاردن سيتي / المهندسين', shippingEgp: 40, eta: '٣٥ – ٤٥ دقيقة' },
  { id: 'new-cairo', label: 'القاهرة الجديدة — التجمع الخامس / الرحاب / مدينتي', shippingEgp: 50, eta: '٤٥ – ٦٠ دقيقة' },
  { id: 'giza-west', label: 'الجيزة — الشيخ زايد / ٦ أكتوبر / الدقي', shippingEgp: 50, eta: '٤٥ – ٦٠ دقيقة' },
  { id: 'heliopolis', label: 'مصر الجديدة ومدينة نصر', shippingEgp: 45, eta: '٤٠ – ٥٠ دقيقة' },
  { id: 'alexandria', label: 'الإسكندرية — توصيل مبرد نفس اليوم', shippingEgp: 75, eta: 'خلال ٣ ساعات' },
];

export const FREE_DELIVERY_THRESHOLD_EGP = 600;

export type PaymentMethodId = 'instapay' | 'wallet' | 'card' | 'cod';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  feeEgp: number;
}

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: 'instapay',
    title: 'إنستا باي (InstaPay)',
    subtitle: 'تحويل لحظي مباشر من أي حساب بنكي أو محفظة في مصر بدون رسوم',
    feeEgp: 0,
  },
  {
    id: 'wallet',
    title: 'المحافظ الإلكترونية',
    subtitle: 'فودافون كاش · أورانج كاش · اتصالات كاش · WE Pay',
    feeEgp: 0,
  },
  {
    id: 'card',
    title: 'بطاقة بنكية (ميزة / Visa / Mastercard)',
    subtitle: 'دفع إلكتروني آمن بالجنيه المصري لبطاقات الخصم والائتمان',
    feeEgp: 0,
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام',
    subtitle: 'كاش أو بالفيزا مع مندوب التوصيل المبرّد عند باب المنزل',
    feeEgp: 15,
  },
];

export interface CartItem {
  cartId: string;
  productId: string;
  name: string;
  subtitle: string;
  priceEgp: number;
  quantity: number;
  image?: string;
  isCustom?: boolean;
  details: string[];
}

export interface CompletedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  zoneLabel: string;
  address: string;
  paymentMethodTitle: string;
  totalEgp: number;
  itemsCount: number;
  eta: string;
}

export function formatEgp(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}
