import React, { useEffect, useState } from 'react';
import { Film, PlayCircle, X } from 'lucide-react';
import { getStreamUrl } from '../../lib/api';
import { formatINR } from '../../lib/format';

export function AdminVideoPreviewModal({ video, initialMode = 'demo', onClose }) {
  const [mode, setMode] = useState(() => {
    if (initialMode === 'full' && video?.hasMain) return 'full';
    if (video?.hasDemo) return 'demo';
    return 'full';
  });

  useEffect(() => {
    if (!video) return;
    setMode(
      initialMode === 'full' && video.hasMain
        ? 'full'
        : video.hasDemo
        ? 'demo'
        : 'full'
    );
  }, [video, initialMode]);

  useEffect(() => {
    if (!video) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const streamSrc = getStreamUrl(video.id, mode, { includeAdminToken: true });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F241B]/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${video.heading}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-3xl border border-[#0F5132]/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#0F5132]/10 bg-[#F7FAF7] px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#ECFDF5] border border-[#10B981]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5132]">
                {video.category || video.seriesTag || 'Wellness Stack'}
              </span>
              {video.isPaid ? (
                <span className="rounded-full bg-[#FFFBEB] border border-[#F59E0B]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                  Paid • {formatINR(video.price)}
                </span>
              ) : (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  Free Episode
                </span>
              )}
            </div>
            <h3 className="mt-1.5 truncate font-display text-lg font-bold text-[#11221B]">
              {video.heading}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-full border border-[#0F5132]/15 bg-white p-2 text-[#52645D] transition hover:text-[#11221B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center justify-between gap-3 border-b border-[#0F5132]/10 bg-[#F4F8F5] px-5 py-2.5">
          <div className="inline-flex rounded-xl border border-[#0F5132]/10 bg-white p-1">
            <button
              type="button"
              disabled={!video.hasDemo}
              onClick={() => setMode('demo')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                mode === 'demo'
                  ? 'bg-[#0F5132] text-white'
                  : 'text-[#52645D] hover:text-[#11221B]'
              }`}
            >
              <PlayCircle className="h-3.5 w-3.5" />
              Free Demo Video
            </button>
            <button
              type="button"
              disabled={!video.hasMain}
              onClick={() => setMode('full')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                mode === 'full'
                  ? 'bg-[#0F5132] text-white'
                  : 'text-[#52645D] hover:text-[#11221B]'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              Main Full Video
            </button>
          </div>
          <span className="text-[11px] font-medium text-[#52645D]">
            {mode === 'demo' ? 'Public Free Demo' : 'Paid Main Video'}
          </span>
        </div>

        {/* Video Player */}
        <div className="bg-[#0D1914]">
          <video
            key={`${video.id}-${mode}`}
            src={streamSrc}
            controls
            autoPlay
            playsInline
            poster={video.thumbnailUrl || undefined}
            className="max-h-[65vh] w-full object-contain"
          />
        </div>

        {video.description && (
          <div className="border-t border-[#0F5132]/10 bg-[#F7FAF7] px-5 py-3 text-xs text-[#52645D]">
            {video.description}
          </div>
        )}
      </div>
    </div>
  );
}
