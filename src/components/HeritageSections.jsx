import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  BookOpen,
  Clock,
  Gift,
  Star,
  ChevronLeft,
  ChevronRight,
  Quote,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { GoldDivider } from './BrandMark';
import { formatINR } from '../lib/format';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Crown,
    title: 'Premium Ingredients',
    description:
      'Carefully selected ingredients — pure clarified cow ghee, whole cashews, aromatic saffron, and organic jaggery.',
  },
  {
    icon: BookOpen,
    title: 'Authentic Taste',
    description:
      'Traditional Indian recipes honoring classic Telugu and pan-Indian culinary proportions without shortcuts.',
  },
  {
    icon: Clock,
    title: 'Freshly Prepared',
    description:
      'Freshness and quality in every bite, prepared in small batches daily for unmistakable aroma and texture.',
  },
  {
    icon: Gift,
    title: 'Beautiful Packaging',
    description:
      'Premium packaging for gifting, finished in ivory-and-gold keepsake boxes worthy of every milestone.',
  },
];

const GIFT_OCCASIONS = [
  {
    id: 'diwali',
    name: 'Diwali',
    subtitle: 'Illuminated Gold Hampers',
    detail: 'Curated assorted Kaju Katli, Motichoor Laddu & dry-fruit mithai boxes finished with satin gold ribbons.',
  },
  {
    id: 'sankranti',
    name: 'Sankranti',
    subtitle: 'Telugu Harvest Heritage',
    detail: 'Authentic Ariselu, Pootharekulu, Sunnundalu & Bobbatlu assortments celebrating harvest traditions.',
  },
  {
    id: 'weddings',
    name: 'Weddings',
    subtitle: 'Shagun & Tambulam Boxes',
    detail: 'Bespoke ivory-and-gold wedding invitation and return-gift hampers tailored to your family celebration.',
  },
  {
    id: 'birthdays',
    name: 'Birthdays',
    subtitle: 'Sweet Milestone Moments',
    detail: 'Handpicked family favourite assortments ready to share joy across generations.',
  },
  {
    id: 'corporate',
    name: 'Corporate Gifting',
    subtitle: 'Executive Luxury Collections',
    detail: 'Refined, dignified mithai gift boxes crafted for client appreciation and team milestones.',
  },
  {
    id: 'family',
    name: 'Family Celebrations',
    subtitle: 'Togetherness & Blessings',
    detail: 'Housewarmings, engagements, and festive Sunday gatherings elevated with timeless flavours.',
  },
];

