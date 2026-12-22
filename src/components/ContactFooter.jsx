import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
  X,
} from 'lucide-react';
import { LotusEmblem, GoldDivider } from './BrandMark';
import { buildWhatsAppUrl } from '../lib/format';

export function ContactAndFooter({ settings, categories, onSelectCategory, onNavigate, onOpenAdmin }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [legalModal, setLegalModal] = useState(null); // 'privacy' | 'terms' | null

  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    settings?.mapQuery || 'Hyderabad, Telangana, India'
  )}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  const whatsappHref = buildWhatsAppUrl(
    settings?.whatsappNumber,
    `Namaste ${settings?.shopName || 'Sri Balaji Sweets'}, I would like to place a sweet order.`
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message');
      setSubmitted(true);
      setForm({ name: '', phone: '', email: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* SECTION 12: CONTACT & LOCATION */}
      <section id="contact" className="py-16 sm:py-24 bg-[#FFFDF5] border-b border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A253]">
              Hyderabad Boutique
            </span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-[#2A2116]">
              Visit Sri Balaji Sweets
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5B42] font-light">
              Experience handcrafted traditional mithai in Hyderabad, Telangana, or place bespoke
              festive &amp; wedding orders directly with our team.
            </p>
            <GoldDivider />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Store Details + Google Maps */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="p-7 rounded-2xl bg-white border border-[#D4AF37]/35 luxury-card-shadow space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#C5A253]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#2A2116]">
                      Store Location ({settings?.city || 'Hyderabad, Telangana'})
                    </h3>
                    <p className="mt-1 text-sm text-[#6E5B42]">
                      {settings?.shopAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-[#C5A253]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#2A2116]">
                      Telephone &amp; Direct Orders
                    </h3>
                    <p className="mt-1 text-sm text-[#6E5B42]">{settings?.phoneNumber}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#F9F5EA] border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#C5A253]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#2A2116]">
                      Business Hours
                    </h3>
                    <p className="mt-1 text-sm text-[#6E5B42]">{settings?.businessHours}</p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gold-gradient text-white text-xs font-semibold uppercase tracking-wider shadow-sm hover:shadow-md transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Order on WhatsApp</span>
                  </a>
                  <span className="text-[11px] text-[#6E5B42]">
                    Address &amp; phone are editable via Admin Dashboard
                  </span>
                </div>
              </div>

              {/* Google Maps Integration */}
              <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/35 bg-white luxury-card-shadow flex-1 min-h-[260px]">
                <iframe
                  title="Sri Balaji Sweets Location Map — Hyderabad, Telangana"
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full min-h-[260px] border-0"
                />
              </div>
            </div>

            {/* Right: Contact & Custom Gifting Inquiry Form */}
            <div className="lg:col-span-6">
              <div className="h-full p-7 sm:p-9 rounded-2xl bg-white border border-[#D4AF37]/35 luxury-card-shadow">
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A2116]">
                  Send an Inquiry
                </h3>
                <p className="mt-1.5 text-sm text-[#6E5B42] font-light">
                  Planning a wedding, festival gathering, or corporate mithai order? Leave us a note
                  and our team will respond promptly.
                </p>

                {submitted ? (
                  <div className="mt-8 p-6 rounded-2xl bg-[#FFFDF5] border border-[#D4AF37]/40 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-[#C5A253] mx-auto" />
                    <h4 className="font-serif text-2xl font-semibold text-[#2A2116]">
                      Thank You for Reaching Out
                    </h4>
                    <p className="text-sm text-[#6E5B42]">
                      Your message has been received by Sri Balaji Sweets.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="px-5 py-2 rounded-full border border-[#D4AF37] text-xs font-semibold uppercase tracking-wider text-[#2A2116] cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 focus:outline-none focus:border-[#D4AF37] text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="Your contact number"
                          className="w-full px-4 py-3 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 focus:outline-none focus:border-[#D4AF37] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1.5">
                          Email (Optional)
                        </label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="you@example.com"
                          className="w-full px-4 py-3 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 focus:outline-none focus:border-[#D4AF37] text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5B42] mb-1.5">
                        Message or Bulk Order Details *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Tell us about the sweets, quantities, or occasion..."
                        className="w-full px-4 py-3 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/35 focus:outline-none focus:border-[#D4AF37] text-sm resize-none"
                      />
                    </div>

                    {error && (
                      <p className="text-xs text-[#8C3B2B] bg-[#F9F5EA] px-3 py-2 rounded-lg border border-[#D4AF37]/40">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 px-6 rounded-full bg-gold-gradient text-white text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 13: LUXURY IVORY & ROYAL GOLD FOOTER */}
      <footer className="bg-[#F9F5EA] border-t border-[#D4AF37]/35 text-[#2A2116]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-full bg-white border border-[#D4AF37]/40">
                  <LotusEmblem className="w-9 h-9" />
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">
                    {settings?.shopName || 'Sri Balaji Sweets'}
                  </h3>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#B58D35]">
                    {settings?.city || 'Hyderabad, Telangana'}
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#6E5B42] leading-relaxed font-light max-w-sm">
                Premium traditional Indian sweets and authentic Telugu mithai crafted with pure
                ingredients, timeless recipes, and celebratory elegance.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={settings?.instagramUrl || 'https://instagram.com'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-white border border-[#D4AF37]/40 flex items-center justify-center text-[#B58D35] hover:bg-[#D4AF37] hover:text-white transition-all"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href={settings?.facebookUrl || 'https://facebook.com'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-white border border-[#D4AF37]/40 flex items-center justify-center text-[#B58D35] hover:bg-[#D4AF37] hover:text-white transition-all"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-full bg-white border border-[#D4AF37]/40 flex items-center justify-center text-[#B58D35] hover:bg-[#D4AF37] hover:text-white transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick Navigation */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="font-serif text-lg font-semibold text-[#2A2116]">Quick Links</h4>
              <ul className="space-y-2 text-sm text-[#6E5B42]">
                {[
                  ['Home', '#home'],
                  ['Our Sweets', '#our-sweets'],
                  ['Traditional Specials', '#telugu-specials'],
                  ['Festival Gifting', '#gifting'],
                  ['About Us', '#about-us'],
                  ['Contact', '#contact'],
                ].map(([label, href]) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(href);
                      }}
                      className="hover:text-[#B58D35] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Product Categories */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="font-serif text-lg font-semibold text-[#2A2116]">Collections</h4>
              <ul className="grid grid-cols-1 gap-2 text-sm text-[#6E5B42]">
                {(categories || []).slice(0, 8).map((cat) => (
                  <li key={cat.slug}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.slug)}
                      className="hover:text-[#B58D35] transition-colors text-left cursor-pointer"
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Summary */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="font-serif text-lg font-semibold text-[#2A2116]">Visit &amp; Connect</h4>
              <div className="space-y-2.5 text-sm text-[#6E5B42]">
                <p>{settings?.shopAddress}</p>
                <p>{settings?.phoneNumber}</p>
                <p>{settings?.businessHours}</p>
              </div>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B58D35] hover:underline cursor-pointer"
              >
                Admin Dashboard
              </button>
            </div>
          </div>

          {/* Bottom Legal Bar */}
          <div className="mt-12 pt-6 border-t border-[#D4AF37]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E5B42]">
            <p>
              © {new Date().getFullYear()} {settings?.shopName || 'Sri Balaji Sweets'}, Hyderabad.
              All rights reserved.
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-[#B58D35] cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-[#B58D35] cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy / Terms Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-[80] bg-[#2A2116]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#D4AF37]/40 rounded-2xl max-w-lg w-full p-7 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F9F5EA] flex items-center justify-center text-[#6E5B42] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-serif text-2xl font-semibold text-[#2A2116]">
              {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
            </h3>
            <div className="mt-4 space-y-3 text-sm text-[#6E5B42] leading-relaxed">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    Sri Balaji Sweets collects your delivery name, phone number, address, and order
                    preferences solely to prepare and deliver your sweets in Hyderabad and Telangana.
                  </p>
                  <p>
                    We never sell customer information to third parties. Payment details entered for
                    UPI or online checkout are used only to confirm your order transaction.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All sweets are freshly prepared in batches. Illustrated prices are per kilogram
                    (with 250g and 500g pack options calculated proportionally) and are subject to
                    seasonal updates by store management.
                  </p>
                  <p>
                    For perishable mithai items, please inspect packages at delivery. Store milk
                    sweets refrigerated and enjoy within recommended freshness timelines.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
