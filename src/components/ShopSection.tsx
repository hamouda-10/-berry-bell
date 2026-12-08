import React, { useMemo, useState } from 'react';
import { Plus, Check, ShoppingBag, ArrowUp, Sparkles } from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD_EGP,
  PAYMENT_METHODS,
  ProductCategory,
  SHOP_PRODUCTS,
  ShopProduct,
  formatEgp,
} from '../data/parfaitData';

interface ShopSectionProps {
  cartCount: number;
  recentOrdersCount: number;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onSelectProduct: (product: ShopProduct) => void;
  onQuickAdd: (product: ShopProduct) => void;
  onScrollToBuilder: () => void;
}

const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'كل المنتجات' },
  { id: 'parfaits', label: 'برطمانات البارفيه' },
  { id: 'signature', label: 'إصدارات خاصة' },
  { id: 'boxes', label: 'صناديق الهدايا' },
];

export const ShopSection: React.FC<ShopSectionProps> = ({
  cartCount,
  recentOrdersCount,
  onOpenCart,
  onOpenOrders,
  onSelectProduct,
  onQuickAdd,
  onScrollToBuilder,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return SHOP_PRODUCTS;
    return SHOP_PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const handleQuickAddClick = (e: React.MouseEvent, product: ShopProduct) => {
    e.stopPropagation();
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1500);
  };

  return (
    <div
      dir="rtl"
      className="relative w-full"
      style={{
        backgroundColor: '#fbf3f5',
        color: 'var(--ink)',
      }}
    >
      {/* Subtle seamless blush transition from the #e4c3c8 builder stage */}
      <div
        className="w-full h-16"
        style={{
          background: 'linear-gradient(to bottom, #e4c3c8 0%, #f3dde2 45%, #fbf3f5 100%)',
        }}
      />

      {/* Sticky Storefront Top Bar — strict 3-zone contract */}
      <div
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: 'rgba(251, 243, 245, 0.92)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderColor: 'rgba(59, 37, 48, 0.08)',
        }}
      >
        <div className="max-w-[1200px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#builder"
            onClick={(e) => {
              e.preventDefault();
              onScrollToBuilder();
            }}
            className="font-ruqaa font-bold text-2xl whitespace-nowrap shrink-0 no-underline"
            style={{ color: 'var(--ink)' }}
          >
            بيري بيل كريمري
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="أقسام المتجر"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <a
              href="#builder"
              onClick={(e) => {
                e.preventDefault();
                onScrollToBuilder();
              }}
              className="whitespace-nowrap shrink-0 no-underline hover:underline underline-offset-8 transition-colors"
              style={{ color: 'var(--muted)' }}
            >
              اصنع بارفيتك
            </a>
            <a
              href="#shop"
              className="whitespace-nowrap shrink-0 no-underline hover:underline underline-offset-8 transition-colors"
              style={{ color: 'var(--ink)' }}
            >
              قائمة المتجر
            </a>
            <a
              href="#payments"
              className="whitespace-nowrap shrink-0 no-underline hover:underline underline-offset-8 transition-colors"
              style={{ color: 'var(--muted)' }}
            >
              الدفع والتوصيل
            </a>
            <a
              href="#story"
              className="whitespace-nowrap shrink-0 no-underline hover:underline underline-offset-8 transition-colors"
              style={{ color: 'var(--muted)' }}
            >
              حكايتنا
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="bb-btn-pill inline-flex items-center gap-2 rounded-full border-0 cursor-pointer px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--dark)' }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>السلة</span>
              <span
                className="font-mono-num text-xs px-1.5 py-0.5 rounded-full leading-none"
                style={{
                  backgroundColor: cartCount > 0 ? 'var(--addon)' : 'rgba(255,255,255,0.16)',
                }}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================== FEATURED SHOP COLLECTION ===================== */}
      <section id="shop" className="max-w-[1200px] mx-auto px-6 pt-16 pb-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--price)' }}>
              متجر بيري بيل · توصيل مجاني للطلبات فوق {formatEgp(FREE_DELIVERY_THRESHOLD_EGP)}
            </p>
            <h2
              className="font-ruqaa font-bold m-0"
              style={{
                fontSize: 'clamp(2rem, 3.6vw, 3.1rem)',
                color: 'var(--ink)',
                textWrap: 'balance',
              }}
            >
              نكهات البارفيه الجاهزة والبرطمانات المختارة
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed" style={{ color: 'var(--muted)' }}>
              تُحضَّر كل طبقاتنا صباح كل يوم من الزبادي اليوناني المُصفّى، الجرانولا المحمصة بالفرن،
              وكومبوت الفاكهة الطبيعية — تصلك باردة في برطمان زجاجي محكم أينما كنت في القاهرة والجيزة والإسكندرية.
            </p>
          </div>

          {/* Interactive Category Filter Controls */}
          <div
            role="tablist"
            aria-label="تصنيفات المنتجات"
            className="inline-flex items-center gap-1 p-1 rounded-xl self-start lg:self-end overflow-x-auto max-w-full"
            style={{ backgroundColor: '#f2e0e5' }}
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  className="px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border-0 cursor-pointer transition-all whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: isActive ? '#ffffff' : 'transparent',
                    color: isActive ? 'var(--ink)' : 'var(--muted)',
                    boxShadow: isActive ? '0 2px 10px rgba(59, 37, 48, 0.08)' : 'none',
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => {
            const isAdded = justAddedId === product.id;
            const imgFailed = failedImages[product.id];

            return (
              <article
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className="group rounded-2xl overflow-hidden cursor-pointer flex flex-col transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid rgba(59, 37, 48, 0.08)',
                  boxShadow: '0 6px 24px rgba(59, 37, 48, 0.04)',
                }}
              >
                {/* 4:3 Studio Product Photography */}
                <div
                  className="relative w-full aspect-[4/3] overflow-hidden"
                  style={{ backgroundColor: '#f8e6ec' }}
                >
                  {!imgFailed ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 40%, #f8e6ec 0%, #e4c3c8 100%)',
                      }}
                    >
                      <span className="font-ruqaa text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                        {product.name}
                      </span>
                      <span className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                        {product.volumeLabel}
                      </span>
                    </div>
                  )}
                </div>

                {/* Clean Card Body — Identical Field Order */}
                <div className="p-5 flex flex-col flex-1">
                  {/* Quiet Unboxed Metadata */}
                  <div
                    className="flex items-center gap-2 text-xs mb-1.5"
                    style={{ color: 'var(--muted)' }}
                  >
                    <span>{product.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.volumeLabel}</span>
                    {product.tag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium" style={{ color: 'var(--price)' }}>
                          {product.tag}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Product Title in Ruq'ah */}
                  <h3
                    className="font-ruqaa font-bold text-[24px] m-0"
                    style={{ color: 'var(--ink)' }}
                  >
                    {product.name}
                  </h3>

                  <p
                    className="text-sm mt-1.5 mb-4 line-clamp-2 leading-relaxed"
                    style={{ color: 'var(--muted)' }}
                  >
                    {product.subtitle} — {product.calories} · {product.protein}
                  </p>

                  {/* Layer Color Preview Strip */}
                  <div className="flex items-center gap-1.5 mb-5">
                    {product.layers.map((layer) => (
                      <span
                        key={layer.name}
                        title={layer.name}
                        className="h-1.5 flex-1 rounded-full"
                        style={{
                          backgroundColor:
                            layer.color === '#ffffff' ? '#ebd6dc' : layer.color,
                        }}
                      />
                    ))}
                  </div>

                  {/* Price & Action Footer */}
                  <div
                    className="mt-auto pt-4 flex items-center justify-between gap-3"
                    style={{ borderTop: '1px solid rgba(59, 37, 48, 0.08)' }}
                  >
                    <div>
                      <span
                        className="font-ruqaa font-bold text-[25px] tabular-nums"
                        style={{ color: 'var(--price)' }}
                      >
                        {formatEgp(product.priceEgp)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleQuickAddClick(e, product)}
                      className="bb-btn-pill inline-flex items-center gap-1.5 rounded-full border-0 cursor-pointer px-4 py-2 text-xs sm:text-sm font-medium text-white whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: isAdded ? '#6c8745' : 'var(--dark)',
                      }}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>أُضيف للسلة</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>أضف للسلة</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Custom Builder Callout Strip */}
        <div
          className="mt-14 rounded-2xl p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          style={{
            backgroundColor: '#f5e1e7',
            border: '1px solid rgba(122, 29, 58, 0.1)',
          }}
        >
          <div className="max-w-xl">
            <div className="text-xs font-medium mb-1.5" style={{ color: 'var(--price)' }}>
              تجربة التخصيص التفاعلية
            </div>
            <h3 className="font-ruqaa font-bold text-3xl m-0" style={{ color: 'var(--ink)' }}>
              تفضل تصميم طبقات بارفيتك بنفسك؟
            </h3>
            <p className="text-sm mt-2 leading-relaxed m-0" style={{ color: 'var(--muted)' }}>
              عُد إلى صانع البارفيه التفاعلي بالأعلى، اختر كل طبقة بضغطة واحدة وشاهد تحضير برطمانك
              بالفيديو لحظة بلحظة بسعر يبدأ من {formatEgp(95)}.
            </p>
          </div>
          <button
            type="button"
            onClick={onScrollToBuilder}
            className="bb-btn-pill inline-flex items-center gap-2 rounded-full border-0 cursor-pointer px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'var(--dark)' }}
          >
            <ArrowUp className="w-4 h-4" />
            <span>العودة لصانع البارفيه</span>
          </button>
        </div>
      </section>

      {/* ===================== LOCAL EGYPTIAN PAYMENT & DELIVERY SECTION ===================== */}
      <section
        id="payments"
        className="w-full py-18 border-y"
        style={{
          backgroundColor: '#ffffff',
          borderColor: 'rgba(59, 37, 48, 0.08)',
        }}
      >
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--price)' }}>
              خيارات دفع محلية مرنة بالجنيه المصري
            </p>
            <h2
              className="font-ruqaa font-bold m-0"
              style={{
                fontSize: 'clamp(1.85rem, 3vw, 2.65rem)',
                color: 'var(--ink)',
                textWrap: 'balance',
              }}
            >
              ادفع بالطريقة الأسهل لك في مصر
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PAYMENT_METHODS.map((pm, idx) => (
              <div
                key={pm.id}
                className="p-6 rounded-xl flex flex-col justify-between"
                style={{
                  backgroundColor: '#fbf3f5',
                  border: '1px solid rgba(59, 37, 48, 0.08)',
                }}
              >
                <div>
                  <span
                    className="font-mono-num text-xs block mb-3"
                    style={{ color: 'var(--price)' }}
                  >
                    0{idx + 1}
                  </span>
                  <h3
                    className="font-ruqaa font-bold text-2xl m-0"
                    style={{ color: 'var(--ink)' }}
                  >
                    {pm.title}
                  </h3>
                  <p
                    className="text-sm mt-2 leading-relaxed m-0"
                    style={{ color: 'var(--muted)' }}
                  >
                    {pm.subtitle}
                  </p>
                </div>
                <div
                  className="mt-5 pt-3 text-xs font-medium"
                  style={{
                    borderTop: '1px solid rgba(59, 37, 48, 0.08)',
                    color: 'var(--ink)',
                  }}
                >
                  {pm.feeEgp === 0
                    ? 'بدون رسوم إضافية · بالجنيه المصري'
                    : `رسوم تحصيل ${formatEgp(pm.feeEgp)} عند الباب`}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== CRAFTSMANSHIP STORY ===================== */}
      <section id="story" className="max-w-[1200px] mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--price)' }}>
              حكاية بيري بيل كريمري
            </p>
            <h2
              className="font-ruqaa font-bold m-0"
              style={{
                fontSize: 'clamp(2rem, 3.3vw, 2.9rem)',
                color: 'var(--ink)',
                textWrap: 'balance',
              }}
            >
              وصفات طبيعية تُرصّ طبقة تلو الأخرى بعناية
            </h2>
            <p className="text-[15px] mt-4 leading-relaxed" style={{ color: 'var(--muted)' }}>
              نؤمن بأن الحلوى الصحية لا ينبغي أن تتنازل عن القوام الفاخر أو المذاق الغني. نُصفّي
              الزبادي اليوناني لمدة ٢٤ ساعة كاملة، ونحمّص الجرانولا بالعسل البري في أفراننا صباح
              كل يوم لنقدم لك برطماناً متوازناً يجمع القرمشة والكريمية وانتعاش الفاكهة.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                metric: '٢٤ ساعة',
                title: 'تصفية الزبادي اليوناني',
                desc: 'قوام غني وكثيف طبيعياً بعالية البروتين دون أي مواد مثبتة أو سكر مكرر.',
              },
              {
                metric: '١٠٠٪ طازج',
                title: 'فواكه موسمية يومياً',
                desc: 'فراولة وتوت ومانجو مختارة يومياً لتحضير كومبوت طبيعي خفيف الحلاوة.',
              },
              {
                metric: '٤° مئوية',
                title: 'توصيل مبرد سريع',
                desc: 'سيارات مبرّدة تغطي القاهرة والجيزة والإسكندرية مع إمكانية استخدام كود BERRY10 لخصم ١٠٪.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid rgba(59, 37, 48, 0.08)',
                }}
              >
                <div
                  className="font-ruqaa font-bold text-3xl mb-2"
                  style={{ color: 'var(--price)' }}
                >
                  {item.metric}
                </div>
                <h3 className="text-base font-semibold m-0 mb-2" style={{ color: 'var(--ink)' }}>
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed m-0" style={{ color: 'var(--muted)' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== QUIET BOUTIQUE FOOTER ===================== */}
      <footer
        className="border-t py-12"
        style={{
          backgroundColor: '#f5e2e8',
          borderColor: 'rgba(59, 37, 48, 0.09)',
        }}
      >
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div className="font-ruqaa font-bold text-3xl" style={{ color: 'var(--ink)' }}>
              بيري بيل كريمري
            </div>
            <p className="text-xs mt-1.5 m-0" style={{ color: 'var(--muted)' }}>
              الفروع: الزمالك · التجمع الخامس · الشيخ زايد — يومياً من ٩ صباحاً حتى ١٢ منتصف الليل
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <button
              type="button"
              onClick={onScrollToBuilder}
              className="bg-transparent border-0 p-0 cursor-pointer font-medium hover:underline"
              style={{ color: 'var(--ink)' }}
            >
              صانع البارفيه
            </button>
            <a
              href="#shop"
              className="no-underline font-medium hover:underline"
              style={{ color: 'var(--ink)' }}
            >
              قائمة المنتجات
            </a>
            {recentOrdersCount > 0 && (
              <button
                type="button"
                onClick={onOpenOrders}
                className="bg-transparent border-0 p-0 cursor-pointer font-medium inline-flex items-center gap-1.5 hover:underline"
                style={{ color: 'var(--price)' }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>طلباتي السابقة ({recentOrdersCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCart}
              className="bg-transparent border-0 p-0 cursor-pointer font-medium hover:underline"
              style={{ color: 'var(--ink)' }}
            >
              سلة المشتريات ({cartCount})
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
