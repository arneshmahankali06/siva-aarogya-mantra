import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  Play,
  TrendingDown,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  HeartPulse,
} from 'lucide-react';
import { InstagramIcon, YouTubeIcon } from './SocialIcons';

const fadeUpVariant = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export function ScrollHeroReveal({
  creator,
  videoCount = 0,
  stackCount = 4,
  onExploreSeries,
  onWatchFeaturedDemo,
}) {
  const name = creator?.displayName || creator?.name || 'Siva Gandhamsetty';
  const brandName = creator?.brandName || creator?.seriesTitle || 'Siva Aarogya Mantra';
  const tagline =
    creator?.tagline || 'Natural Pain Relief, Gut Health & Realistic Lifestyle Transformation';
  const bio =
    creator?.bio ||
    '"I am always trying to be a healthy person, and also I want to share all my experiences here to you to understand the differences between good and bad."';

  const transformation = creator?.transformation || {
    startWeightKg: 137.5,
    endWeightKg: 110,
    lostKg: 27.5,
    durationLabel: '90-Day Blueprint (~3 Months)',
    summary: 'Dropped 27.5 kg from 137.5 kg to 110 kg with Telugu home-food balance & daily movement.',
  };

  const ig = creator?.instagram || {
    handle: '@sivagadhamsetty',
    url: 'https://www.instagram.com/sivagadhamsetty',
    followersLabel: '280K+',
  };

  const yt = creator?.youtube || {
    channelName: 'Siva Gadhamsetty',
    handle: '@sivagadhamsetty1984',
    url: 'https://www.youtube.com/@sivagadhamsetty1984',
    subscribersLabel: '56.6K+',
    videosCount: '600+',
  };

  const highlights =
    Array.isArray(creator?.highlights) && creator.highlights.length > 0
      ? creator.highlights
      : [
          {
            id: 'h1',
            title: 'Organized by Health Focus',
            metric: 'Targeted Video Stacks',
            description:
              'Scroll down to Knee Pain, Arm Pain, Gut Health, and Weight Loss stacks with 2+ videos in each section.',
          },
          {
            id: 'h2',
            title: 'Free Demo Before You Pay',
            metric: 'Preview Every Video',
            description:
              'Watch the free demo preview clip first, then unlock the complete main video with one payment.',
          },
          {
            id: 'h3',
            title: 'Unlimited Re-Watch Access',
            metric: 'Pay Once, Watch Anytime',
            description:
              'Unlocked main videos remain available on your device across reloads.',
          },
        ];

  return (
    <div className="relative overflow-hidden bg-wellness-mesh">
      <div className="pointer-events-none absolute inset-0 bg-soft-dots opacity-70" />

      {/* 1. Pleasant Wellness Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-20 lg:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-white/85 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#0F5132] shadow-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
          <span>
            {brandName.toUpperCase()} • {stackCount} WELLNESS STACKS • {videoCount} VIDEOS
          </span>
        </motion.div>

        <div className="mt-7 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06 }}
              className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#11221B] sm:text-5xl lg:text-6xl"
            >
              {brandName}
              <span className="mt-2 block text-2xl font-semibold text-[#0F766E] sm:text-3xl lg:text-4xl">
                Guided Wellness by {name}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14 }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-[#42554E] sm:text-lg"
            >
              {tagline}. Scroll through dedicated stacks for{' '}
              <strong className="font-semibold text-[#11221B]">Knee Pain</strong>,{' '}
              <strong className="font-semibold text-[#11221B]">Arm Pain</strong>,{' '}
              <strong className="font-semibold text-[#11221B]">Gut Health</strong>, and{' '}
              <strong className="font-semibold text-[#11221B]">Weight Loss</strong> — watch any{' '}
              <span className="font-semibold text-[#0F5132]">free demo video</span> first, then unlock the main video when ready.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={onExploreSeries}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#0F5132] px-7 py-3.5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(15,81,50,0.25)] transition hover:bg-[#0D6E42] active:scale-[0.99] cursor-pointer"
              >
                <span>Browse Video Stacks</span>
                <ArrowDown className="h-4 w-4" />
              </button>

              {onWatchFeaturedDemo && (
                <button
                  type="button"
                  onClick={onWatchFeaturedDemo}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#0F5132]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#11221B] shadow-sm transition hover:border-[#10B981] hover:bg-[#ECFDF5] cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-[#D97706] text-[#D97706]" />
                  <span>Watch Free Demo</span>
                </button>
              )}
            </motion.div>
          </div>

          {/* Right Hero Wellness & Transformation Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="lg:col-span-5"
          >
            <div className="card-wellness rounded-3xl p-6 sm:p-7">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                <span className="inline-flex items-center gap-1.5">
                  <HeartPulse className="h-4 w-4 text-[#10B981]" />
                  Creator Transformation Proof
                </span>
                <TrendingDown className="h-4 w-4 text-[#D97706]" />
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="font-mono-stat text-2xl font-bold text-[#7A8C85] line-through decoration-rose-400/80 sm:text-3xl">
                  {transformation.startWeightKg} kg
                </span>
                <span className="text-lg font-bold text-[#10B981]">→</span>
                <span className="font-mono-stat text-4xl font-extrabold text-[#0F5132]">
                  {transformation.endWeightKg} kg
                </span>
              </div>

              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#ECFDF5] px-3.5 py-1 text-xs font-semibold text-[#0F5132]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                <span>
                  -{transformation.lostKg} kg in {transformation.durationLabel}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#52645D]">
                {transformation.summary}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#0F5132]/10 pt-4 text-xs">
                <div className="rounded-2xl bg-[#F4F8F5] p-3">
                  <div className="font-bold text-[#11221B]">Free Demo Preview</div>
                  <div className="mt-0.5 text-[#52645D]">Included on every video</div>
                </div>
                <div className="rounded-2xl bg-[#FFFBEB] p-3">
                  <div className="font-bold text-[#92400E]">Paid Main Video</div>
                  <div className="mt-0.5 text-[#B45309]">One-time instant unlock</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="mt-10 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#52645D]"
        >
          <span className="h-px w-10 bg-[#0F5132]/25" />
          <span>Scroll down for Instagram &amp; YouTube info + Video Stacks</span>
        </motion.div>
      </section>

      {/* 2. Scroll-Revealed Creator Profile (Instagram & YouTube) */}
      <section
        id="creator"
        className="relative mx-auto max-w-7xl border-t border-[#0F5132]/10 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          custom={0}
          className="max-w-3xl"
        >
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">
            01 / About The Creator
          </div>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#11221B] sm:text-4xl">
            {name} — Instagram &amp; YouTube
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#42554E]">{bio}</p>
        </motion.div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {/* Instagram Card */}
          <motion.a
            href={ig.url}
            target="_blank"
            rel="noopener noreferrer"
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            custom={0.08}
            className="card-wellness card-wellness-hover group rounded-3xl p-6 transition sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-md">
                  <InstagramIcon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-[#52645D]">
                    Instagram Profile
                  </div>
                  <div className="font-mono-stat mt-0.5 text-lg font-bold text-[#11221B]">
                    {ig.handle}
                  </div>
                </div>
              </div>
              <ExternalLink className="h-5 w-5 text-[#7A8C85] transition group-hover:text-[#0F5132]" />
            </div>

            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3 border-t border-[#0F5132]/10 pt-5">
              <div>
                <div className="font-display text-3xl font-bold text-[#D97706]">
                  {ig.followersLabel} Followers
                </div>
                <div className="mt-1 text-xs text-[#52645D]">
                  Daily health reels, Telugu food tips &amp; realistic wellness vlogs
                </div>
              </div>
              <span className="rounded-full border border-[#0F5132]/15 bg-[#F4F8F5] px-4 py-1.5 text-xs font-semibold text-[#0F5132] transition group-hover:bg-[#0F5132] group-hover:text-white">
                Open Instagram
              </span>
            </div>
          </motion.a>

          {/* YouTube Card */}
          <motion.a
            href={yt.url}
            target="_blank"
            rel="noopener noreferrer"
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            custom={0.16}
            className="card-wellness card-wellness-hover group rounded-3xl p-6 transition sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600 text-white shadow-md">
                  <YouTubeIcon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-[#52645D]">
                    YouTube • {yt.channelName || 'Siva Gadhamsetty'}
                  </div>
                  <div className="font-mono-stat mt-0.5 text-lg font-bold text-[#11221B]">
                    {yt.handle}
                  </div>
                </div>
              </div>
              <ExternalLink className="h-5 w-5 text-[#7A8C85] transition group-hover:text-[#0F5132]" />
            </div>

            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3 border-t border-[#0F5132]/10 pt-5">
              <div>
                <div className="font-display text-3xl font-bold text-[#11221B]">
                  {yt.subscribersLabel} Subscribers
                  {yt.videosCount ? (
                    <span className="ml-2 font-mono-stat text-sm font-semibold text-[#0F766E]">
                      • {yt.videosCount} Videos
                    </span>
                  ) : null}
                </div>
                <div className="mt-1 text-xs text-[#52645D]">
                  Long-form wellness stories, daily experiences &amp; personal health point of view
                </div>
              </div>
              <span className="rounded-full border border-[#0F5132]/15 bg-[#F4F8F5] px-4 py-1.5 text-xs font-semibold text-[#0F5132] transition group-hover:bg-[#0F5132] group-hover:text-white">
                Open YouTube
              </span>
            </div>
          </motion.a>
        </div>

        {/* How Siva Aarogya Mantra Works */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {highlights.map((item, idx) => (
            <motion.div
              key={item.id || idx}
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              custom={idx * 0.08}
              className="card-wellness rounded-2xl p-5"
            >
              <div className="font-mono-stat text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
                {item.metric}
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-[#11221B]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#52645D]">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