export function HeritageSections({
  settings,
  giftProducts,
  reviews,
  onAddGiftToCart,
  onExploreGifts,
}) {
  const [selectedOccasion, setSelectedOccasion] = useState(GIFT_OCCASIONS[0]);
  const [reviewIndex, setReviewIndex] = useState(0);

  const visibleReviews = reviews && reviews.length > 0 ? reviews : [];
  const nextReview = () =>
    setReviewIndex((i) => (visibleReviews.length ? (i + 1) % visibleReviews.length : 0));
  const prevReview = () =>
    setReviewIndex((i) =>
      visibleReviews.length ? (i - 1 + visibleReviews.length) % visibleReviews.length : 0
    );

  return (
    <>
      {/* SECTION 7: WHY CHOOSE SRI BALAJI SWEETS */}
      <section className="py-16 sm:py-22 bg-[#FFFDF5] border-b border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A253]">
              The Royal Standard
            </span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-[#2A2116]">
              Why Choose Sri Balaji Sweets?
            </h2>
            <GoldDivider />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="p-7 rounded-2xl bg-white border border-[#D4AF37]/30 luxury-card-shadow text-center hover:border-[#D4AF37] transition-all"
                >
                  <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/45 flex items-center justify-center text-[#C5A253]">
                    <Icon className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-[#6E5B42] leading-relaxed font-light">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 8: FESTIVAL & GIFTING SECTION */}
      <section id="gifting" className="py-16 sm:py-24 bg-white border-b border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left: Visual Gold-Ribbon Gift Box Showcase */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-[28px] p-3.5 bg-[#FFFDF5] border border-[#D4AF37]/40 luxury-card-shadow">
                <div className="relative aspect-[4/3] rounded-[20px] overflow-hidden bg-[#F9F5EA]">
                  <img
                    src="/images/gift-box.jpg"
                    alt="Luxury gold-ribbon Sri Balaji Sweets gift box"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2A2116]/60 via-transparent to-transparent" />
                  {/* Decorative Gold Ribbon Corner Accent */}
                  <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#D4AF37] text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B58D35] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Bespoke Gold Ribbon Boxes
                  </div>
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-[#F3DFA2]">
                      {selectedOccasion.name} Collection
                    </p>
                    <p className="font-serif text-2xl sm:text-3xl font-medium">
                      {selectedOccasion.subtitle}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-white/85 max-w-md">
                      {selectedOccasion.detail}
                    </p>
                  </div>
                </div>

                {/* Shoppable Gift Box Quick Cards */}
                {giftProducts && giftProducts.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {giftProducts.slice(0, 2).map((box) => (
                      <div
                        key={box.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#D4AF37]/30"
                      >
                        <div className="min-w-0">
                          <p className="font-serif text-base font-semibold text-[#2A2116] truncate">
                            {box.name}
                          </p>
                          <p className="text-xs text-[#B58D35] font-semibold">
                            {formatINR(box.price_per_kg)} / 1kg Box
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAddGiftToCart(box, 1000, 1)}
                          className="shrink-0 px-3 py-2 rounded-full bg-gold-gradient text-white text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:shadow-md transition-all"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Add Box
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Right: Occasion Selector & CTA */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 space-y-6"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A253]">
                Festival &amp; Luxury Gifting
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#2A2116] leading-tight">
                {settings?.festivalHeading || 'Make Every Celebration Sweeter.'}
              </h2>
              <p className="text-sm sm:text-base text-[#6E5B42] leading-relaxed font-light">
                {settings?.festivalDescription ||
                  'Bespoke ivory-and-gold mithai gift hampers crafted for Diwali, Sankranti, weddings, milestone birthdays, and executive corporate gifting.'}
              </p>

              {/* 6 Occasion Collection Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {GIFT_OCCASIONS.map((occ) => {
                  const active = selectedOccasion.id === occ.id;
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => setSelectedOccasion(occ)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#F9F5EA] border-[#D4AF37] shadow-sm'
                          : 'bg-white border-[#D4AF37]/25 hover:border-[#D4AF37]/70'
                      }`}
                    >
                      <p className="font-serif text-lg font-semibold text-[#2A2116]">{occ.name}</p>
                      <p className="text-[11px] text-[#6E5B42] truncate">{occ.subtitle}</p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onExploreGifts}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gold-gradient text-white text-xs sm:text-sm font-semibold uppercase tracking-wider shadow-[0_10px_25px_-6px_rgba(197,162,83,0.6)] hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <Gift className="w-4 h-4" />
                  <span>Explore Gift Boxes</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 9: ABOUT US */}
      <section
        id="about-us"
        className="relative py-16 sm:py-24 bg-[#FFFDF5] border-b border-[#D4AF37]/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 space-y-6 order-2 lg:order-1"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A253]">
                Our Philosophy
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#2A2116]">
                {settings?.aboutHeading || 'Tradition Served With Love.'}
              </h2>
              <div className="w-20 h-[1.5px] bg-[#D4AF37]" />
              <p className="text-base sm:text-lg text-[#4A3B28] leading-[1.85] font-light">
                {settings?.aboutDescription ||
                  "At Sri Balaji Sweets, we believe that every sweet tells a story. Inspired by India's rich culinary heritage, we bring together traditional recipes, carefully selected ingredients and a passion for creating unforgettable flavours. From timeless Telugu delicacies to beloved Indian sweets, every creation celebrates happiness, tradition and togetherness."}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-3">
                <div className="p-4 rounded-xl bg-white border border-[#D4AF37]/25">
                  <p className="font-serif text-2xl font-semibold text-[#B58D35]">Hyderabad</p>
                  <p className="text-xs text-[#6E5B42] mt-0.5">Telangana Culinary Craft</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#D4AF37]/25">
                  <p className="font-serif text-2xl font-semibold text-[#B58D35]">Pure Craft</p>
                  <p className="text-xs text-[#6E5B42] mt-0.5">Handcrafted Fresh Daily</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6 order-1 lg:order-2"
            >
              <div className="rounded-[28px] p-3.5 bg-white border border-[#D4AF37]/35 luxury-card-shadow">
                <div className="aspect-[4/3] rounded-[20px] overflow-hidden bg-[#F9F5EA]">
                  <img
                    src="/images/about-craft.jpg"
                    alt="Traditional Indian sweet-making craft at Sri Balaji Sweets"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 10: CUSTOMER TESTIMONIALS */}
      <section className="py-16 sm:py-22 bg-white border-b border-[#D4AF37]/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A253]">
              Words of Delight
            </span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-[#2A2116]">
              Patron Reflections
            </h2>
            <p className="mt-2 inline-block px-3.5 py-1 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/35 text-[11px] font-medium text-[#6E5B42]">
              Demonstration Content — Sample customer reviews shown until replaced with verified reviews
            </p>
            <GoldDivider />
          </div>

          {visibleReviews.length > 0 && (
            <div className="relative">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[0, 1].map((offset) => {
                  const rev = visibleReviews[(reviewIndex + offset) % visibleReviews.length];
                  return (
                    <motion.div
                      key={`${rev.id}-${offset}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="relative p-8 rounded-2xl bg-white border border-[#D4AF37]/35 luxury-card-shadow flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <Quote className="w-8 h-8 text-[#D4AF37] fill-[#D4AF37]/15" />
                          <div className="flex items-center gap-1">
                            {[...Array(rev.rating || 5)].map((_, sIdx) => (
                              <Star
                                key={sIdx}
                                className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]"
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm sm:text-base text-[#3D3122] leading-relaxed italic font-light">
                          “{rev.comment}”
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#D4AF37]/20 flex items-center justify-between">
                        <div>
                          <p className="font-serif text-lg font-semibold text-[#2A2116]">
                            {rev.customer_name}
                          </p>
                          <p className="text-xs text-[#6E5B42]">{rev.city}</p>
                        </div>
                        {rev.is_demo && (
                          <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FFFDF5] border border-[#D4AF37]/30 text-[#B58D35]">
                            Sample Review
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={prevReview}
                  aria-label="Previous testimonial"
                  className="w-10 h-10 rounded-full bg-white border border-[#D4AF37]/40 flex items-center justify-center text-[#2A2116] hover:bg-[#F9F5EA] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-[#C5A253]" />
                </button>
                <div className="flex items-center gap-2">
                  {visibleReviews.map((r, idx) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setReviewIndex(idx)}
                      aria-label={`View testimonial ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === reviewIndex ? 'w-7 bg-[#D4AF37]' : 'w-2 bg-[#D4AF37]/30'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={nextReview}
                  aria-label="Next testimonial"
                  className="w-10 h-10 rounded-full bg-white border border-[#D4AF37]/40 flex items-center justify-center text-[#2A2116] hover:bg-[#F9F5EA] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-[#C5A253]" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
