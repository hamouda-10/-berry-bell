import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Tag, Check } from 'lucide-react';
import {
  CartItem,
  FREE_DELIVERY_THRESHOLD_EGP,
  formatEgp,
} from '../data/parfaitData';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  promoCode: string;
  discountRate: number;
  onClose: () => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onApplyPromo: (code: string) => boolean;
  onProceedToCheckout: () => void;
  onGoToShop: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  promoCode,
  discountRate,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyPromo,
  onProceedToCheckout,
  onGoToShop,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMessage, setPromoMessage] = useState<{ text: string; ok: boolean } | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.priceEgp * item.quantity, 0);
  const discountAmount = Math.round(subtotal * discountRate);
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD_EGP - afterDiscount);
  const deliveryProgress = Math.min(100, (afterDiscount / FREE_DELIVERY_THRESHOLD_EGP) * 100);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onApplyPromo(promoInput);
    if (ok) {
      setPromoMessage({ text: 'تم تفعيل خصم ١٠٪ بنجاح!', ok: true });
    } else {
      setPromoMessage({ text: 'الكود غير صالح. جرّب كود BERRY10 للحصول على ١٠٪ خصم.', ok: false });
    }
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات"
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: 'rgba(42, 24, 32, 0.48)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full flex flex-col"
        style={{
          backgroundColor: '#fbf3f5',
          boxShadow: '-24px 0 60px rgba(42, 24, 32, 0.22)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-6 py-5 flex items-center justify-between border-b"
          style={{ borderColor: 'rgba(59, 37, 48, 0.1)' }}
        >
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5" style={{ color: 'var(--price)' }} />
            <h2 className="font-ruqaa font-bold text-2xl m-0" style={{ color: 'var(--ink)' }}>
              سلة المشتريات
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full flex items-center justify-center border-0 bg-white cursor-pointer"
            style={{ color: 'var(--ink)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        {items.length > 0 && (
          <div
            className="px-6 py-3.5 border-b"
            style={{
              backgroundColor: '#f6e4ea',
              borderColor: 'rgba(59, 37, 48, 0.08)',
            }}
          >
            <div className="text-xs font-medium mb-2" style={{ color: 'var(--ink)' }}>
              {remainingForFreeDelivery === 0 ? (
                <span style={{ color: '#4d6b2b' }}>
                  مبروك! حصلت على توصيل مُبرّد مجاني داخل القاهرة والجيزة
                </span>
              ) : (
                <span>
                  أضف منتجات بقيمة{' '}
                  <strong className="tabular-nums" style={{ color: 'var(--price)' }}>
                    {formatEgp(remainingForFreeDelivery)}
                  </strong>{' '}
                  للحصول على توصيل مجاني
                </span>
              )}
            </div>
            <div
              className="w-full h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'rgba(59, 37, 48, 0.12)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${deliveryProgress}%`,
                  backgroundColor: remainingForFreeDelivery === 0 ? '#6c8745' : 'var(--accent)',
                }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                style={{ backgroundColor: '#f3dfe5', color: 'var(--price)' }}
              >
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-ruqaa font-bold text-2xl m-0 mb-2" style={{ color: 'var(--ink)' }}>
                سلتك فارغة حالياً
              </h3>
              <p className="text-sm max-w-xs leading-relaxed mb-6" style={{ color: 'var(--muted)' }}>
                صمّم برطمان البارفيه الخاص بك من الصفر أو اختر من نكهاتنا الطازجة الجاهزة.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToShop();
                }}
                className="bb-btn-pill rounded-full border-0 cursor-pointer px-6 py-2.5 text-sm font-semibold text-white"
                style={{ backgroundColor: 'var(--dark)' }}
              >
                تصفح المنتجات
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartId}
                className="p-4 rounded-xl flex gap-3.5"
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid rgba(59, 37, 48, 0.08)',
                }}
              >
                {/* Thumbnail or Custom Jar Swatch */}
                <div
                  className="w-20 h-20 rounded-lg overflow-hidden shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: '#f8e6ec' }}
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center px-1">
                      <span
                        className="font-ruqaa font-bold text-base block leading-tight"
                        style={{ color: 'var(--price)' }}
                      >
                        تخصيصك
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
                        ٣٥٠ مل
                      </span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="font-ruqaa font-bold text-lg m-0 leading-snug"
                      style={{ color: 'var(--ink)' }}
                    >
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartId)}
                      aria-label={`حذف ${item.name}`}
                      className="bg-transparent border-0 p-1 cursor-pointer opacity-60 hover:opacity-100"
                      style={{ color: 'var(--ink)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    {item.subtitle}
                  </div>

                  {item.details.length > 0 && (
                    <div
                      className="text-[11px] mt-1.5 leading-relaxed"
                      style={{ color: 'var(--muted)' }}
                    >
                      {item.details.join(' · ')}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div
                      className="inline-flex items-center rounded-full p-0.5"
                      style={{
                        backgroundColor: '#fbf3f5',
                        border: '1px solid rgba(59, 37, 48, 0.1)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartId, -1)}
                        aria-label="تقليل الكمية"
                        className="w-7 h-7 rounded-full flex items-center justify-center border-0 bg-transparent cursor-pointer"
                        style={{ color: 'var(--ink)' }}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartId, 1)}
                        aria-label="زيادة الكمية"
                        className="w-7 h-7 rounded-full flex items-center justify-center border-0 bg-transparent cursor-pointer"
                        style={{ color: 'var(--ink)' }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span
                      className="font-ruqaa font-bold text-xl tabular-nums"
                      style={{ color: 'var(--price)' }}
                    >
                      {formatEgp(item.priceEgp * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Checkout Trigger */}
        {items.length > 0 && (
          <div
            className="px-6 py-5 border-t"
            style={{
              backgroundColor: '#ffffff',
              borderColor: 'rgba(59, 37, 48, 0.1)',
            }}
          >
            {/* Promo Code Input */}
            <form onSubmit={handlePromoSubmit} className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Tag
                  className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--muted)' }}
                />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="كود الخصم (جرّب BERRY10)"
                  className="w-full pr-9 pl-3 py-2 text-xs rounded-lg outline-none"
                  style={{
                    backgroundColor: '#fbf3f5',
                    border: '1px solid rgba(59, 37, 48, 0.14)',
                    color: 'var(--ink)',
                  }}
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg border-0 cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: '#f2dde3',
                  color: 'var(--ink)',
                }}
              >
                تطبيق
              </button>
            </form>

            {promoMessage && (
              <div
                className="text-xs mb-3 flex items-center gap-1"
                style={{ color: promoMessage.ok ? '#4d6b2b' : '#a8203f' }}
              >
                {promoMessage.ok && <Check className="w-3.5 h-3.5" />}
                <span>{promoMessage.text}</span>
              </div>
            )}

            <div className="space-y-1.5 text-sm mb-4">
              <div className="flex items-center justify-between" style={{ color: 'var(--muted)' }}>
                <span>المجموع الفرعي</span>
                <span className="tabular-nums">{formatEgp(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between" style={{ color: '#4d6b2b' }}>
                  <span>خصم كود {promoCode.toUpperCase()}</span>
                  <span className="tabular-nums">- {formatEgp(discountAmount)}</span>
                </div>
              )}
              <div
                className="flex items-baseline justify-between pt-2.5"
                style={{ borderTop: '1px solid rgba(59, 37, 48, 0.08)' }}
              >
                <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                  الإجمالي التقديري
                </span>
                <span
                  className="font-ruqaa font-bold text-2xl tabular-nums"
                  style={{ color: 'var(--price)' }}
                >
                  {formatEgp(afterDiscount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="bb-btn-pill w-full py-3.5 px-6 rounded-full border-0 cursor-pointer text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--dark)' }}
            >
              متابعة الدفع بالجنيه المصري ←
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
