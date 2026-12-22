import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Plus, Minus, ShoppingBag, Check } from 'lucide-react';
import { WEIGHT_OPTIONS, calcPackPrice, formatINR } from '../lib/format';

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  index = 0,
}) {
  const [selectedWeight, setSelectedWeight] = useState(500);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const packPrice = calcPackPrice(product.price_per_kg, selectedWeight);
  const outOfStock = !product.is_available || Number(product.stock_kg) <= 0;

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToCart(product, selectedWeight, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1300);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.28) }}
      className="group relative flex flex-col bg-white rounded-2xl border border-[#D4AF37]/30 overflow-hidden luxury-card-shadow luxury-card-shadow-hover transition-all duration-300 hover:-translate-y-1"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F9F5EA]">
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = '/images/hero-platter.jpg';
          }}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2A2116]/25 via-transparent to-transparent opacity-60 pointer-events-none" />

        {/* Badge */}
        {product.badge && (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-[#D4AF37]/55 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B58D35] shadow-sm">
            {product.badge}
          </span>
        )}

        {/* Wishlist Icon */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm border transition-all cursor-pointer ${
            isWishlisted
              ? 'bg-[#D4AF37] border-[#D4AF37] text-white'
              : 'bg-white/90 border-[#D4AF37]/35 text-[#6E5B42] hover:border-[#D4AF37] hover:text-[#B58D35]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>

        {outOfStock && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-white border border-[#D4AF37] text-xs font-semibold uppercase tracking-widest text-[#6E5B42]">
              Prepared Fresh Daily — Restocking
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-xl sm:text-[22px] font-semibold text-[#2A2116] leading-snug">
            {product.name}
          </h3>
          <span className="shrink-0 text-xs font-medium text-[#B58D35] bg-[#F9F5EA] border border-[#D4AF37]/30 px-2.5 py-0.5 rounded-full">
            {formatINR(product.price_per_kg)}/kg
          </span>
        </div>

        <p className="mt-2 text-xs sm:text-[13px] text-[#6E5B42] leading-relaxed line-clamp-2 flex-1">
          {product.description}
        </p>

        {/* Weight Selector (250g / 500g / 1kg) */}
        <div className="mt-4 pt-3 border-t border-[#D4AF37]/15">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="inline-flex rounded-full p-0.5 bg-[#FFFDF5] border border-[#D4AF37]/30">
              {WEIGHT_OPTIONS.map((opt) => {
                const active = selectedWeight === opt.grams;
                return (
                  <button
                    key={opt.grams}
                    type="button"
                    onClick={() => setSelectedWeight(opt.grams)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-gold-gradient text-white shadow-sm'
                        : 'text-[#6E5B42] hover:text-[#2A2116]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="text-right">
              <span className="text-base font-bold text-[#2A2116]">
                {formatINR(packPrice * qty)}
              </span>
            </div>
          </div>

          {/* Quantity Stepper + Add to Cart */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-full border border-[#D4AF37]/35 bg-[#FFFDF5] h-10 px-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#6E5B42] hover:bg-[#F9F5EA] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-semibold text-[#2A2116]">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#6E5B42] hover:bg-[#F9F5EA] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className={`flex-1 h-10 px-4 rounded-full text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                addedFeedback
                  ? 'bg-[#2A2116] text-[#F3DFA2]'
                  : 'bg-gold-gradient text-white hover:shadow-[0_8px_20px_-6px_rgba(197,162,83,0.7)]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
