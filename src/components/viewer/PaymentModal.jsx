import React, { useEffect, useState } from 'react';
import {
  X,
  Smartphone,
  CreditCard,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  Play,
  LockOpen,
} from 'lucide-react';
import { purchaseVideo, getViewerId } from '../../lib/api';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI', sub: 'GPay / PhonePe / Paytm', icon: Smartphone },
  { id: 'Card', label: 'Card', sub: 'Visa / Mastercard / RuPay', icon: CreditCard },
  { id: 'NetBanking', label: 'NetBanking', sub: 'HDFC / ICICI / SBI / Axis', icon: Landmark },
];

export function PaymentModal({ video, onClose, onPurchased, onWatchUnlocked }) {
  const [method, setMethod] = useState('UPI');
  const [payerName, setPayerName] = useState('Aarogya Member');
  const [payerEmail, setPayerEmail] = useState('viewer@example.com');
  const [upiId, setUpiId] = useState('wellness@okicici');
  const [cardLast4, setCardLast4] = useState('4242 4242 4242 4242');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [unlockedResult, setUnlockedResult] = useState(null);

  useEffect(() => {
    setError('');
    setUnlockedResult(null);
    setSubmitting(false);
  }, [video?.id]);

  useEffect(() => {
    if (!video) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, submitting, onClose]);

  if (!video) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await purchaseVideo(video.id, {
        viewerId: getViewerId(),
        payerName: payerName.trim() || 'Viewer',
        payerEmail: payerEmail.trim() || 'viewer@example.com',
        paymentMethod: method,
      });
      setUnlockedResult(res);
      if (typeof onPurchased === 'function') {
        onPurchased(res);
      }
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F241B]/75 p-4 backdrop-blur-md"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Unlock Paid Episode"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#0F5132]/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#0F5132]/10 bg-[#F7FAF7] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#10B981]" />
            <span className="font-display text-base font-bold text-[#11221B]">
              Unlock Main Video • Instant Access
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close payment modal"
            className="rounded-full border border-[#0F5132]/15 bg-white p-1.5 text-[#42554E] transition hover:text-[#11221B] disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {unlockedResult ? (
          <div className="p-6 text-center sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold text-[#11221B]">
              Main Video Unlocked!
            </h3>
            <p className="mt-2 text-sm text-[#52645D]">
              <span className="font-semibold text-[#11221B]">{video.heading}</span> is now
              unlocked with <span className="font-semibold text-[#0F5132]">Unlimited Access</span>{' '}
              on your device.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-4 py-1.5 text-xs font-semibold text-[#0F5132]">
              <LockOpen className="h-3.5 w-3.5" />
              <span>Persisted across reloads • Unlimited re-watches</span>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onWatchUnlocked(unlockedResult.video || video)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F5132] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#0D6E42] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Watch Main Video Now</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-xl border border-[#0F5132]/15 bg-[#F4F8F5] px-5 py-3.5 text-sm font-semibold text-[#11221B] transition hover:bg-[#E7EFE9] cursor-pointer"
              >
                Back to Stacks
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            {/* Order Summary */}
            <div className="rounded-2xl border border-[#0F5132]/10 bg-[#F4F8F5] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                    {video.category || video.seriesTag || 'Siva Aarogya Mantra'}
                  </div>
                  <div className="font-display mt-1 text-base font-bold text-[#11221B]">
                    {video.heading}
                  </div>
                  <div className="mt-1 text-xs text-[#52645D]">
                    One-time payment • Watch full main video anytime
                  </div>
                </div>
                <div className="font-mono-stat shrink-0 text-xl font-extrabold text-[#D97706]">
                  ₹{Number(video.price || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="mt-5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#52645D]">
                Select Payment Mode (Demo Checkout)
              </label>
              <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                {PAYMENT_METHODS.map((item) => {
                  const Icon = item.icon;
                  const active = method === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMethod(item.id)}
                      className={`flex flex-col items-start rounded-2xl border p-3 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#10B981] bg-[#ECFDF5] text-[#11221B]'
                          : 'border-[#0F5132]/10 bg-[#F7FAF7] text-[#52645D] hover:border-[#0F5132]/25 hover:text-[#11221B]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${active ? 'text-[#0F5132]' : 'text-[#7A8C85]'}`}
                      />
                      <span className="mt-2 text-xs font-bold">{item.label}</span>
                      <span className="mt-0.5 text-[10px] leading-tight opacity-80">
                        {item.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Method-specific Inputs */}
            <div className="mt-4 space-y-3">
              {method === 'UPI' && (
                <div>
                  <label className="block text-xs font-medium text-[#42554E]">
                    UPI ID (Demo)
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@okicici"
                    className="mt-1.5 w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3.5 py-2.5 text-sm text-[#11221B] outline-none focus:border-[#10B981]"
                  />
                </div>
              )}

              {method === 'Card' && (
                <div>
                  <label className="block text-xs font-medium text-[#42554E]">
                    Card Number (Demo)
                  </label>
                  <input
                    type="text"
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value)}
                    className="font-mono-stat mt-1.5 w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3.5 py-2.5 text-sm text-[#11221B] outline-none focus:border-[#10B981]"
                  />
                </div>
              )}

              {method === 'NetBanking' && (
                <div>
                  <label className="block text-xs font-medium text-[#42554E]">
                    Select Bank (Demo)
                  </label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3.5 py-2.5 text-sm text-[#11221B] outline-none focus:border-[#10B981]"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="State Bank of India">State Bank of India</option>
                    <option value="Axis Bank">Axis Bank</option>
                  </select>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#42554E]">Your Name</label>
                  <input
                    type="text"
                    required
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3.5 py-2.5 text-sm text-[#11221B] outline-none focus:border-[#10B981]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#42554E]">
                    Email Receipt
                  </label>
                  <input
                    type="email"
                    required
                    value={payerEmail}
                    onChange={(e) => setPayerEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#0F5132]/15 bg-[#F7FAF7] px-3.5 py-2.5 text-sm text-[#11221B] outline-none focus:border-[#10B981]"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F5132] to-[#10B981] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Processing Payment...'
                : `Pay ₹${Number(video.price || 0).toLocaleString('en-IN')} & Unlock Main Video`}
            </button>

            <p className="mt-3 text-center text-[11px] text-[#52645D]">
              Demo checkout simulation — no real money is charged. Access persists on your browser.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
