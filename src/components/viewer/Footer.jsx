import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { InstagramIcon, YouTubeIcon } from './SocialIcons';
import { getViewerId } from '../../lib/api';

export function Footer({ creator, onNavigateAdmin }) {
  const igUrl = creator?.instagram?.url || 'https://www.instagram.com/sivagadhamsetty';
  const igHandle = creator?.instagram?.handle || '@sivagadhamsetty';
  const ytUrl = creator?.youtube?.url || 'https://www.youtube.com/@sivagadhamsetty1984';
  const ytHandle = creator?.youtube?.handle || '@sivagadhamsetty1984';
  const viewerId = getViewerId();

  return (
    <footer className="border-t border-[#0F5132]/10 bg-[#EFF5F0]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <div className="font-display text-base font-bold text-[#11221B]">
            Siva Aarogya Mantra • Siva Gandhamsetty
          </div>
          <p className="mt-1 text-xs text-[#52645D]">
            Wellness Video Platform • Viewer Pass ID:{' '}
            <span className="font-mono-stat text-[#0F5132]">{viewerId}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={igUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#0F5132]/15 bg-white px-4 py-2 text-xs font-semibold text-[#11221B] shadow-sm transition hover:border-[#10B981]"
          >
            <InstagramIcon className="h-3.5 w-3.5 text-pink-500" />
            <span>{igHandle}</span>
          </a>

          <a
            href={ytUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#0F5132]/15 bg-white px-4 py-2 text-xs font-semibold text-[#11221B] shadow-sm transition hover:border-[#10B981]"
          >
            <YouTubeIcon className="h-3.5 w-3.5 text-red-600" />
            <span>{ytHandle}</span>
          </a>

          <a
            href="/admin"
            onClick={(e) => {
              if (onNavigateAdmin) {
                e.preventDefault();
                onNavigateAdmin();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-2 text-xs font-semibold text-[#92400E] transition hover:bg-[#FEF3C7]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#D97706]" />
            <span>Admin Studio</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
