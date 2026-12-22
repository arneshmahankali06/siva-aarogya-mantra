import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react';
import { WEIGHT_OPTIONS, calcPackPrice, formatINR } from '../lib/format';

export function CartDrawer({
  open,
  onClose,
  cart,
  settings,
  coupons,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  onUpdateQty,
  onUpdateWeight,
  onRemoveItem,
  onProceedCheckout,
}) {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + calcPackPrice(item.product.price_per_kg, item.weightGrams) * item.quantity,
    0
  );

  const baseFee = Number(settings?.deliveryFee || 60);
  const freeThreshold = Number(settings?.freeDeliveryThreshold || 1500);
  const deliveryCharge = cart.length === 0 ? 0 : subtotal >= freeThreshold ? 0 : baseFee;

  let discountAmount = 0;
  if (appliedCoupon && subtotal >= Number(appliedCoupon.min_order_amount || 0)) {
    discountAmount =
      appliedCoupon.discount_type === 'flat'
        ? Math.min(subtotal, Number(appliedCoupon.discount_value))
        : Math.round((subtotal * Number(appliedCoupon.discount_value)) / 100);
  }

  const finalTotal = Math.max(0, subtotal + deliveryCharge - discountAmount);
  const remainingForFree = Math.max(0, freeThreshold - subtotal);

  const handleValidateCoupon = async (codeToTest) => {
    const code = (codeToTest ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponError('');
    setCheckingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Coupon not applicable');
      onApplyCoupon(data.coupon);
      setCouponInput(data.coupon.code);
    } catch (err) {
      setCouponError(err.message);
    } finally {
      setCheckingCoupon(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2A2116]/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="relative z-10 w-full max-w-md bg-[#FFFDF5] h-full flex flex-col border-l border-[#D4AF37]/35 shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-white border-b border-[#D4AF37]/25 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/40 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-[#C5A253]" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#2A2116]">
                    Your Mithai Box
                  </h2>
                  <p className="text-[11px] uppercase tracking-wider text-[#6E5B42]">
                    {cart.reduce((s, i) => s + i.quantity, 0)} items selected
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="w-9 h-9 rounded-full bg-[#F9F5EA] flex items-center justify-center text-[#6E5B42] hover:text-[#2A2116] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            {cart.length > 0 && (
              <div className="px-6 py-3 bg-[#F9F5EA] border-b border-[#D4AF37]/20">
                <p className="text-xs text-[#6E5B42] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                  {remainingForFree === 0 ? (
                    <span className="font-medium text-[#B58D35]">
                      Complimentary Hyderabad delivery unlocked!
                    </span>
                  ) : (
                    <span>
                      Add <strong>{formatINR(remainingForFree)}</strong> more for complimentary
                      delivery
                    </span>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full rounded-full bg-white overflow-hidden border border-[#D4AF37]/20">
                  <div
                    className="h-full bg-gold-gradient transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.round((subtotal / freeThreshold) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-white border border-[#D4AF37]/35 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#D4AF37]" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#2A2116]">Your Cart is Empty</h3>
                  <p className="mt-2 text-sm text-[#6E5B42] max-w-xs">
                    Explore our handcrafted Kaju Katli, Telugu heritage Pootharekulu, and festive
                    gift boxes.
                  </p>
                </div>
              ) : (
                cart.map((item) => {
                  const unitPrice = calcPackPrice(item.product.price_per_kg, item.weightGrams);
                  return (
                    <div
                      key={`${item.product.id}-${item.weightGrams}`}
                      className="p-3.5 rounded-2xl bg-white border border-[#D4AF37]/25 shadow-sm flex gap-3.5"
                    >
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F9F5EA]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-serif text-lg font-semibold text-[#2A2116] truncate">
                            {item.product.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.weightGrams)}
                            aria-label="Remove item"
                            className="text-[#6E5B42] hover:text-[#8C3B2B] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Weight Switcher in Cart */}
                        <div className="mt-1.5 flex items-center gap-1">
                          {WEIGHT_OPTIONS.map((w) => (
                            <button
                              key={w.grams}
                              type="button"
                              onClick={() =>
                                onUpdateWeight(item.product.id, item.weightGrams, w.grams)
                              }
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer transition-all ${
                                item.weightGrams === w.grams
                                  ? 'bg-[#D4AF37] text-white border-[#D4AF37]'
                                  : 'bg-[#FFFDF5] text-[#6E5B42] border-[#D4AF37]/25'
                              }`}
                            >
                              {w.label}
                            </button>
                          ))}
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#D4AF37]/30 bg-[#FFFDF5] h-8 px-1">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.product.id, item.weightGrams, item.quantity - 1)
                              }
                              className="w-6 h-6 rounded-full flex items-center justify-center text-[#6E5B42] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.product.id, item.weightGrams, item.quantity + 1)
                              }
                              className="w-6 h-6 rounded-full flex items-center justify-center text-[#6E5B42] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#2A2116]">
                            {formatINR(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Totals & Coupon */}
            {cart.length > 0 && (
              <div className="p-6 bg-white border-t border-[#D4AF37]/30 space-y-4">
                {/* Coupon Box */}
                <div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-[#C5A253] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Promo code (e.g. BALAJI10)"
                        className="w-full pl-9 pr-3 py-2 rounded-full bg-[#FFFDF5] border border-[#D4AF37]/35 text-xs uppercase focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    {appliedCoupon ? (
                      <button
                        type="button"
                        onClick={() => {
                          onRemoveCoupon();
                          setCouponInput('');
                          setCouponError('');
                        }}
                        className="px-4 py-2 rounded-full border border-[#D4AF37] text-xs font-semibold text-[#6E5B42] cursor-pointer"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={checkingCoupon}
                        onClick={() => handleValidateCoupon()}
                        className="px-4 py-2 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/50 text-xs font-semibold text-[#B58D35] hover:bg-[#D4AF37] hover:text-white transition-all cursor-pointer"
                      >
                        Apply
                      </button>
                    )}
                  </div>

                  {/* Quick Available Coupon Chips */}
                  {!appliedCoupon && coupons && coupons.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {coupons.slice(0, 3).map((cp) => (
                        <button
                          key={cp.code}
                          type="button"
                          onClick={() => {
                            setCouponInput(cp.code);
                            handleValidateCoupon(cp.code);
                          }}
                          className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#FFFDF5] border border-dashed border-[#D4AF37]/60 text-[#B58D35] hover:bg-[#F9F5EA] cursor-pointer"
                        >
                          {cp.code} ({cp.discount_type === 'flat' ? `₹${cp.discount_value}` : `${cp.discount_value}%`} off)
                        </button>
                      ))}
                    </div>
                  )}

                  {couponError && <p className="mt-1.5 text-[11px] text-[#8C3B2B]">{couponError}</p>}
                  {appliedCoupon && (
                    <p className="mt-1.5 text-[11px] text-[#B58D35] font-medium">
                      Applied {appliedCoupon.code} — {appliedCoupon.title}
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-1.5 text-sm border-t border-[#D4AF37]/15 pt-3">
                  <div className="flex justify-between text-[#6E5B42]">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#6E5B42]">
                    <span>Delivery Charges</span>
                    <span>{deliveryCharge === 0 ? 'Complimentary' : formatINR(deliveryCharge)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#B58D35] font-medium">
                      <span>Coupon Discount ({appliedCoupon?.code})</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-[#2A2116] pt-2 border-t border-[#D4AF37]/20">
                    <span>Total Payable</span>
                    <span>{formatINR(finalTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onProceedCheckout}
                  className="w-full py-3.5 px-6 rounded-full bg-gold-gradient text-white text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
