import React, { useCallback, useEffect, useState } from 'react';
import { X, PackageCheck } from 'lucide-react';
import { ParfaitBuilder } from './components/ParfaitBuilder';
import { ShopSection } from './components/ShopSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import {
  CartItem,
  CompletedOrder,
  EXTRA_TOPPINGS,
  PARFAIT_STEPS,
  ShopProduct,
  formatEgp,
} from './data/parfaitData';

const CART_STORAGE_KEY = 'berrybell_eg_cart_v1';
const ORDERS_STORAGE_KEY = 'berrybell_eg_orders_v1';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => loadStored<CartItem[]>(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<CompletedOrder[]>(() =>
    loadStored<CompletedOrder[]>(ORDERS_STORAGE_KEY, [])
  );

  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  const [promoCode, setPromoCode] = useState('');
  const [discountRate, setDiscountRate] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToShop = useCallback(() => {
    const el = document.getElementById('shop');
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const scrollToBuilder = useCallback(() => {
    const el = document.getElementById('builder');
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleAddCustomParfait = useCallback(
    (addedStepIds: string[], totalEgp: number, openCheckout: boolean) => {
      const layerNames = addedStepIds
        .map((id) => PARFAIT_STEPS.find((s) => s.id === id)?.name)
        .filter(Boolean) as string[];
      const key = `custom-${addedStepIds.join('-')}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.cartId === key);
        if (existing) {
          return prev.map((item) =>
            item.cartId === key ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [
          {
            cartId: key,
            productId: 'custom-parfait',
            name: 'بارفيه الفراولة والتوت (تصميمك الخاص)',
            subtitle: `برطمان زجاجي ٣٥٠ مل · ${layerNames.length} طبقات`,
            priceEgp: totalEgp,
            quantity: 1,
            isCustom: true,
            details: layerNames,
          },
          ...prev,
        ];
      });

      if (openCheckout) {
        setCheckoutOpen(true);
      }
    },
    []
  );

  const handleQuickAddShopProduct = useCallback((product: ShopProduct) => {
    const defaultSize = product.sizes[0];
    const cartId = `${product.id}-${defaultSize.id}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartId === cartId);
      if (existing) {
        return prev.map((i) =>
          i.cartId === cartId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        {
          cartId,
          productId: product.id,
          name: product.name,
          subtitle: `${defaultSize.label} · ${defaultSize.volume}`,
          priceEgp: product.priceEgp,
          quantity: 1,
          image: product.image,
          details: [],
        },
        ...prev,
      ];
    });
  }, []);

  const handleAddConfiguredProduct = useCallback(
    (payload: {
      product: ShopProduct;
      sizeId: string;
      sizeLabel: string;
      sizeVolume: string;
      extraToppingIds: string[];
      quantity: number;
      unitPriceEgp: number;
    }) => {
      const sortedToppings = [...payload.extraToppingIds].sort();
      const cartId = `${payload.product.id}-${payload.sizeId}-${sortedToppings.join('_')}`;
      const toppingNames = sortedToppings
        .map((id) => EXTRA_TOPPINGS.find((t) => t.id === id)?.name)
        .filter(Boolean) as string[];

      setCart((prev) => {
        const existing = prev.find((i) => i.cartId === cartId);
        if (existing) {
          return prev.map((i) =>
            i.cartId === cartId ? { ...i, quantity: i.quantity + payload.quantity } : i
          );
        }
        return [
          {
            cartId,
            productId: payload.product.id,
            name: payload.product.name,
            subtitle: `${payload.sizeLabel} · ${payload.sizeVolume}`,
            priceEgp: payload.unitPriceEgp,
            quantity: payload.quantity,
            image: payload.product.image,
            details: toppingNames.map((t) => `+ ${t}`),
          },
          ...prev,
        ];
      });
      setCartOpen(true);
    },
    []
  );

  const handleUpdateQty = useCallback((cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  }, []);

  const handleApplyPromo = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'BERRY10' || normalized === 'EGYPT10') {
      setPromoCode(normalized);
      setDiscountRate(0.1);
      return true;
    }
    setPromoCode('');
    setDiscountRate(0);
    return false;
  }, []);

  const handleOrderComplete = useCallback((order: CompletedOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode('');
    setDiscountRate(0);
  }, []);

  return (
    <main className="w-full min-h-screen">
      {/* 1. Interactive 7-Step Video Parfait Builder (Exact Berrybell Creamery Stage) */}
      <ParfaitBuilder
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        onScrollToShop={scrollToShop}
        onAddCustomParfait={handleAddCustomParfait}
      />

      {/* 2. Integrated Egyptian Boutique Storefront */}
      <ShopSection
        cartCount={totalCartCount}
        recentOrdersCount={orders.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onSelectProduct={setSelectedProduct}
        onQuickAdd={handleQuickAddShopProduct}
        onScrollToBuilder={scrollToBuilder}
      />

      {/* 3. Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddConfiguredProduct}
      />

      {/* 4. Slide-Over Shopping Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        promoCode={promoCode}
        discountRate={discountRate}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onApplyPromo={handleApplyPromo}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onGoToShop={scrollToShop}
      />

      {/* 5. Local Egyptian Payment Checkout Modal */}
      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        discountRate={discountRate}
        promoCode={promoCode}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={handleOrderComplete}
      />

      {/* 6. Recent Orders Drawer/Modal */}
      {ordersOpen && (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="سجل طلباتي"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(42, 24, 32, 0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setOrdersOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl p-6"
            style={{ backgroundColor: '#fbf3f5' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <PackageCheck className="w-5 h-5" style={{ color: 'var(--price)' }} />
                <h2 className="font-ruqaa font-bold text-2xl m-0" style={{ color: 'var(--ink)' }}>
                  طلباتي السابقة
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOrdersOpen(false)}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-full flex items-center justify-center border-0 bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.orderNumber}
                  className="p-4 rounded-xl bg-white"
                  style={{ border: '1px solid rgba(59, 37, 48, 0.08)' }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono-num text-xs font-semibold" style={{ color: 'var(--price)' }}>
                      {ord.orderNumber}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--muted)' }}>
                      {ord.createdAt}
                    </span>
                  </div>
                  <div className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
                    {ord.customerName} · {ord.itemsCount} منتجات
                  </div>
                  <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                    {ord.paymentMethodTitle} · {ord.zoneLabel}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-black/5">
                    <span className="text-xs font-medium" style={{ color: '#4d6b2b' }}>
                      تم التأكيد · التوصيل {ord.eta}
                    </span>
                    <span className="font-ruqaa font-bold text-xl tabular-nums" style={{ color: 'var(--price)' }}>
                      {formatEgp(ord.totalEgp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
