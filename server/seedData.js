const CREATOR_PROFILE = {
  name: 'Siva Gandhamsetty',
  displayName: 'Siva Gandhamsetty',
  brandName: 'Siva Aarogya Mantra',
  tagline: 'Natural Pain Relief, Gut Health & Realistic Lifestyle Transformation',
  bio: '"I am always trying to be a healthy person, and also I want to share all my experiences here to you to understand the differences between good and bad, and all these are in my point of view only." — Siva shares practical Telugu home-food nutrition, joint-friendly movement, and sustainable habits from his documented 137.5 kg to 110 kg journey.',
  location: 'Hyderabad & Andhra Pradesh, India',
  transformation: {
    startWeightKg: 137.5,
    endWeightKg: 110,
    lostKg: 27.5,
    durationLabel: '90-Day Blueprint (~3 Months)',
    summary:
      'Dropped from 137.5 kg to 110 kg (27.5 kg lost in ~3 months) using practical Telugu home-food calorie balance, joint-friendly daily movement, and consistent gut & sleep habits.',
  },
  instagram: {
    platform: 'Instagram',
    handle: '@sivagadhamsetty',
    url: 'https://www.instagram.com/sivagadhamsetty',
    followersCount: 280000,
    followersLabel: '280K+',
  },
  youtube: {
    platform: 'YouTube',
    channelName: 'Siva Gadhamsetty',
    handle: '@sivagadhamsetty1984',
    url: 'https://www.youtube.com/@sivagadhamsetty1984',
    subscribersCount: 56600,
    subscribersLabel: '56.6K+',
    videosCount: '600+',
  },
  seriesTitle: 'Siva Aarogya Mantra',
  seriesSubtitle:
    'Browse guided video stacks organized by health focus — Knee Pain, Arm Pain, Gut Health, and Weight Loss. Every episode includes a free demo preview before you unlock the full session.',
  categories: [
    {
      id: 'knee-pain',
      name: 'Knee Pain',
      subtitle: 'Joint-friendly mobility, stiffness release, and safe daily walking protocols for sore knees.',
      accent: '#0F766E',
    },
    {
      id: 'arm-pain',
      name: 'Arm Pain',
      subtitle: 'Gentle shoulder, elbow, and forearm recovery routines to ease daily strain and stiffness.',
      accent: '#D97706',
    },
    {
      id: 'gut-health',
      name: 'Gut Health',
      subtitle: 'Telugu home-food digestion resets, bloating relief, hydration timing, and fiber habits.',
      accent: '#15803D',
    },
    {
      id: 'weight-loss',
      name: 'Weight Loss & Daily Routine',
      subtitle: 'Siva’s 137.5 kg → 110 kg calorie balance system, morning habits, and sustainable fat loss.',
      accent: '#0369A1',
    },
  ],
  highlights: [
    {
      id: 'stacks',
      title: 'Organized by Health Focus',
      metric: 'Targeted Video Stacks',
      description:
        'Scroll straight to Knee Pain, Arm Pain, Gut Health, or Weight Loss stacks with 2+ focused episodes in each section.',
    },
    {
      id: 'demo',
      title: 'Free Demo Before You Pay',
      metric: 'Preview Every Video',
      description:
        'Watch the free demo preview clip on every video first, then pay once to unlock the complete main video.',
    },
    {
      id: 'lifetime',
      title: 'Instant Unlimited Access',
      metric: '137.5 kg → 110 kg Journey',
      description:
        'Every unlocked full video stays accessible on your browser for unlimited re-watches anytime.',
    },
  ],
};

