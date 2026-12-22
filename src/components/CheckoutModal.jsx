import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Truck,
  Smartphone,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Copy,
  Check,
} from 'lucide-react';
import { calcPackPrice, formatINR, weightLabel } from '../lib/format';
import { LotusEmblem } from './BrandMark';

export function CheckoutModal({
  open,
  onClose,
  cart,
  settings,
  appliedCoupon,
  onOrderSuccess,
}) {
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    delivery_address: '',
    city: 'Hyderabad',
    pincode: '',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [upiRef, setUpiRef] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [gatewayStep, setGatewayStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  if (!open) return null;

  const subtotal = cart.reduce(
    (sum, item) => sum + calcPackPrice(item.product.price_per_kg, item.weightGrams) * item.quantity,
    0
  );
  const baseFee = Number(settings?.deliveryFee || 60);
  const freeThreshold = Number(settings?.freeDeliveryThreshold || 1500);
  const deliveryCharge = subtotal >= freeThreshold ? 0 : baseFee;

  let discountAmount = 0;
  if (appliedCoupon && subtotal >= Number(appliedCoupon.min_order_amount || 0)) {
    discountAmount =
      appliedCoupon.discount_type === 'flat'
        ? Math.min(subtotal, Number(appliedCoupon.discount_value))
        : Math.round((subtotal * Number(appliedCoupon.discount_value)) / 100);
  }
  const finalTotal = Math.max(0, subtotal + deliveryCharge - discountAmount);

  const submitOrderToServer = async (paymentRefOverride = '') => {
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        payment_method: paymentMethod,
        payment_ref: paymentRefOverride || upiRef || '',
        coupon_code: appliedCoupon?.code || '',
        items: cart.map((i) => ({
          product_id: i.product.id,
          weight_grams: i.weightGrams,
          quantity: i.quantity,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not place order');
      setConfirmedOrder(data.order);
      setGatewayStep(false);
      onOrderSuccess(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === 'ONLINE' && !gatewayStep) {
      setGatewayStep(true);
      return;
    }
    submitOrderToServer(
      paymentMethod === 'ONLINE' ? `GW-CARD-${cardLast4 || '4242'}-${Date.now().toString(36)}` : ''
    );
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(settings?.upiId || 'sribalajisweets@upi');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-[85] bg-[#2A2116]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-[#FFFDF5] border border-[#D4AF37]/45 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden my-6"
      >
        {/* Top Bar */}
        <div className="px-6 sm:px-8 py-5 bg-white border-b border-[#D4AF37]/25 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LotusEmblem className="w-8 h-8" />
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2A2116]">
                {confirmedOrder ? 'Order Confirmed' : 'Royal Checkout'}
              </h2>
              <p className="text-[11px] uppercase tracking-widest text-[#B58D35]">
                Sri Balaji Sweets • Hyderabad
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setGatewayStep(false);
              onClose();
            }}
            aria-label="Close checkout"
            className="w-9 h-9 rounded-full bg-[#F9F5EA] flex items-center justify-center text-[#6E5B42] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Confirmed Receipt Screen */}
        {confirmedOrder ? (
          <div className="p-6 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#F9F5EA] border border-[#D4AF37] flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-[#C5A253]" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-[#B58D35] font-semibold">
                Order Reference
              </p>
              <h3 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#2A2116]">
                {confirmedOrder.order_number}
              </h3>
              <p className="mt-2 text-sm text-[#6E5B42] max-w-md mx-auto">
                Thank you, <strong>{confirmedOrder.customer_name}</strong>. Your order is{' '}
                <strong className="text-[#B58D35]">{confirmedOrder.status}</strong> and is being
                prepared fresh in our Hyderabad kitchen.
              </p>
            </div>

            <div className="max-w-lg mx-auto text-left p-5 rounded-2xl bg-white border border-[#D4AF37]/30 space-y-3">
              <div className="flex justify-between text-xs uppercase tracking-wider text-[#6E5B42] border-b border-[#D4AF37]/20 pb-2">
                <span>Items Ordered</span>
                <span>{confirmedOrder.payment_method} ({confirmedOrder.payment_status})</span>
              </div>
              {confirmedOrder.items?.map((it, idx) => (
                <div key={idx} className="flex justify-between text-sm text-[#2A2116]">
                  <span>
                    {it.product_name} ({weightLabel(it.weight_grams)}) × {it.quantity}
                  </span>
                  <span className="font-semibold">{formatINR(it.line_total)}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-[#D4AF37]/20 space-y-1 text-xs text-[#6E5B42]">
                <div className="flex justify-between">
                  <span>Delivery Address</span>
                  <span className="text-right max-w-[240px]">
                    {confirmedOrder.delivery_address}, {confirmedOrder.city} - {confirmedOrder.pincode}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#2A2116] pt-2">
                  <span>Total Paid / Payable</span>
                  <span>{formatINR(confirmedOrder.total_amount)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                onClose();
              }}
              className="px-8 py-3 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Continue Exploring Sweets
            </button>
          </div>
        ) : gatewayStep ? (
          /* Simulated Online Payment Gateway Modal Step */
          <div className="p-6 sm:p-10 max-w-md mx-auto space-y-5">
            <div className="p-4 rounded-2xl bg-white border border-[#D4AF37]/40 text-center">
              <ShieldCheck className="w-8 h-8 text-[#C5A253] mx-auto mb-2" />
              <p className="text-xs uppercase tracking-widest text-[#B58D35] font-semibold">
                Secure Online Payment Gateway
              </p>
              <p className="font-serif text-3xl font-semibold text-[#2A2116] mt-1">
                {formatINR(finalTotal)}
              </p>
            </div>

            <div className="space-y-3 bg-white p-5 rounded-2xl border border-[#D4AF37]/30">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42]">
                Card Number (Demo Gateway)
              </label>
              <input
                type="text"
                maxLength={19}
                placeholder="4242 •••• •••• 4242"
                onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(-4))}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="MM / YY"
                  className="px-4 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm"
                />
                <input
                  type="password"
                  placeholder="CVV"
                  maxLength={4}
                  className="px-4 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 text-sm"
                />
              </div>
            </div>

            {error && <p className="text-xs text-[#8C3B2B]">{error}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setGatewayStep(false)}
                className="flex-1 py-3 rounded-full border border-[#D4AF37]/50 text-xs font-semibold uppercase tracking-wider text-[#6E5B42] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  submitOrderToServer(`ONLINE-${cardLast4 || '4242'}-${Date.now().toString(36)}`)
                }
                className="flex-1 py-3 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                {submitting ? 'Authorizing...' : `Pay ${formatINR(finalTotal)}`}
              </button>
            </div>
          </div>
        ) : (
          /* Standard Checkout Form + Order Summary */
          <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">
                  Delivery Details
                </h3>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number *"
                    value={form.customer_phone}
                    onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    type="email"
                    placeholder="Email (for receipt)"
                    value={form.customer_email}
                    onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                    className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                  <textarea
                    rows={2}
                    required
                    placeholder="House / Flat No., Street, Landmark (Hyderabad) *"
                    value={form.delivery_address}
                    onChange={(e) => setForm({ ...form, delivery_address: e.target.value })}
                    className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37] resize-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City *"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Pincode *"
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    type="text"
                    placeholder="Gift message or delivery note (optional)"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#2A2116] mb-3">
                  Payment Method
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'COD', label: 'Cash on Delivery', sub: 'Pay at doorstep', icon: Truck },
                    { id: 'UPI', label: 'UPI Instant', sub: 'GPay / PhonePe / Paytm', icon: Smartphone },
                    { id: 'ONLINE', label: 'Online Gateway', sub: 'Cards & Netbanking', icon: CreditCard },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#F9F5EA] border-[#D4AF37] shadow-sm'
                            : 'bg-white border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#C5A253] mb-1.5" />
                        <p className="text-xs font-bold text-[#2A2116]">{m.label}</p>
                        <p className="text-[10px] text-[#6E5B42]">{m.sub}</p>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'UPI' && (
                  <div className="mt-3 p-4 rounded-2xl bg-white border border-[#D4AF37]/35 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-[#6E5B42]">
                          Pay via UPI ID
                        </p>
                        <p className="text-sm font-bold text-[#2A2116]">
                          {settings?.upiId || 'sribalajisweets@upi'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-3 py-1.5 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/40 text-xs font-semibold text-[#B58D35] flex items-center gap-1 cursor-pointer"
                      >
                        {copiedUpi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedUpi ? 'Copied' : 'Copy UPI'}
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Enter UPI Transaction / UTR Reference (optional)"
                      value={upiRef}
                      onChange={(e) => setUpiRef(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/30 text-xs"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="lg:col-span-5 bg-[#F9F5EA] p-6 sm:p-8 border-t lg:border-t-0 lg:border-l border-[#D4AF37]/25 flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#2A2116] mb-4">
                  Order Summary
                </h3>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cart.map((item) => {
                    const line =
                      calcPackPrice(item.product.price_per_kg, item.weightGrams) * item.quantity;
                    return (
                      <div
                        key={`${item.product.id}-${item.weightGrams}`}
                        className="flex justify-between text-sm text-[#2A2116]"
                      >
                        <span className="text-[#4A3B28]">
                          {item.product.name} ({weightLabel(item.weightGrams)}) × {item.quantity}
                        </span>
                        <span className="font-semibold">{formatINR(line)}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t border-[#D4AF37]/25 space-y-2 text-sm">
                  <div className="flex justify-between text-[#6E5B42]">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#6E5B42]">
                    <span>Delivery</span>
                    <span>{deliveryCharge === 0 ? 'Complimentary' : formatINR(deliveryCharge)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#B58D35] font-medium">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold text-[#2A2116] pt-2 border-t border-[#D4AF37]/25">
                    <span>Final Amount</span>
                    <span>{formatINR(finalTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {error && (
                  <p className="text-xs text-[#8C3B2B] bg-white px-3 py-2 rounded-lg border border-[#D4AF37]/40">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-full bg-gold-gradient text-white text-xs sm:text-sm font-semibold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? 'Confirming Order...'
                    : paymentMethod === 'ONLINE'
                      ? `Continue to Payment (${formatINR(finalTotal)})`
                      : `Place Order (${formatINR(finalTotal)})`}
                </button>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
