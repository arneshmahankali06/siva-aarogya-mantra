import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, User, ShoppingBag, Menu, X, Sparkles } from 'lucide-react';
import { LotusEmblem } from './BrandMark';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Our Sweets', href: '#our-sweets' },
  { label: 'Traditional Specials', href: '#telugu-specials' },
  { label: 'About Us', href: '#about-us' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({
  settings,
  cartCount,
  onOpenCart,
  onOpenSearch,
  onOpenAccount,
  onNavigate,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Subtle Festive Gold Top Ticker */}
      {settings?.festivalOfferBanner && (
        <div className="bg-[#F9F5EA] border-b border-[#D4AF37]/25 px-4 py-1.5 text-center">
          <p className="text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#6E5B42] flex items-center justify-center gap-2 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="truncate">{settings.festivalOfferBanner}</span>
          </p>
        </div>
      )}

      {/* Main Sticky Navigation */}
      <div
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-[#D4AF37]/30 shadow-[0_8px_30px_rgba(197,162,83,0.1)]'
            : 'bg-[#FFFDF5]/90 backdrop-blur-md border-[#D4AF37]/15'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand Logo */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, '#home')}
            className="flex items-center gap-2 sm:gap-3 group min-w-0 flex-1 lg:flex-initial lg:shrink-0"
          >
            <div className="p-1 sm:p-1.5 rounded-full bg-white border border-[#D4AF37]/35 group-hover:border-[#D4AF37] transition-colors shrink-0">
              <LotusEmblem className="w-7 h-7 sm:w-9 sm:h-9" />
            </div>
            <div className="leading-tight min-w-0">
              <span className="font-serif text-base sm:text-2xl font-semibold tracking-wide text-[#2A2116] block truncate">
                {settings?.shopName || 'Sri Balaji Sweets'}
              </span>
              <span className="text-[8.5px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.26em] text-[#C5A253] block truncate">
                {settings?.city || 'Hyderabad, Telangana'}
              </span>
            </div>
          </a>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="relative text-sm font-medium text-[#2A2116]/85 hover:text-[#B58D35] transition-colors py-1 group"
              >
                {link.label}
                <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-[#D4AF37] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Right: Search, Account, Cart & Mobile Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search sweets"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-[#D4AF37]/25 bg-white hover:border-[#D4AF37] hover:bg-[#F9F5EA] text-[#2A2116] transition-all cursor-pointer"
            >
              <Search className="w-4 h-4 text-[#C5A253]" />
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Account, Orders & Admin Portal"
              title="Orders, Wishlist & Admin"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-[#D4AF37]/25 bg-white hover:border-[#D4AF37] hover:bg-[#F9F5EA] text-[#2A2116] transition-all cursor-pointer"
            >
              <User className="w-4 h-4 text-[#C5A253]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open shopping cart"
              className="relative h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full flex items-center gap-1.5 sm:gap-2 border border-[#D4AF37]/45 bg-white hover:bg-[#F9F5EA] text-[#2A2116] transition-all cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-[#C5A253]" />
              <span className="hidden sm:inline text-xs font-semibold tracking-wider uppercase">
                Cart
              </span>
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="min-w-[18px] sm:min-w-[20px] h-[18px] sm:h-5 px-1 sm:px-1.5 rounded-full bg-gold-gradient text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center border border-[#D4AF37]/30 bg-white text-[#2A2116] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b border-[#D4AF37]/30 shadow-lg overflow-hidden"
          >
            <div className="px-6 py-5 space-y-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="block py-2.5 px-3 rounded-lg text-base font-medium text-[#2A2116] hover:bg-[#F9F5EA] hover:text-[#B58D35] transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 border-t border-[#D4AF37]/20 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAccount();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-full border border-[#D4AF37]/40 text-xs font-semibold uppercase tracking-wider text-[#2A2116]"
                >
                  Orders & Admin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSearch();
                  }}
                  className="py-2.5 px-4 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/40 text-xs font-semibold uppercase tracking-wider text-[#C5A253]"
                >
                  Search
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