const SEED_THUMBNAILS = [
  {
    filename: 'kp-1-knee-mobility.svg',
    badge: 'KNEE PAIN • DEMO + FULL',
    title: 'Knee Pain Morning Release',
    subtitle: 'Gentle Joint Warmup & Mobility',
    bgFrom: '#ECFDF5',
    bgTo: '#D1FAE5',
    accent: '#0F766E',
  },
  {
    filename: 'kp-2-knee-walking.svg',
    badge: 'KNEE PAIN • DEMO + FULL',
    title: 'Joint-Safe Walking Plan',
    subtitle: 'Protect Knees While Losing Weight',
    bgFrom: '#F0FDFA',
    bgTo: '#CCFBF1',
    accent: '#0D9488',
  },
  {
    filename: 'kp-3-knee-strength.svg',
    badge: 'KNEE PAIN • DEMO + FULL',
    title: 'Seated Knee Support Flow',
    subtitle: 'Zero-Impact Quad & Calf Care',
    bgFrom: '#ECFDF5',
    bgTo: '#A7F3D0',
    accent: '#047857',
  },
  {
    filename: 'ap-1-arm-shoulder.svg',
    badge: 'ARM PAIN • DEMO + FULL',
    title: 'Arm & Shoulder Tension Reset',
    subtitle: '15-Min Mobility & Posture Routine',
    bgFrom: '#FFFBEB',
    bgTo: '#FEF3C7',
    accent: '#D97706',
  },
  {
    filename: 'ap-2-elbow-wrist.svg',
    badge: 'ARM PAIN • DEMO + FULL',
    title: 'Elbow, Forearm & Desk Relief',
    subtitle: 'Daily Nerve & Tendon Care',
    bgFrom: '#FFF7ED',
    bgTo: '#FFEDD5',
    accent: '#EA580C',
  },
  {
    filename: 'gh-1-bloating-reset.svg',
    badge: 'GUT HEALTH • DEMO + FULL',
    title: 'Morning Gut & Bloating Reset',
    subtitle: 'Warm Water, Fiber & Timing',
    bgFrom: '#F0FDF4',
    bgTo: '#DCFCE7',
    accent: '#15803D',
  },
  {
    filename: 'gh-2-telugu-gut-meals.svg',
    badge: 'GUT HEALTH • DEMO + FULL',
    title: 'Telugu Home-Food Gut Plate',
    subtitle: 'Curd, Pappu, Fermented & Light Dinners',
    bgFrom: '#ECFDF5',
    bgTo: '#D1FAE5',
    accent: '#16A34A',
  },
  {
    filename: 'gh-3-evening-digestion.svg',
    badge: 'GUT HEALTH • DEMO + FULL',
    title: 'Acidity & Night Digestion Fix',
    subtitle: 'Post-Meal Walk & Sleep Window',
    bgFrom: '#F7FEE7',
    bgTo: '#ECFCCB',
    accent: '#4D7C0F',
  },
  {
    filename: 'wl-1-blueprint.svg',
    badge: 'WEIGHT LOSS • DEMO + FULL',
    title: '137.5 kg → 110 kg Blueprint',
    subtitle: 'Siva’s 90-Day Realistic System',
    bgFrom: '#F0F9FF',
    bgTo: '#E0F2FE',
    accent: '#0369A1',
  },
  {
    filename: 'wl-2-calorie-deficit.svg',
    badge: 'WEIGHT LOSS • DEMO + FULL',
    title: 'Home-Food Calorie Balance',
    subtitle: 'Fat Loss Without Starvation',
    bgFrom: '#EFF6FF',
    bgTo: '#DBEAFE',
    accent: '#1D4ED8',
  },
];

function buildThumbnailSvg({ badge, title, subtitle, bgFrom, bgTo, accent }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgFrom || '#F0FDF4'}"/>
      <stop offset="100%" stop-color="${bgTo || '#DCFCE7'}"/>
    </linearGradient>
    <radialGradient id="orb" cx="85%" cy="18%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg)"/>
  <rect width="1280" height="720" fill="url(#orb)"/>
  <circle cx="1100" cy="560" r="190" fill="${accent}" fill-opacity="0.08"/>
  <rect x="64" y="64" width="1152" height="592" rx="32" fill="#FFFFFF" fill-opacity="0.65" stroke="${accent}" stroke-opacity="0.22" stroke-width="2"/>
  <rect x="104" y="114" width="380" height="46" rx="23" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="294" y="143" fill="${accent}" font-family="Plus Jakarta Sans, Inter, Arial, sans-serif" font-size="18" font-weight="700" text-anchor="middle" letter-spacing="1.6">${badge}</text>
  <text x="104" y="315" fill="#10241D" font-family="Plus Jakarta Sans, Inter, Arial, sans-serif" font-size="62" font-weight="800">${title}</text>
  <text x="104" y="384" fill="#475E56" font-family="Plus Jakarta Sans, Inter, Arial, sans-serif" font-size="32" font-weight="500">${subtitle}</text>
  <line x1="104" y1="454" x2="430" y2="454" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
  <text x="104" y="532" fill="#10241D" font-family="Plus Jakarta Sans, Inter, Arial, sans-serif" font-size="24" font-weight="700">SIVA AAROGYA MANTRA • SIVA GANDHAMSETTY</text>
  <text x="104" y="572" fill="#52645D" font-family="Plus Jakarta Sans, Inter, Arial, sans-serif" font-size="20">IG @sivagadhamsetty (280K+)  •  YT @sivagadhamsetty1984 (56.6K+)</text>
