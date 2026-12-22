import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Lock,
  LockOpen,
  Sparkles,
  Clock,
  Users,
  Film,
  CheckCircle2,
  Activity,
  HeartPulse,
  Leaf,
  Layers,
  Flame,
} from 'lucide-react';

function slugifyCategory(name) {
  return String(name || 'general')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const DEFAULT_CATEGORY_META = {
  'knee pain': {
    subtitle:
      'Joint-friendly mobility, stiffness release, and safe daily walking protocols for sore knees.',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    accentBg: 'bg-[#0F766E]',
    icon: Activity,
  },
  'arm pain': {
    subtitle:
      'Gentle shoulder, elbow, and forearm recovery routines to ease daily strain and stiffness.',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    accentBg: 'bg-[#D97706]',
    icon: HeartPulse,
  },
  'gut health': {
    subtitle:
      'Telugu home-food digestion resets, bloating relief, hydration timing, and fiber habits.',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    accentBg: 'bg-[#15803D]',
    icon: Leaf,
  },
  'weight loss & daily routine': {
    subtitle:
      'Siva’s 137.5 kg → 110 kg calorie balance system, morning habits, and sustainable fat loss.',
    badgeBg: 'bg-sky-50 text-sky-800 border-sky-200',
    accentBg: 'bg-[#0369A1]',
    icon: Flame,
  },
};

function getCategoryMeta(categoryName, creatorCategories = []) {
  const normalized = String(categoryName || '').trim().toLowerCase();
  const creatorMatch = creatorCategories.find(
    (c) => String(c.name || '').trim().toLowerCase() === normalized
  );
  const preset = DEFAULT_CATEGORY_META[normalized];
  return {
    subtitle:
      creatorMatch?.subtitle ||
      preset?.subtitle ||
      `Focused wellness guidance and guided sessions in ${categoryName}.`,
    badgeBg: preset?.badgeBg || 'bg-emerald-50 text-[#0F5132] border-emerald-200',
    accentBg: preset?.accentBg || 'bg-[#0F5132]',
    Icon: preset?.icon || Layers,
  };
}

export function VideoSeriesGrid({
  videos = [],
  categories = [],
  loading = false,
  error = '',
  onWatchDemo,
  onWatchFull,
  onUnlockClick,
}) {
  const [selectedStack, setSelectedStack] = useState('all'); // 'all' or category name
  const [accessFilter, setAccessFilter] = useState('all'); // 'all' | 'unlocked' | 'locked'

  // Build ordered stacks: start with creator categories, then append any new admin-added categories
  const allStacks = useMemo(() => {
    const map = new Map();

    // Seed category order from creator profile first if videos exist for them
    for (const cat of categories) {
      const name = String(cat.name || '').trim();
      if (name) map.set(name.toLowerCase(), { name, videos: [] });
    }

    for (const video of videos) {
      const name = String(video.category || video.seriesTag || 'Wellness Stack').trim();
      const key = name.toLowerCase();
      if (!map.has(key)) {
        map.set(key, { name, videos: [] });
      }
      map.get(key).videos.push(video);
    }

    return Array.from(map.values()).filter((stack) => stack.videos.length > 0);
  }, [videos, categories]);

  const filteredStacks = useMemo(() => {
    return allStacks
      .filter((stack) => {
        if (selectedStack === 'all') return true;
        return stack.name.toLowerCase() === selectedStack.toLowerCase();
      })
      .map((stack) => {
        const filteredVideos = stack.videos.filter((v) => {
          const isUnlocked = !v.isPaid || Boolean(v.hasAccess || v.purchased);
          if (accessFilter === 'unlocked') return isUnlocked;
          if (accessFilter === 'locked') return !isUnlocked;
          return true;
        });
        return { ...stack, videos: filteredVideos };
      })
      .filter((stack) => stack.videos.length > 0);
  }, [allStacks, selectedStack, accessFilter]);

  const counts = useMemo(
    () => ({
      all: videos.length,
      unlocked: videos.filter((v) => !v.isPaid || v.hasAccess || v.purchased).length,
      locked: videos.filter((v) => v.isPaid && !v.hasAccess && !v.purchased).length,
    }),
    [videos]
  );

  return (
    <section
      id="series"
      className="relative mx-auto max-w-7xl border-t border-[#0F5132]/10 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Header + Stack Navigation */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">
            02 / Siva Aarogya Mantra Video Stacks
          </div>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#11221B] sm:text-4xl lg:text-5xl">
            Scroll Through Health Stacks
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#52645D] sm:text-base">
            Videos are organized into clean stacks — Knee Pain, Arm Pain, Gut Health, Weight Loss,
            and more. Watch every video’s <strong className="text-[#0F5132]">free demo clip</strong>{' '}
            before paying to unlock the main video.
          </p>
        </div>

        {/* Access Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All Videos (${counts.all})` },
            { id: 'locked', label: `Pay to Unlock (${counts.locked})` },
            { id: 'unlocked', label: `Unlocked (${counts.unlocked})` },
          ].map((tab) => {
            const active = accessFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAccessFilter(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#0F5132] text-white shadow-sm'
                    : 'border border-[#0F5132]/15 bg-white text-[#42554E] hover:border-[#10B981] hover:text-[#0F5132]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Stack Quick-Switch / Jump Pills */}
      {allStacks.length > 0 && (
        <div className="mt-7 flex flex-wrap items-center gap-2 rounded-2xl border border-[#0F5132]/10 bg-white/80 p-3 shadow-sm">
          <span className="px-2 text-xs font-bold uppercase tracking-wider text-[#52645D]">
            Stacks:
          </span>
          <button
            type="button"
            onClick={() => setSelectedStack('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedStack === 'all'
                ? 'bg-[#10B981] text-white shadow-sm'
                : 'bg-[#F1F5F1] text-[#42554E] hover:bg-[#E2ECE5] hover:text-[#11221B]'
            }`}
          >
            All Stacks ({allStacks.length})
          </button>
          {allStacks.map((stack) => {
            const active = selectedStack.toLowerCase() === stack.name.toLowerCase();
            return (
              <button
                key={stack.name}
                type="button"
                onClick={() => setSelectedStack(stack.name)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#0F5132] text-white shadow-sm'
                    : 'bg-[#F1F5F1] text-[#42554E] hover:bg-[#E2ECE5] hover:text-[#11221B]'
                }`}
              >
                {stack.name} ({stack.videos.length})
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div className="mt-8 rounded-2xl border border-rose-300 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card-wellness animate-pulse rounded-3xl p-5">
              <div className="aspect-video w-full rounded-2xl bg-[#E7EFE9]" />
              <div className="mt-5 h-5 w-3/4 rounded bg-[#E7EFE9]" />
              <div className="mt-3 h-4 w-full rounded bg-[#F1F5F1]" />
              <div className="mt-6 h-10 w-full rounded-xl bg-[#E7EFE9]" />
            </div>
          ))}
        </div>
      ) : filteredStacks.length === 0 ? (
        <div className="card-wellness mt-10 rounded-3xl p-12 text-center">
          <Film className="mx-auto h-10 w-10 text-[#7A8C85]" />
          <h3 className="font-display mt-4 text-xl font-bold text-[#11221B]">
            No videos match this filter
          </h3>
          <p className="mt-2 text-sm text-[#52645D]">
            Switch back to &ldquo;All Stacks&rdquo; or upload new videos in the Admin Studio.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {filteredStacks.map((stack, stackIdx) => {
            const meta = getCategoryMeta(stack.name, categories);
            const StackIcon = meta.Icon;
            const anchorId = `stack-${slugifyCategory(stack.name)}`;

            return (
              <div
                key={stack.name}
                id={anchorId}
                className="scroll-mt-24 rounded-3xl border border-[#0F5132]/10 bg-white/65 p-5 shadow-sm sm:p-7"
              >
                {/* Stack Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#0F5132]/10 pb-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm ${meta.accentBg}`}
                    >
                      <StackIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-stat text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
                          Stack {String(stackIdx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeBg}`}
                        >
                          {stack.videos.length}{' '}
                          {stack.videos.length === 1 ? 'Video' : 'Videos'}
                        </span>
                      </div>
                      <h3 className="font-display mt-1 text-2xl font-bold text-[#11221B] sm:text-3xl">
                        {stack.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#52645D]">{meta.subtitle}</p>
                    </div>
                  </div>

                  {selectedStack !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedStack('all')}
                      className="self-start rounded-full border border-[#0F5132]/15 bg-white px-4 py-1.5 text-xs font-semibold text-[#0F5132] transition hover:bg-[#ECFDF5] cursor-pointer sm:self-center"
                    >
                      Show All Stacks
                    </button>
                  )}
                </div>

                {/* Videos inside this Stack */}
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {stack.videos.map((video, index) => {
                    const isFree = !video.isPaid;
                    const isUnlocked =
                      isFree || Boolean(video.hasAccess || video.purchased);

                    const accessLabel = isFree
                      ? 'Free Full Video'
                      : isUnlocked
                      ? 'Unlocked • Unlimited'
                      : 'Free Demo • Paid Full';

                    return (
                      <motion.article
                        key={video.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: 0.4,
                          delay: Math.min(index * 0.06, 0.24),
                        }}
                        className="card-wellness card-wellness-hover flex flex-col overflow-hidden rounded-3xl transition duration-200"
                      >
                        {/* Thumbnail Area */}
                        <div className="relative aspect-video w-full overflow-hidden bg-[#E7EFE9]">
                          {video.thumbnailUrl ? (
                            <img
                              src={video.thumbnailUrl}
                              alt={video.heading}
                              className="h-full w-full object-cover transition duration-500 hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]">
                              <Film className="h-10 w-10 text-[#0F5132]/35" />
                            </div>
                          )}

                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

                          {/* Top Badges */}
                          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                            <span className="rounded-full border border-white/60 bg-white/90 px-3 py-1 text-[11px] font-bold text-[#11221B] shadow-sm backdrop-blur-md">
                              {video.category || video.seriesTag || stack.name}
                            </span>

                            {isFree ? (
                              <span className="rounded-full bg-[#10B981] px-3 py-1 text-[11px] font-bold text-white shadow">
                                FREE
                              </span>
                            ) : (
                              <span className="font-mono-stat rounded-full bg-[#F59E0B] px-3 py-1 text-[11px] font-bold text-[#11221B] shadow">
                                ₹{Number(video.price || 0).toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>

                          {/* Bottom Meta inside Thumbnail */}
                          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-md ${
                                isFree
                                  ? 'bg-emerald-600/90 text-white'
                                  : isUnlocked
                                  ? 'bg-[#0F5132]/90 text-emerald-100'
                                  : 'bg-white/90 text-[#11221B]'
                              }`}
                            >
                              {isFree ? (
                                <Sparkles className="h-3 w-3" />
                              ) : isUnlocked ? (
                                <LockOpen className="h-3 w-3 text-emerald-300" />
                              ) : (
                                <Lock className="h-3 w-3 text-[#D97706]" />
                              )}
                              <span>{accessLabel}</span>
                            </span>

                            {video.durationLabel && (
                              <span className="font-mono-stat inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                                <Clock className="h-3 w-3 text-emerald-300" />
                                {video.durationLabel}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Card Body */}
                        <div className="flex flex-1 flex-col p-5">
                          <h4 className="font-display text-lg font-bold leading-snug text-[#11221B]">
                            {video.heading}
                          </h4>

                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#52645D]">
                            {video.description ||
                              'Guided health and lifestyle routine from Siva Gandhamsetty.'}
                          </p>

                          {video.isPaid && (
                            <div className="mt-4 flex items-center justify-between rounded-xl border border-[#0F5132]/10 bg-[#F4F8F5] px-3 py-2 text-xs">
                              <span className="flex items-center gap-1.5 text-[#42554E]">
                                {isUnlocked ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                                    <span className="font-semibold text-[#0F5132]">
                                      Main Video Unlocked
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="h-3.5 w-3.5 text-[#0284C7]" />
                                    <span>Free demo ready • Main video paid</span>
                                  </>
                                )}
                              </span>
                              {Number(video.purchaseCount) > 0 && (
                                <span className="flex items-center gap-1 text-[#52645D]">
                                  <Users className="h-3 w-3" />
                                  {video.purchaseCount}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Card Actions */}
                          <div className="mt-auto flex flex-col gap-2.5 pt-5">
                            {isUnlocked ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onWatchFull(video)}
                                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F5132] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0D6E42] cursor-pointer"
                                >
                                  <Play className="h-4 w-4 fill-current" />
                                  <span>
                                    {isFree
                                      ? 'Watch Full Video'
                                      : 'Watch Full Video (Unlocked)'}
                                  </span>
                                </button>
                                {video.hasDemo && (
                                  <button
                                    type="button"
                                    onClick={() => onWatchDemo(video)}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0F5132]/15 bg-[#F4F8F5] px-4 py-2.5 text-xs font-semibold text-[#11221B] transition hover:border-[#10B981] hover:bg-[#ECFDF5] cursor-pointer"
                                  >
                                    <Play className="h-3.5 w-3.5 text-[#0284C7]" />
                                    <span>Watch Free Demo</span>
                                  </button>
                                )}
                              </>
                            ) : (
                              <>
                                {video.hasDemo && (
                                  <button
                                    type="button"
                                    onClick={() => onWatchDemo(video)}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0284C7]/25 bg-[#F0F9FF] px-4 py-2.5 text-sm font-semibold text-[#0369A1] transition hover:bg-[#E0F2FE] cursor-pointer"
                                  >
                                    <Play className="h-4 w-4 fill-current" />
                                    <span>Watch Free Demo</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onUnlockClick(video)}
                                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-3 text-sm font-bold text-[#11221B] shadow-sm transition hover:bg-[#FBBF24] cursor-pointer"
                                >
                                  <Lock className="h-4 w-4" />
                                  <span>
                                    Pay ₹{Number(video.price || 0).toLocaleString('en-IN')} to Watch Main Video
                                  </span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
