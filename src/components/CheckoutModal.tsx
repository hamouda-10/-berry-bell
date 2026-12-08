import React, { useMemo, useState } from 'react';
import {
  X,
  Check,
  Copy,
  CreditCard,
  Smartphone,
  Banknote,
  Building2,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import {
  CartItem,
  CompletedOrder,
  EGYPT_ZONES,
  FREE_DELIVERY_THRESHOLD_EGP,
  PAYMENT_METHODS,
  PaymentMethodId,
  formatEgp,
} from '../data/parfaitData';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  discountRate: number;
  promoCode: string;
  onClose: () => void;
  onOrderComplete: (order: CompletedOrder) => void;
}

const DELIVERY_SLOTS = [
  { id: 'express', label: 'توصيل فوري مبرّد', sub: 'خلال ٤٥ – ٦٠ دقيقة' },
  { id: 'evening', label: 'اليوم مساءً', sub: '٦:٠٠ م – ٩:٠٠ م' },
  { id: 'morning', label: 'غداً صباحاً', sub: '١٠:٠٠ ص – ١:٠٠ ظ' },
];

const WALLET_PROVIDERS = ['فودافون كاش', 'أورانج كاش', 'اتصالات كاش', 'WE Pay'];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  items,
  discountRate,
  promoCode,
  onClose,
  onOrderComplete,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [zoneId, setZoneId] = useState(EGYPT_ZONES[0].id);
  const [address, setAddress] = useState('');
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0].id);
  const [notes, setNotes] = useState('');

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [instaPayHandle, setInstaPayHandle] = useState('');
  const [walletProvider, setWalletProvider] = useState(WALLET_PROVIDERS[0]);
  const [walletPhone, setWalletPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [codType, setCodType] = useState<'cash' | 'pos'>('cash');

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<CompletedOrder | null>(null);

  const selectedZone = useMemo(
    () => EGYPT_ZONES.find((z) => z.id === zoneId) || EGYPT_ZONES[0],
    [zoneId]
  );

  const selectedPayment = useMemo(
    () => PAYMENT_METHODS.find((p) => p.id === paymentMethod) || PAYMENT_METHODS[0],
    [paymentMethod]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.priceEgp * i.quantity, 0),
    [items]
  );
  const discountAmount = Math.round(subtotal * discountRate);
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingCost =
    afterDiscount >= FREE_DELIVERY_THRESHOLD_EGP && selectedZone.id !== 'alexandria'
      ? 0
      : selectedZone.shippingEgp;
  const paymentFee = selectedPayment.feeEgp;
  const grandTotal = afterDiscount + shippingCost + paymentFee;

  if (!open) return null;

  const detectedCardNetwork = (() => {
    const clean = cardNumber.replace(/\s+/g, '');
    if (clean.startsWith('5078')) return 'ميزة (Meeza)';
    if (clean.startsWith('4')) return 'Visa';
    if (/^5[1-5]/.test(clean) || /^2[2-7]/.test(clean)) return 'Mastercard';
    return 'ميزة / Visa / Mastercard';
  })();

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const formatCardDigits = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanPhone = phone.replace(/\s+/g, '');
    if (customerName.trim().length < 2) {
      setErrorMessage('يرجى إدخال الاسم الكامل للمستلم.');
      return;
    }
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setErrorMessage('يرجى إدخال رقم موبايل مصري صحيح مكوّن من ١١ رقم يبدأ بـ 010 أو 011 أو 012 أو 015.');
      return;
    }
    if (address.trim().length < 6) {
      setErrorMessage('يرجى كتابة العنوان التفصيلي لتوصيل الطلب المبرّد.');
      return;
    }

    if (paymentMethod === 'instapay' && instaPayHandle.trim().length < 3) {
      setErrorMessage('يرجى كتابة عنوان إنستا باي الخاص بك أو رقم الهاتف المحوَّل منه لتأكيد التحويل.');
      return;
    }

    if (paymentMethod === 'wallet') {
      const cleanWallet = walletPhone.replace(/\s+/g, '');
      if (!/^01[0125]\d{8}$/.test(cleanWallet)) {
        setErrorMessage('يرجى إدخال رقم المحفظة الإلكترونية الصحيح (١١ رقم).');
        return;
      }
    }

    if (paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      if (cleanCard.length < 16 || cardExpiry.length < 5 || cardCvv.length < 3 || cardHolder.trim().length < 2) {
        setErrorMessage('يرجى استكمال بيانات البطاقة البنكية بشكل صحيح.');
        return;
      }
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const orderNum = `BB-${Math.floor(1000 + Math.random() * 9000)}`;
      const paymentSummaryLabel =
        paymentMethod === 'wallet'
          ? `${walletProvider}`
          : paymentMethod === 'card'
            ? `بطاقة ${detectedCardNetwork}`
            : paymentMethod === 'cod'
              ? codType === 'pos'
                ? 'عند الاستلام (فيزا مع المندوب)'
                : 'عند الاستلام (نقداً)'
              : 'إنستا باي (InstaPay)';

      const completed: CompletedOrder = {
        orderNumber: orderNum,
        createdAt: new Date().toLocaleString('ar-EG', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        customerName: customerName.trim(),
        phone: cleanPhone,
        zoneLabel: selectedZone.label,
        address: address.trim(),
        paymentMethodTitle: paymentSummaryLabel,
        totalEgp: grandTotal,
        itemsCount: items.reduce((sum, i) => sum + i.quantity, 0),
        eta: selectedZone.eta,
      };
      setSubmitting(false);
      setConfirmedOrder(completed);
      onOrderComplete(completed);
    }, 650);
  };

  const handleCloseAll = () => {
    setConfirmedOrder(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الطلب والدفع"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style={{ backgroundColor: 'rgba(42, 24, 32, 0.58)', backdropFilter: 'blur(6px)' }}
      onClick={handleCloseAll}
    >
      <div
        className="relative w-full max-w-5xl max-h-[94vh] overflow-y-auto rounded-2xl"
        style={{
          backgroundColor: '#fbf3f5',
          boxShadow: '0 30px 90px rgba(42, 24, 32, 0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-20 px-6 py-4 flex items-center justify-between border-b"
          style={{
            backgroundColor: 'rgba(251, 243, 245, 0.96)',
            backdropFilter: 'blur(8px)',
            borderColor: 'rgba(59, 37, 48, 0.1)',
          }}
        >
          <div>
            <h2 className="font-ruqaa font-bold text-2xl sm:text-3xl m-0" style={{ color: 'var(--ink)' }}>
              {confirmedOrder ? 'تم تأكيد طلبك بنجاح' : 'إتمام الطلب والدفع'}
            </h2>
            <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--muted)' }}>
              {confirmedOrder
                ? `رقم الطلب ${confirmedOrder.orderNumber} · بيري بيل كريمري`
                : 'الأسعار شاملة الضريبة بالجنيه المصري · توصيل مبرّد'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseAll}
            aria-label="إغلاق الدفع"
            className="w-9 h-9 rounded-full flex items-center justify-center border-0 bg-white cursor-pointer"
            style={{ color: 'var(--ink)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* CONFIRMED ORDER STATE */}
        {confirmedOrder ? (
          <div className="p-8 sm:p-12 max-w-2xl mx-auto text-center">
            <div
              className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center"
              style={{ backgroundColor: '#e7f0dc', color: '#4d6b2b' }}
            >
              <Check className="w-8 h-8" />
            </div>

            <div className="font-mono-num text-xs font-medium mb-1" style={{ color: 'var(--price)' }}>
              {confirmedOrder.orderNumber}
            </div>
            <h3 className="font-ruqaa font-bold text-4xl m-0 mb-3" style={{ color: 'var(--ink)' }}>
              بالهنا والشفا يا {confirmedOrder.customerName}!
            </h3>
            <p className="text-sm leading-relaxed mb-7" style={{ color: 'var(--muted)' }}>
              بدأ فريق بيري بيل كريمري في تجهيز برطماناتك الطازجة الآن. سيصلك المندوب بسيارة مبرّدة
              خلال <strong>{confirmedOrder.eta}</strong>.
            </p>

            <div
              className="rounded-xl p-6 text-right space-y-3 mb-7"
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid rgba(59, 37, 48, 0.08)',
              }}
            >
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--muted)' }}>المستلم</span>
                <span className="font-medium">{confirmedOrder.customerName} ({confirmedOrder.phone})</span>
              </div>
              <div className="flex justify-between text-sm gap-4">
                <span style={{ color: 'var(--muted)' }}>العنوان</span>
                <span className="font-medium text-left">{confirmedOrder.address}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--muted)' }}>المنطقة</span>
                <span className="font-medium">{confirmedOrder.zoneLabel}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--muted)' }}>طريقة الدفع</span>
                <span className="font-medium">{confirmedOrder.paymentMethodTitle}</span>
              </div>
              <div
                className="flex justify-between items-baseline pt-3"
                style={{ borderTop: '1px solid rgba(59, 37, 48, 0.08)' }}
              >
                <span className="font-semibold text-sm">الإجمالي</span>
                <span className="font-ruqaa font-bold text-3xl tabular-nums" style={{ color: 'var(--price)' }}>
                  {formatEgp(confirmedOrder.totalEgp)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseAll}
              className="bb-btn-pill rounded-full border-0 cursor-pointer px-8 py-3 text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--dark)' }}
            >
              العودة إلى بيري بيل كريمري
            </button>
          </div>
        ) : (
          /* CHECKOUT FORM + SUMMARY */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Right Column: Customer Info + Egyptian Payment Options */}
            <div className="lg:col-span-7 space-y-7">
              {/* Step 1: Delivery Info */}
              <div>
                <h3 className="font-ruqaa font-bold text-2xl m-0 mb-4" style={{ color: 'var(--ink)' }}>
                  ١. بيانات التوصيل في مصر
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink)' }}>
                      الاسم الكامل *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثال: سارة أحمد"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none bg-white"
                      style={{ border: '1px solid rgba(59, 37, 48, 0.16)', color: 'var(--ink)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink)' }}>
                      رقم الموبايل المصري *
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none bg-white text-right font-mono-num"
                      style={{ border: '1px solid rgba(59, 37, 48, 0.16)', color: 'var(--ink)' }}
                    />
                  </div>
                </div>

                <div className="mt-3.5">
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink)' }}>
                    المحافظة والمنطقة *
                  </label>
                  <select
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none bg-white cursor-pointer"
                    style={{ border: '1px solid rgba(59, 37, 48, 0.16)', color: 'var(--ink)' }}
                  >
                    {EGYPT_ZONES.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.label} — {zone.eta} ({formatEgp(zone.shippingEgp)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3.5">
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink)' }}>
                    العنوان التفصيلي (الشارع، رقم العمارة، الشقة) *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="شارع البرازيل، عمارة ١٤، الدور الثالث، شقة ٧"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none bg-white"
                    style={{ border: '1px solid rgba(59, 37, 48, 0.16)', color: 'var(--ink)' }}
                  />
                </div>

                {/* Delivery Slot */}
                <div className="mt-3.5">
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink)' }}>
                    موعد التوصيل المفضّل
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {DELIVERY_SLOTS.map((slot) => {
                      const active = deliverySlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setDeliverySlot(slot.id)}
                          className="p-3 rounded-xl text-right cursor-pointer transition-colors"
                          style={{
                            backgroundColor: active ? '#ffffff' : 'rgba(255,255,255,0.55)',
                            border: active
                              ? '1.5px solid var(--price)'
                              : '1px solid rgba(59, 37, 48, 0.12)',
                          }}
                        >
                          <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                            {slot.label}
                          </div>
                          <div className="text-[11px] mt-0.5" style={{ color: 'var(--muted)' }}>
                            {slot.sub}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 2: Egyptian Payment Options */}
              <div
                className="pt-6"
                style={{ borderTop: '1px solid rgba(59, 37, 48, 0.1)' }}
              >
                <h3 className="font-ruqaa font-bold text-2xl m-0 mb-4" style={{ color: 'var(--ink)' }}>
                  ٢. اختر طريقة الدفع (بالجنيه المصري)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  {PAYMENT_METHODS.map((pm) => {
                    const active = paymentMethod === pm.id;
                    const Icon =
                      pm.id === 'instapay'
                        ? Building2
                        : pm.id === 'wallet'
                          ? Smartphone
                          : pm.id === 'card'
                            ? CreditCard
                            : Banknote;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className="p-3.5 rounded-xl text-right cursor-pointer flex items-start gap-3 transition-all"
                        style={{
                          backgroundColor: active ? '#ffffff' : 'rgba(255,255,255,0.5)',
                          border: active
                            ? '1.5px solid var(--price)'
                            : '1px solid rgba(59, 37, 48, 0.12)',
                        }}
                      >
                        <Icon
                          className="w-5 h-5 mt-0.5 shrink-0"
                          style={{ color: active ? 'var(--price)' : 'var(--muted)' }}
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                            {pm.title}
                          </div>
                          <div className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--muted)' }}>
                            {pm.feeEgp === 0 ? 'بدون رسوم إضافية' : `+ ${formatEgp(pm.feeEgp)} رسوم تحصيل`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Method-Specific Interactive Panel */}
                <div
                  className="p-5 rounded-xl"
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid rgba(59, 37, 48, 0.1)',
                  }}
                >
                  {paymentMethod === 'instapay' && (
                    <div className="space-y-3.5">
                      <div className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                        حوّل إجمالي الطلب{' '}
                        <strong className="tabular-nums" style={{ color: 'var(--price)' }}>
                          {formatEgp(grandTotal)}
                        </strong>{' '}
                        لحساب إنستا باي الخاص بـ بيري بيل كريمري ثم أدخل عنوانك للتأكيد الفوري:
                      </div>
                      <div
                        className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg"
                        style={{ backgroundColor: '#fbf3f5' }}
                      >
                        <div>
                          <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                            عنوان الدفع اللحظي (IPA)
                          </div>
                          <div dir="ltr" className="font-mono-num text-sm font-semibold text-left">
                            berrybell@instapay
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy('berrybell@instapay', 'ipa')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-0 cursor-pointer text-xs font-medium"
                          style={{ backgroundColor: '#ffffff', color: 'var(--ink)' }}
                        >
                          {copiedField === 'ipa' ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              تم النسخ
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              نسخ
                            </>
                          )}
                        </button>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1.5">
                          حساب إنستا باي المحوَّل منه (أو رقم الهاتف) *
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={instaPayHandle}
                          onChange={(e) => setInstaPayHandle(e.target.value)}
                          placeholder="username@instapay"
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none text-right font-mono-num"
                          style={{
                            backgroundColor: '#fbf3f5',
                            border: '1px solid rgba(59, 37, 48, 0.14)',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'wallet' && (
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap gap-2">
                        {WALLET_PROVIDERS.map((prov) => (
                          <button
                            key={prov}
                            type="button"
                            onClick={() => setWalletProvider(prov)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-0"
                            style={{
                              backgroundColor: walletProvider === prov ? 'var(--dark)' : '#fbf3f5',
                              color: walletProvider === prov ? '#ffffff' : 'var(--ink)',
                            }}
                          >
                            {prov}
                          </button>
                        ))}
                      </div>
                      <div
                        className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg"
                        style={{ backgroundColor: '#fbf3f5' }}
                      >
                        <div>
                          <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                            رقم محفظة المتجر ({walletProvider})
                          </div>
                          <div dir="ltr" className="font-mono-num text-sm font-semibold text-left">
                            0102 489 1920
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy('01024891920', 'wallet')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-0 cursor-pointer text-xs font-medium"
                          style={{ backgroundColor: '#ffffff', color: 'var(--ink)' }}
                        >
                          {copiedField === 'wallet' ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              تم النسخ
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              نسخ الرقم
                            </>
                          )}
                        </button>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1.5">
                          رقم محفظتك الإلكترونية *
                        </label>
                        <input
                          type="tel"
                          dir="ltr"
                          value={walletPhone}
                          onChange={(e) => setWalletPhone(e.target.value)}
                          placeholder="01012345678"
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none text-right font-mono-num"
                          style={{
                            backgroundColor: '#fbf3f5',
                            border: '1px solid rgba(59, 37, 48, 0.14)',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span style={{ color: 'var(--muted)' }}>الشبكة المدعومة</span>
                        <span className="font-semibold" style={{ color: 'var(--price)' }}>
                          {detectedCardNetwork}
                        </span>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1.5">رقم البطاقة *</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(formatCardDigits(e.target.value))}
                          placeholder="5078 0000 0000 0000"
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none text-right font-mono-num"
                          style={{
                            backgroundColor: '#fbf3f5',
                            border: '1px solid rgba(59, 37, 48, 0.14)',
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1.5">
                          الاسم على البطاقة *
                        </label>
                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="SARA AHMED"
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none"
                          style={{
                            backgroundColor: '#fbf3f5',
                            border: '1px solid rgba(59, 37, 48, 0.14)',
                          }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium mb-1.5">تاريخ الانتهاء *</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                            placeholder="09/28"
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none text-right font-mono-num"
                            style={{
                              backgroundColor: '#fbf3f5',
                              border: '1px solid rgba(59, 37, 48, 0.14)',
                            }}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1.5">رمز الأمان CVV *</label>
                          <input
                            type="password"
                            dir="ltr"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder="•••"
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none text-right font-mono-num"
                            style={{
                              backgroundColor: '#fbf3f5',
                              border: '1px solid rgba(59, 37, 48, 0.14)',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'cod' && (
                    <div className="space-y-3">
                      <p className="text-xs leading-relaxed m-0" style={{ color: 'var(--muted)' }}>
                        ادفع عند استلام طلبك المبرّد من مندوب بيري بيل. اختر الوسيلة المفضّلة لنجهّز
                        المندوب بها:
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setCodType('cash')}
                          className="p-3 rounded-xl text-xs font-semibold cursor-pointer"
                          style={{
                            backgroundColor: codType === 'cash' ? '#fbf3f5' : '#ffffff',
                            border:
                              codType === 'cash'
                                ? '1.5px solid var(--price)'
                                : '1px solid rgba(59, 37, 48, 0.14)',
                          }}
                        >
                          نقداً (كاش بالجنيه)
                        </button>
                        <button
                          type="button"
                          onClick={() => setCodType('pos')}
                          className="p-3 rounded-xl text-xs font-semibold cursor-pointer"
                          style={{
                            backgroundColor: codType === 'pos' ? '#fbf3f5' : '#ffffff',
                            border:
                              codType === 'pos'
                                ? '1.5px solid var(--price)'
                                : '1px solid rgba(59, 37, 48, 0.14)',
                          }}
                        >
                          ماكينة فيزا مع المندوب
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Optional delivery note */}
                <div className="mt-3.5">
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink)' }}>
                    ملاحظات إضافية للمطبخ أو المندوب (اختياري)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثال: ملاعق إضافية أو كارت إهداء"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl outline-none bg-white"
                    style={{ border: '1px solid rgba(59, 37, 48, 0.14)' }}
                  />
                </div>
              </div>
            </div>

            {/* Left Column: Live Order Summary */}
            <div className="lg:col-span-5">
              <div
                className="rounded-2xl p-6 sticky top-24"
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid rgba(59, 37, 48, 0.1)',
                }}
              >
                <h3 className="font-ruqaa font-bold text-2xl m-0 mb-4" style={{ color: 'var(--ink)' }}>
                  ملخص الفاتورة
                </h3>

                <div className="space-y-3 max-h-56 overflow-y-auto pl-1 mb-4">
                  {items.map((item) => (
                    <div
                      key={item.cartId}
                      className="flex items-start justify-between gap-3 text-sm pb-2.5"
                      style={{ borderBottom: '1px solid rgba(59, 37, 48, 0.06)' }}
                    >
                      <div className="min-w-0">
                        <div className="font-medium" style={{ color: 'var(--ink)' }}>
                          {item.name}{' '}
                          <span className="text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
                            × {item.quantity}
                          </span>
                        </div>
                        <div className="text-xs truncate" style={{ color: 'var(--muted)' }}>
                          {item.subtitle}
                        </div>
                      </div>
                      <span className="font-medium tabular-nums shrink-0">
                        {formatEgp(item.priceEgp * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between" style={{ color: 'var(--muted)' }}>
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums">{formatEgp(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between" style={{ color: '#4d6b2b' }}>
                      <span>خصم ({promoCode.toUpperCase()})</span>
                      <span className="tabular-nums">- {formatEgp(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between" style={{ color: 'var(--muted)' }}>
                    <span>التوصيل المبرّد ({selectedZone.eta})</span>
                    <span className="tabular-nums">
                      {shippingCost === 0 ? 'مجاني' : formatEgp(shippingCost)}
                    </span>
                  </div>
                  {paymentFee > 0 && (
                    <div className="flex justify-between" style={{ color: 'var(--muted)' }}>
                      <span>رسوم الدفع عند الاستلام</span>
                      <span className="tabular-nums">{formatEgp(paymentFee)}</span>
                    </div>
                  )}

                  <div
                    className="flex items-baseline justify-between pt-3 mt-2"
                    style={{ borderTop: '1px solid rgba(59, 37, 48, 0.12)' }}
                  >
                    <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                      الإجمالي المستحق
                    </span>
                    <span
                      className="font-ruqaa font-bold text-3xl tabular-nums"
                      style={{ color: 'var(--price)' }}
                    >
                      {formatEgp(grandTotal)}
                    </span>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-4 p-3 rounded-xl text-xs font-medium"
                    style={{ backgroundColor: '#fde8ee', color: '#9c1c3e' }}
                  >
                    {errorMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="bb-btn-pill w-full mt-5 py-3.5 px-6 rounded-full border-0 cursor-pointer text-sm font-semibold text-white"
                  style={{ backgroundColor: 'var(--dark)', opacity: submitting ? 0.75 : 1 }}
                >
                  {submitting
                    ? 'جاري تأكيد الطلب…'
                    : `تأكيد الطلب — ${formatEgp(grandTotal)}`}
                </button>

                <div
                  className="mt-4 pt-3 flex items-center justify-between text-[11px]"
                  style={{
                    borderTop: '1px solid rgba(59, 37, 48, 0.06)',
                    color: 'var(--muted)',
                  }}
                >
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    دفع آمن بالجنيه المصري
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" />
                    توصيل مبرّد ٤°م
                  </span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
