import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function LotusEmblem({ className = 'w-10 h-10' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="balajiGold" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C767" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#A67C23" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" stroke="url(#balajiGold)" strokeWidth="1.4" strokeOpacity="0.55" />
      <circle cx="32" cy="32" r="25" stroke="url(#balajiGold)" strokeWidth="0.75" strokeDasharray="2 3" />
      {/* Center Royal Lotus Petal */}
      <path
        d="M32 13C27 21 26 30 32 38C38 30 37 21 32 13Z"
        stroke="url(#balajiGold)"
        strokeWidth="1.7"
        fill="url(#balajiGold)"
        fillOpacity="0.14"
      />
      {/* Inner Left & Right Petals */}
      <path
        d="M32 38C24 34 19 26 20 18C26 21 30 28 32 38Z"
        stroke="url(#balajiGold)"
        strokeWidth="1.5"
        fill="url(#balajiGold)"
        fillOpacity="0.08"
      />
      <path
        d="M32 38C40 34 45 26 44 18C38 21 34 28 32 38Z"
        stroke="url(#balajiGold)"
        strokeWidth="1.5"
        fill="url(#balajiGold)"
        fillOpacity="0.08"
      />
      {/* Outer Petals */}
      <path
        d="M31 39C21 39 14 33 13 26C19 27 25 32 31 39Z"
        stroke="url(#balajiGold)"
        strokeWidth="1.4"
      />
      <path
        d="M33 39C43 39 50 33 51 26C45 27 39 32 33 39Z"
        stroke="url(#balajiGold)"
        strokeWidth="1.4"
      />
      {/* Lotus Base & Tilak Bindu */}
      <path
        d="M18 44C23 41 28 40 32 40C36 40 41 41 46 44"
        stroke="url(#balajiGold)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M23 48.5C26.5 46.8 29.5 46.2 32 46.2C34.5 46.2 37.5 46.8 41 48.5"
        stroke="url(#balajiGold)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="10" r="1.8" fill="url(#balajiGold)" />
    </svg>
  );
}

export function GoldDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-6 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-[#D4AF37]" />
      <svg width="28" height="18" viewBox="0 0 28 18" fill="none">
        <path
          d="M14 1L17.5 9L14 17L10.5 9L14 1Z"
          stroke="#C5A253"
          strokeWidth="1.2"
          fill="#D4AF37"
          fillOpacity="0.2"
        />
        <circle cx="4" cy="9" r="1.5" fill="#D4AF37" />
        <circle cx="24" cy="9" r="1.5" fill="#D4AF37" />
      </svg>
      <div className="h-px flex-1 max-w-[140px] bg-gradient-to-l from-transparent via-[#D4AF37]/60 to-[#D4AF37]" />
    </div>
  );
}

export function SplashLoader({ visible, shopName = 'Sri Balaji Sweets' }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut' } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FFFDF5] px-6"
        >
          <div className="absolute inset-0 heritage-pattern opacity-40 pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            <motion.div
              animate={{ rotate: [0, 2, -2, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="mb-5 p-4 rounded-full bg-white border border-[#D4AF37]/35 luxury-card-shadow"
            >
              <LotusEmblem className="w-16 h-16" />
            </motion.div>
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C5A253] font-medium mb-2">
              Hyderabad • Telangana
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-wide text-[#2A2116]">
              {shopName}
            </h2>
            <p className="mt-1.5 text-xs tracking-[0.22em] uppercase text-[#6E5B42]">
              A Tradition of Sweetness
            </p>
            <div className="mt-7 w-48 h-[2px] bg-[#D4AF37]/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.05, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
