import React, { useEffect, useState } from 'react';
import { X, Lock, LockOpen, Play, AlertCircle } from 'lucide-react';
import { getStreamUrl } from '../../lib/api';

export function VideoPlayerModal({
  video,
  mode = 'demo', // 'demo' | 'full'
  onClose,
  onSwitchToUnlock,
}) {
  const [videoError, setVideoError] = useState('');

  useEffect(() => {
    setVideoError('');
  }, [video?.id, mode]);

  useEffect(() => {
    if (!video) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const isDemo = mode === 'demo';
  const streamUrl = getStreamUrl(video.id, mode);
  const isLockedPaidDemo = isDemo && video.isPaid && !video.hasAccess;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F241B]/75 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={video.heading}
    >
      <div
        className="w-full max-w-4xl overflow-hidden rounded-3xl border border-[#0F5132]/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#0F5132]/10 bg-[#F7FAF7] px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                  isDemo
                    ? 'border border-sky-200 bg-sky-50 text-sky-800'
                    : 'border border-emerald-200 bg-emerald-50 text-[#0F5132]'
                }`}
              >
                {isDemo ? <Play className="h-3 w-3" /> : <LockOpen className="h-3 w-3" />}
                <span>
                  {isDemo
                    ? 'Free Demo Preview'
                    : video.isPaid
                    ? 'Unlocked • Main Video'
                    : 'Free Full Video'}
                </span>
              </span>
              {(video.category || video.seriesTag) && (
                <span className="rounded-full bg-[#EEF5F0] px-2.5 py-0.5 text-xs font-semibold text-[#0F5132]">
                  {video.category || video.seriesTag}
                </span>
              )}
            </div>
            <h3 className="font-display mt-2 text-lg font-bold text-[#11221B] sm:text-2xl">
              {video.heading}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close player"
            className="rounded-full border border-[#0F5132]/15 bg-white p-2 text-[#42554E] transition hover:border-[#0F5132]/40 hover:text-[#11221B] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Video Container */}
        <div className="relative aspect-video w-full bg-[#0D1914]">
          {videoError ? (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <AlertCircle className="h-10 w-10 text-rose-400" />
              <p className="mt-3 text-sm font-medium text-white">{videoError}</p>
              <p className="mt-1 text-xs text-emerald-100/75">
                Make sure the backend server is running and you have access to this stream.
              </p>
            </div>
          ) : (
            <video
              key={`${video.id}-${mode}-${streamUrl}`}
              src={streamUrl}
              poster={video.thumbnailUrl || undefined}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
              onError={() =>
                setVideoError(
                  isDemo
                    ? 'Unable to load the demo video stream.'
                    : 'Unable to play full video stream. Unlock access or check server connection.'
                )
              }
            />
          )}
        </div>

        {/* Footer / Upsell for Demo Preview */}
        <div className="flex flex-col justify-between gap-4 border-t border-[#0F5132]/10 bg-[#F7FAF7] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs leading-relaxed text-[#52645D] sm:max-w-lg sm:text-sm">
            {video.description ||
              'Structured health & wellness guidance from Siva Aarogya Mantra.'}
          </p>

          {isLockedPaidDemo && onSwitchToUnlock ? (
            <button
              type="button"
              onClick={() => onSwitchToUnlock(video)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-bold text-[#11221B] shadow-sm transition hover:bg-[#FBBF24] cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              <span>
                Pay ₹{Number(video.price || 0).toLocaleString('en-IN')} to Watch Main Video
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#0F5132]/15 bg-white px-5 py-2.5 text-xs font-semibold text-[#11221B] transition hover:bg-[#ECFDF5] cursor-pointer"
            >
              Done Watching
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
