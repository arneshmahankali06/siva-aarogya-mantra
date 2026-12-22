import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Search,
  ShoppingBag,
  Heart,
  PackageSearch,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { formatINR, calcPackPrice, weightLabel } from '../lib/format';

export function SearchModal({ open, onClose, products, onAddToCart, onApplySearch }) {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const matches = products
    .filter((p) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category_slug.toLowerCase().includes(q)
      );
    })
    .slice(0, 8);

  return (
    <div className="fixed inset-0 z-[80] bg-[#2A2116]/45 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24">
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-[#FFFDF5] rounded-3xl border border-[#D4AF37]/45 shadow-2xl overflow-hidden"
      >
        <div className="p-4 sm:p-5 bg-white border-b border-[#D4AF37]/25 flex items-center gap-3">
          <Search className="w-5 h-5 text-[#C5A253] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kaju Katli, Pootharekulu, Ariselu, Laddus..."
            className="flex-1 text-sm sm:text-base text-[#2A2116] bg-transparent focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-9 h-9 rounded-full bg-[#F9F5EA] flex items-center justify-center text-[#6E5B42] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 max-h-[60vh] overflow-y-auto space-y-2.5">
          {matches.length === 0 ? (
            <p className="text-center py-8 text-sm text-[#6E5B42]">
              No delicacies matched “{query}”.
            </p>
          ) : (
            matches.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-[#D4AF37]/20 hover:border-[#D4AF37] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#F9F5EA]"
                  />
                  <div className="min-w-0">
                    <h4 className="font-serif text-lg font-semibold text-[#2A2116] truncate">
                      {p.name}
                    </h4>
                    <p className="text-xs text-[#6E5B42]">
                      {formatINR(p.price_per_kg)}/kg • 500g pack:{' '}
                      {formatINR(calcPackPrice(p.price_per_kg, 500))}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(p, 500, 1);
                  }}
                  className="shrink-0 px-3.5 py-2 rounded-full bg-gold-gradient text-white text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Add 500g
                </button>
              </div>
            ))
          )}
        </div>

        {query.trim() && (
          <div className="px-5 py-3 bg-[#F9F5EA] border-t border-[#D4AF37]/20 flex justify-end">
            <button
              type="button"
              onClick={() => {
                onApplySearch(query);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B58D35] hover:underline cursor-pointer"
            >
              <span>Filter all results on page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function AccountModal({
  open,
  onClose,
  products,
  wishlist,
  recentOrderNumber,
  onToggleWishlist,
  onAddToCart,
  onOpenAdmin,
}) {
  const [tab, setTab] = useState('orders'); // 'orders' | 'wishlist'
  const [orderLookup, setOrderLookup] = useState(recentOrderNumber || '');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    if (!orderLookup.trim()) return;
    setLookupError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(orderLookup.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order not found');
      setTrackedOrder(data.order);
    } catch (err) {
      setTrackedOrder(null);
      setLookupError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[80] bg-[#2A2116]/45 backdrop-blur-xs flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-xl bg-[#FFFDF5] rounded-3xl border border-[#D4AF37]/45 shadow-2xl overflow-hidden"
        >
          <div className="px-6 py-5 bg-white border-b border-[#D4AF37]/25 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">
                Patron Account
              </h3>
              <p className="text-xs text-[#6E5B42]">
                Track orders, view your saved sweets, or sign in as Store Administrator
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close account modal"
              className="w-9 h-9 rounded-full bg-[#F9F5EA] flex items-center justify-center text-[#6E5B42] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="px-6 pt-4 flex gap-2 border-b border-[#D4AF37]/20 bg-white">
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`pb-3 px-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                tab === 'orders'
                  ? 'border-[#D4AF37] text-[#B58D35]'
                  : 'border-transparent text-[#6E5B42]'
              }`}
            >
              <PackageSearch className="w-3.5 h-3.5" />
              Track Order
            </button>
            <button
              type="button"
              onClick={() => setTab('wishlist')}
              className={`pb-3 px-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                tab === 'wishlist'
                  ? 'border-[#D4AF37] text-[#B58D35]'
                  : 'border-transparent text-[#6E5B42]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              Wishlist ({wishlistedProducts.length})
            </button>
          </div>

          <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
            {tab === 'orders' ? (
              <div className="space-y-4">
                <form onSubmit={handleTrackOrder} className="flex gap-2">
                  <input
                    type="text"
                    value={orderLookup}
                    onChange={(e) => setOrderLookup(e.target.value.toUpperCase())}
                    placeholder="Enter Order Reference (e.g. SBS-26123456)"
                    className="flex-1 px-4 py-2.5 rounded-full bg-white border border-[#D4AF37]/35 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? '...' : 'Track'}
                  </button>
                </form>

                {lookupError && <p className="text-xs text-[#8C3B2B]">{lookupError}</p>}

                {trackedOrder && (
                  <div className="p-4 rounded-2xl bg-white border border-[#D4AF37]/35 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-xl font-semibold text-[#2A2116]">
                        {trackedOrder.order_number}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/45 text-[11px] font-semibold text-[#B58D35]">
                        {trackedOrder.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E5B42]">
                      {trackedOrder.customer_name} • {trackedOrder.delivery_address}
                    </p>
                    <div className="pt-2 border-t border-[#D4AF37]/15 space-y-1 text-xs">
                      {trackedOrder.items?.map((it, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {it.product_name} ({weightLabel(it.weight_grams)}) × {it.quantity}
                          </span>
                          <span className="font-semibold">{formatINR(it.line_total)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-bold text-sm pt-2 text-[#2A2116]">
                        <span>Total</span>
                        <span>{formatINR(trackedOrder.total_amount)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : wishlistedProducts.length === 0 ? (
              <p className="text-center py-6 text-sm text-[#6E5B42]">
                Tap the heart icon on any sweet to save it to your wishlist.
              </p>
            ) : (
              <div className="space-y-3">
                {wishlistedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-[#D4AF37]/25"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-serif text-lg font-semibold truncate">{p.name}</p>
                        <p className="text-xs text-[#B58D35]">{formatINR(p.price_per_kg)}/kg</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAddToCart(p, 500, 1)}
                        className="px-3 py-1.5 rounded-full bg-gold-gradient text-white text-[11px] font-semibold uppercase cursor-pointer"
                      >
                        Add 500g
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(p.id)}
                        className="text-xs text-[#6E5B42] hover:text-[#8C3B2B] cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Admin Portal Entry */}
            <div className="pt-4 border-t border-[#D4AF37]/25 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-[#6E5B42]">
                <Shield className="w-4 h-4 text-[#C5A253]" />
                <span>Store Management &amp; Pricing Portal</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="px-4 py-2 rounded-full bg-white border border-[#D4AF37] text-xs font-semibold uppercase tracking-wider text-[#B58D35] hover:bg-[#F9F5EA] cursor-pointer"
              >
                Open Admin
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
