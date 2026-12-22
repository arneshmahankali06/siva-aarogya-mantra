import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

const HERO_SWEETS_SHOWCASE = [
  { name: 'Kaju Katli', subtitle: 'Silver-Leaf Cashew Fudge', img: '/images/kaju-katli.jpg' },
  { name: 'Motichoor Laddu', subtitle: 'Saffron Pure Ghee Pearls', img: '/images/motichoor-laddu.jpg' },
  { name: 'Mysore Pak', subtitle: 'Melt-in-Mouth Royal Ghee', img: '/images/mysore-pak.jpg' },
  { name: 'Gulab Jamun', subtitle: 'Rose-Cardamom Nectar', img: '/images/gulab-jamun.jpg' },
  { name: 'Pootharekulu', subtitle: 'Atreyapuram Paper Sweet', img: '/images/pootharekulu.jpg' },
];

const GOLD_PARTICLES = [
  { top: '12%', left: '8%', size: 6, delay: '0s' },
  { top: '26%', left: '42%', size: 5, delay: '1.2s' },
  { top: '72%', left: '16%', size: 7, delay: '2.1s' },
  { top: '18%', left: '88%', size: 6, delay: '0.7s' },
  { top: '80%', left: '78%', size: 5, delay: '1.8s' },
  { top: '52%', left: '52%', size: 4, delay: '2.9s' },
];

export function HeroSection({ settings, onExplore, onOrderNow }) {
  const badge = settings?.heroBadge || 'THE ART OF TRADITIONAL INDIAN SWEETS';
  const heading = settings?.heroHeading || 'A Tradition of Sweetness, A Taste of Royalty.';
  const description =
    settings?.heroDescription ||
    'Discover the authentic flavours of India, crafted with love, premium ingredients and generations of tradition.';

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-ivory-silk border-b border-[#D4AF37]/20"
    >
      {/* Subtle Golden Decorative Pattern & Mandala Watermark */}
      <div className="absolute inset-0 heritage-pattern opacity-45 pointer-events-none" />
      <svg
        viewBox="0 0 600 600"
        className="absolute -right-28 -top-24 w-[520px] h-[520px] text-[#D4AF37]/[0.07] pointer-events-none"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="300" cy="300" r="260" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 8" />
        <circle cx="300" cy="300" r="200" stroke="currentColor" strokeWidth="1" />
        <circle cx="300" cy="300" r="140" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 5" />
        {[...Array(12)].map((_, idx) => (
          <ellipse
            key={idx}
            cx="300"
            cy="150"
            rx="34"
            ry="110"
            stroke="currentColor"
            strokeWidth="1"
            transform={`rotate(${idx * 30} 300 300)`}
          />
        ))}
      </svg>

      {/* Floating Subtle Gold Particles */}
      {GOLD_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          style={{
            top: p.top,
            left: p.left,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
          }}
          className="gold-particle absolute rounded-full bg-[#D4AF37] blur-[0.5px] pointer-events-none"
          aria-hidden="true"
        />
      ))}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Side: Editorial Typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-7"
          >
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-[#D4AF37]/40 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#B58D35]">
                {badge}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[1.08] tracking-tight text-[#2A2116]">
              {heading}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#6E5B42] max-w-xl font-light">
              {description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onExplore}
                className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-gold-gradient text-white text-sm font-semibold tracking-wider uppercase shadow-[0_12px_28px_-8px_rgba(197,162,83,0.6)] hover:shadow-[0_16px_34px_-8px_rgba(197,162,83,0.8)] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <span>Explore Our Sweets</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onOrderNow}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white border border-[#D4AF37] text-[#2A2116] text-sm font-semibold tracking-wider uppercase hover:bg-[#F9F5EA] transition-all cursor-pointer"
              >
                <span>Order Now</span>
              </button>
            </div>

            {/* Subtle Craft Pillar Strip */}
            <div className="pt-4 border-t border-[#D4AF37]/20 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs tracking-[0.14em] uppercase text-[#6E5B42]">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                Pure Cow Ghee Craft
              </span>
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                Authentic Telugu Mithai
              </span>
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                Hyderabad Fresh Dispatch
              </span>
            </div>
          </motion.div>

          {/* Right Side: Royal Golden Platter & Featured Mithai Arrangement */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 relative"
          >
            {/* Main Royal Serving Frame */}
            <div className="relative rounded-[28px] p-3 sm:p-4 bg-white border border-[#D4AF37]/40 luxury-card-shadow">
              <div className="relative aspect-[4/3] rounded-[20px] overflow-hidden bg-[#F9F5EA]">
                <img
                  src="/images/hero-platter.jpg"
                  alt="Royal assortment of Kaju Katli, Motichoor Laddu, Mysore Pak, Gulab Jamun, and Pootharekulu"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2A2116]/55 via-transparent to-transparent" />

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.26em] text-[#F3DFA2]">
                      Signature Royal Platter
                    </p>
                    <p className="font-serif text-xl sm:text-2xl font-medium">
                      Handcrafted Daily in Hyderabad
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-white/95 text-[#2A2116] text-[11px] font-semibold border border-[#D4AF37]">
                    250g • 500g • 1kg
                  </span>
                </div>
              </div>

              {/* 5 Signature Sweets Thumbnail Strip (Kaju Katli, Motichoor Laddu, Mysore Pak, Gulab Jamun, Pootharekulu) */}
              <div className="mt-3.5 grid grid-cols-5 gap-2">
                {HERO_SWEETS_SHOWCASE.map((sweet, idx) => (
                  <motion.button
                    key={sweet.name}
                    type="button"
                    onClick={onExplore}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 + idx * 0.08 }}
                    className="group text-left rounded-xl p-1.5 bg-[#FFFDF5] border border-[#D4AF37]/25 hover:border-[#D4AF37] transition-all cursor-pointer"
                  >
                    <div className="aspect-square rounded-lg overflow-hidden bg-[#F9F5EA] mb-1.5 ring-1 ring-[#D4AF37]/25">
                      <img
                        src={sweet.img}
                        alt={sweet.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <p className="font-serif text-xs sm:text-[13px] font-semibold text-[#2A2116] truncate leading-tight">
                      {sweet.name}
                    </p>
                    <p className="hidden sm:block text-[9px] text-[#6E5B42] truncate">
                      {sweet.subtitle}
                    </p>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
