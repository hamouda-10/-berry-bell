import React, { useMemo, useState } from 'react';
import { X, Plus, Minus, ShoppingBag, Check } from 'lucide-react';
import { EXTRA_TOPPINGS, ShopProduct, formatEgp } from '../data/parfaitData';

interface ProductDetailModalProps {
  product: ShopProduct | null;
  onClose: () => void;
  onAddToCart: (payload: {
    product: ShopProduct;
    sizeId: string;
    sizeLabel: string;
    sizeVolume: string;
    extraToppingIds: string[];
    quantity: number;
    unitPriceEgp: number;
  }) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedSizeId, setSelectedSizeId] = useState<string>('');
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const activeSize = useMemo(() => {
    if (!product) return null;
    return product.sizes.find((s) => s.id === selectedSizeId) || product.sizes[0];
  }, [product, selectedSizeId]);

  const toppingsTotal = useMemo(() => {
    return selectedToppings.reduce((sum, id) => {
      const found = EXTRA_TOPPINGS.find((t) => t.id === id);
      return sum + (found ? found.priceEgp : 0);
    }, 0);
  }, [selectedToppings]);

  if (!product || !activeSize) return null;

  const unitPrice = product.priceEgp + activeSize.priceDelta + toppingsTotal;
  const lineTotal = unitPrice * quantity;

  const toggleTopping = (id: string) => {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmAdd = () => {
    onAddToCart({
      product,
      sizeId: activeSize.id,
      sizeLabel: activeSize.label,
      sizeVolume: activeSize.volume,
      extraToppingIds: selectedToppings,
      quantity,
      unitPriceEgp: unitPrice,
    });
    setSelectedToppings([]);
    setQuantity(1);
    setSelectedSizeId('');
    onClose();
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: 'rgba(42, 24, 32, 0.56)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl grid grid-cols-1 md:grid-cols-12"
        style={{
          backgroundColor: '#fbf3f5',
          boxShadow: '0 30px 80px rgba(42, 24, 32, 0.28)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full flex items-center justify-center border-0 cursor-pointer"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.88)',
            color: 'var(--ink)',
            boxShadow: '0 4px 12px rgba(59, 37, 48, 0.12)',
          }}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Studio Image Column */}
        <div
          className="md:col-span-5 relative min-h-[260px] md:min-h-full"
          style={{ backgroundColor: '#f8e6ec' }}
        >
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Contiguous Purchase Module Column */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col">
          <div className="text-xs mb-1.5 flex items-center gap-2" style={{ color: 'var(--muted)' }}>
            <span>{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{product.calories}</span>
            <span aria-hidden="true">·</span>
            <span>{product.protein}</span>
          </div>

          <h2
            className="font-ruqaa font-bold text-3xl sm:text-4xl m-0"
            style={{ color: 'var(--ink)' }}
          >
            {product.name}
          </h2>

          <p className="text-sm mt-2.5 leading-relaxed" style={{ color: 'var(--muted)' }}>
            {product.description}
          </p>

          {/* Layers Anatomy Breakdown */}
          <div
            className="mt-5 pt-4"
            style={{ borderTop: '1px solid rgba(59, 37, 48, 0.1)' }}
          >
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--ink)' }}>
              طبقات البرطمان
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {product.layers.map((layer) => (
                <div
                  key={layer.name}
                  className="flex items-center justify-between text-xs py-1.5 px-3 rounded-lg"
                  style={{ backgroundColor: '#ffffff' }}
                >
                  <span className="flex items-center gap-2" style={{ color: 'var(--ink)' }}>
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: layer.color,
                        boxShadow:
                          layer.color === '#ffffff'
                            ? 'inset 0 0 0 1px rgba(59,37,48,0.22)'
                            : 'none',
                      }}
                    />
                    {layer.name}
                  </span>
                  <span style={{ color: 'var(--muted)' }}>{layer.weight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-5">
            <div className="text-xs font-semibold mb-2" style={{ color: 'var(--ink)' }}>
              اختر الحجم
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {product.sizes.map((size) => {
                const isSelected = activeSize.id === size.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedSizeId(size.id)}
                    className="p-3 rounded-xl text-right cursor-pointer transition-all"
                    style={{
                      backgroundColor: isSelected ? '#ffffff' : 'rgba(255,255,255,0.5)',
                      border: isSelected
                        ? '1.5px solid var(--price)'
                        : '1px solid rgba(59, 37, 48, 0.12)',
                    }}
                  >
                    <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                      {size.label}
                    </div>
                    <div className="text-xs mt-0.5 flex items-center justify-between" style={{ color: 'var(--muted)' }}>
                      <span>{size.volume}</span>
                      <span className="tabular-nums font-medium" style={{ color: 'var(--price)' }}>
                        {size.priceDelta === 0
                          ? formatEgp(product.priceEgp)
                          : `+ ${formatEgp(size.priceDelta)}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Extra Toppings */}
          <div className="mt-5">
            <div className="text-xs font-semibold mb-2" style={{ color: 'var(--ink)' }}>
              إضافات جانبية اختيارية
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EXTRA_TOPPINGS.map((topping) => {
                const checked = selectedToppings.includes(topping.id);
                return (
                  <button
                    key={topping.id}
                    type="button"
                    onClick={() => toggleTopping(topping.id)}
                    className="flex items-center justify-between p-2.5 rounded-xl text-right cursor-pointer transition-colors"
                    style={{
                      backgroundColor: checked ? '#ffffff' : 'transparent',
                      border: checked
                        ? '1px solid var(--accent)'
                        : '1px solid rgba(59, 37, 48, 0.12)',
                    }}
                  >
                    <span className="flex items-center gap-2 text-xs" style={{ color: 'var(--ink)' }}>
                      <span
                        className="w-4 h-4 rounded flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: checked ? 'var(--accent)' : 'transparent',
                          border: checked ? 'none' : '1px solid rgba(59,37,48,0.28)',
                          color: '#fff',
                        }}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <span>
                        {topping.name}{' '}
                        <span style={{ color: 'var(--muted)' }}>({topping.weight})</span>
                      </span>
                    </span>
                    <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: 'var(--price)' }}>
                      + {formatEgp(topping.priceEgp)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Primary Buy CTA */}
          <div
            className="mt-6 pt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
            style={{ borderTop: '1px solid rgba(59, 37, 48, 0.1)' }}
          >
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <div
                className="inline-flex items-center rounded-full p-1"
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid rgba(59, 37, 48, 0.12)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="w-8 h-8 rounded-full flex items-center justify-center border-0 bg-transparent cursor-pointer"
                  style={{ color: 'var(--ink)' }}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="زيادة الكمية"
                  className="w-8 h-8 rounded-full flex items-center justify-center border-0 bg-transparent cursor-pointer"
                  style={{ color: 'var(--ink)' }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                  الإجمالي
                </div>
                <div
                  className="font-ruqaa font-bold text-2xl tabular-nums leading-none"
                  style={{ color: 'var(--price)' }}
                >
                  {formatEgp(lineTotal)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmAdd}
              className="bb-btn-pill flex-1 inline-flex items-center justify-center gap-2 rounded-full border-0 cursor-pointer py-3 px-6 text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--dark)' }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>أضف للسلة — {formatEgp(lineTotal)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