</svg>`;
}

const SEED_VIDEOS = [
  // Stack 1: Knee Pain (3 videos)
  {
    id: 'vid-kp-1',
    heading: 'Knee Pain Morning Release & Stiffness Warmup',
    description:
      'Gentle 12-minute morning joint activation to ease stiff knees before standing, walking, or climbing stairs — safe for beginners and heavier body weights.',
    category: 'Knee Pain',
    seriesTag: 'Knee Pain',
    durationLabel: '01:14',
    isPaid: true,
    price: 199,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'kp-1-knee-mobility.svg',
    createdAt: '2026-12-10T09:00:00.000Z',
  },
  {
    id: 'vid-kp-2',
    heading: 'Joint-Safe Walking & Fat Loss Without Knee Strain',
    description:
      'How Siva structured daily step targets and pace intervals from 137.5 kg down to 110 kg without aggravating knee pain or swelling.',
    category: 'Knee Pain',
    seriesTag: 'Knee Pain',
    durationLabel: '01:14',
    isPaid: true,
    price: 249,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'kp-2-knee-walking.svg',
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'vid-kp-3',
    heading: 'Seated Knee Support & Recovery Flow (Zero Impact)',
    description:
      'Chair-supported leg and ankle alignment movements you can practice daily at home to build steady support around sensitive knees.',
    category: 'Knee Pain',
    seriesTag: 'Knee Pain',
    durationLabel: '01:14',
    isPaid: true,
    price: 299,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'kp-3-knee-strength.svg',
    createdAt: '2026-12-10T11:00:00.000Z',
  },

  // Stack 2: Arm Pain (2 videos)
  {
    id: 'vid-ap-1',
    heading: 'Arm, Shoulder & Upper Back Tension Reset',
    description:
      'Slow, soothing shoulder-blade and upper-arm mobility drills to release tightness from daily work, driving, and long phone or desk hours.',
    category: 'Arm Pain',
    seriesTag: 'Arm Pain',
    durationLabel: '01:14',
    isPaid: true,
    price: 199,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'ap-1-arm-shoulder.svg',
    createdAt: '2026-12-11T09:00:00.000Z',
  },
  {
    id: 'vid-ap-2',
    heading: 'Elbow, Forearm & Wrist Strain Care Routine',
    description:
      'Targeted gentle stretches and circulation habits for repetitive arm ache, forearm fatigue, and comfortable daily movement.',
    category: 'Arm Pain',
    seriesTag: 'Arm Pain',
    durationLabel: '01:14',
    isPaid: true,
    price: 249,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'ap-2-elbow-wrist.svg',
    createdAt: '2026-12-11T10:00:00.000Z',
  },

  // Stack 3: Gut Health (3 videos)
  {
    id: 'vid-gh-1',
    heading: 'Morning Gut Reset: Hydration, Fiber & Bloating Control',
    description:
      'Simple morning habits that calm heaviness, support smooth digestion, and prepare your stomach before your first Telugu home-cooked meal.',
    category: 'Gut Health',
    seriesTag: 'Gut Health',
    durationLabel: '01:14',
    isPaid: true,
    price: 249,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'gh-1-bloating-reset.svg',
    createdAt: '2026-12-12T09:00:00.000Z',
  },
  {
    id: 'vid-gh-2',
    heading: 'Telugu Home-Food Gut Plate: Curd, Pappu & Vegetables',
    description:
      'How to pair everyday South Indian kitchen staples—buttermilk, dal, cooked greens, and controlled rice portions—for happy gut bacteria and steady energy.',
    category: 'Gut Health',
    seriesTag: 'Gut Health',
    durationLabel: '01:14',
    isPaid: true,
    price: 299,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'gh-2-telugu-gut-meals.svg',
    createdAt: '2026-12-12T10:00:00.000Z',
  },
  {
    id: 'vid-gh-3',
    heading: 'Night Digestion, Acidity Relief & Dinner Timing Protocol',
    description:
      'Why early light dinners and a gentle 15-minute post-meal stroll eliminated late-night acidity and improved morning lightness.',
    category: 'Gut Health',
    seriesTag: 'Gut Health',
    durationLabel: '01:14',
    isPaid: true,
    price: 299,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'gh-3-evening-digestion.svg',
    createdAt: '2026-12-12T11:00:00.000Z',
  },

  // Stack 4: Weight Loss & Daily Routine (2 videos)
  {
    id: 'vid-wl-1',
    heading: '137.5 kg to 110 kg: My Complete 90-Day Blueprint',
    description:
      'Full breakdown of how Siva lost 27.5 kg in ~3 months without extreme starvation — covering weekly weigh-in habits, realistic portions, and mindset.',
    category: 'Weight Loss & Daily Routine',
    seriesTag: 'Weight Loss & Daily Routine',
    durationLabel: '01:14',
    isPaid: true,
    price: 349,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'wl-1-blueprint.svg',
    createdAt: '2026-12-13T09:00:00.000Z',
  },
  {
    id: 'vid-wl-2',
    heading: 'Telugu Home-Food Calorie Balance & Craving Control',
    description:
      'Practical daily meal swaps, tea/coffee timing, and evening craving fixes that keep you full while steadily dropping stubborn weight.',
    category: 'Weight Loss & Daily Routine',
    seriesTag: 'Weight Loss & Daily Routine',
    durationLabel: '01:14',
    isPaid: true,
    price: 399,
    demoFilename: 'seed-demo-clip.mp4',
    mainFilename: 'seed-full-clip.mp4',
    thumbnailFilename: 'wl-2-calorie-deficit.svg',
    createdAt: '2026-12-13T10:00:00.000Z',
  },
];

module.exports = {
  CREATOR_PROFILE,
  SEED_THUMBNAILS,
  SEED_VIDEOS,
  buildThumbnailSvg,
};
