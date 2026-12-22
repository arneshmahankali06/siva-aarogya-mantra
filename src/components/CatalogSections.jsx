import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, X, ArrowUpRight } from 'lucide-react';
import { GoldDivider } from './BrandMark';
import { ProductCard } from './ProductCard';

export function CatalogSections({
  products,
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onClearFilters,
  wishlist,
  onToggleWishlist,
  onAddToCart,
}) {
  const bestsellers = products.filter((p) => p.section_type === 'bestseller');
  const teluguSpecials = products.filter((p) => p.section_type === 'telugu');
  const additionalRegular = products.filter((p) => p.section_type === 'regular');

  const isFiltering = Boolean(activeCategory || searchQuery.trim());

  const filteredProducts = products.filter((p) => {
    const matchesCat =
      !activeCategory ||
      p.category_slug === activeCategory ||
      (Array.isArray(p.tags) && p.tags.includes(activeCategory));

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.badge || '').toLowerCase().includes(q) ||
      p.category_slug.toLowerCase().includes(q);

    return matchesCat && matchesSearch;
  });

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory);

  return (
    <>
      {/* SECTION 4: BESTSELLING SWEETS / FILTERED RESULTS */}
      <section id="our-sweets" className="py-16 sm:py-22 bg-white border-b border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A253]">
              <Sparkles className="w-3.5 h-3.5" />
              {isFiltering ? 'Curated Selection' : 'Signature Mithai Collection'}
            </span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-[#2A2116]">
              {activeCategoryObj
                ? activeCategoryObj.name
                : searchQuery
                  ? `Results for “${searchQuery}”`
                  : 'Our Customer Favourites'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5B42] font-light">
              {activeCategoryObj
                ? activeCategoryObj.description
                : 'Handpicked delicacies loved by sweet enthusiasts.'}
            </p>
            <GoldDivider />

            {isFiltering && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <span className="text-xs text-[#6E5B42]">
                  Showing {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'delicacy' : 'delicacies'}
                </span>
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/45 text-xs font-semibold text-[#B58D35] hover:bg-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  View Full Menu
                </button>
              </div>
            )}
          </div>

          {isFiltering ? (
            filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-14 px-6 rounded-2xl bg-[#FFFDF5] border border-[#D4AF37]/30">
                <p className="font-serif text-2xl text-[#2A2116]">
                  No sweets matched your current filter.
                </p>
                <p className="mt-2 text-sm text-[#6E5B42]">
                  Explore our complete collection of bestselling mithai and Telugu heritage specials.
                </p>
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="mt-5 px-6 py-2.5 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...bestsellers, ...additionalRegular].map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={idx}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: TRADITIONAL TELUGU SPECIALS */}
      <section
        id="telugu-specials"
        className="relative py-16 sm:py-24 bg-[#FFFDF5] border-b border-[#D4AF37]/25"
      >
        <div className="absolute inset-0 heritage-pattern opacity-35 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#D4AF37]/40 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B58D35]">
              Andhra &amp; Telangana Heritage
            </span>
            <h2 className="mt-4 font-serif text-3xl sm:text-5xl font-semibold text-[#2A2116]">
              A Taste of Our Telugu Heritage
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5B42] font-light">
              Time-honoured coastal Andhra and Telangana delicacies crafted with organic jaggery,
              rice-starch sheets, and pure clarified ghee.
            </p>
            <GoldDivider />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {teluguSpecials.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: SHOP BY CATEGORY */}
      <section id="categories" className="py-16 sm:py-22 bg-white border-b border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A253]">
              Curated Collections
            </span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-[#2A2116]">
              Shop by Category
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5B42] font-light">
              Select a traditional craft style to explore authentic sweets prepared fresh in our
              Hyderabad kitchen.
            </p>
            <GoldDivider />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat, idx) => {
              const isSelected = activeCategory === cat.slug;
              return (
                <motion.button
                  key={cat.slug}
                  type="button"
                  onClick={() => onSelectCategory(cat.slug)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.04 }}
                  className={`group relative text-left rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer luxury-card-shadow ${
                    isSelected
                      ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/30 bg-[#FFFDF5]'
                      : 'border-[#D4AF37]/25 bg-white hover:border-[#D4AF37]'
                  }`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#F9F5EA]">
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2A2116]/75 via-[#2A2116]/20 to-transparent" />
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 border border-[#D4AF37]/50 flex items-center justify-center text-[#B58D35] opacity-90 group-hover:bg-[#D4AF37] group-hover:text-white transition-all">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h3 className="font-serif text-xl font-semibold leading-tight">
                        {cat.name}
                      </h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#6E5B42] leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
