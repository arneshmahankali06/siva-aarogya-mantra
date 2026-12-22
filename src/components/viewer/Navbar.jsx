import React from 'react';
import { Leaf, LockOpen, ShieldCheck, ArrowUpRight } from 'lucide-react';

export function Navbar({ creatorName = 'Siva Gandhamsetty', unlockedCount = 0, onNavigateAdmin }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#0F5132]/10 bg-[#F7FAF7]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="/" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F5132] to-[#10B981] text-white shadow-[0_6px_18px_rgba(15,81,50,0.22)] transition-transform group-hover:scale-105 sm:h-10 sm:w-10">
            <Leaf className="h-4 w-4 stroke-[2.2] sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display truncate text-sm font-bold tracking-tight text-[#11221B] sm:text-lg">
              Siva Aarogya Mantra
            </div>
            <div className="truncate text-[10px] font-semibold tracking-[0.12em] text-[#0F766E] uppercase sm:text-[11px]">
              By {creatorName}
            </div>
          </div>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium text-[#52645D] lg:flex">
          <a href="#creator" className="transition-colors hover:text-[#0F5132]">
            Creator Info
          </a>
          <a href="#stack-knee-pain" className="transition-colors hover:text-[#0F5132]">
            Knee Pain
          </a>
          <a href="#stack-arm-pain" className="transition-colors hover:text-[#0F5132]">
            Arm Pain
          </a>
          <a href="#stack-gut-health" className="transition-colors hover:text-[#0F5132]">
            Gut Health
          </a>
          <a href="#series" className="transition-colors hover:text-[#0F5132]">
            All Video Stacks
          </a>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {unlockedCount > 0 && (
            <a
              href="#series"
              className="hidden items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-[#0F5132] sm:inline-flex"
            >
              <LockOpen className="h-3.5 w-3.5 text-[#10B981]" />
              {unlockedCount} Unlocked
            </a>
          )}

          <a
            href="/admin"
            onClick={(e) => {
              if (onNavigateAdmin) {
                e.preventDefault();
                onNavigateAdmin();
              }
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#0F5132]/15 bg-white px-3 py-2 text-xs font-semibold text-[#11221B] shadow-sm transition hover:border-[#10B981]/50 hover:bg-[#ECFDF5] sm:px-4 sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4 text-[#D97706]" />
            <span>Admin</span>
            <span className="hidden sm:inline">Studio</span>
            <ArrowUpRight className="hidden h-3.5 w-3.5 text-[#52645D] sm:inline" />
          </a>
        </div>
      </div>
    </header>
  );
}
