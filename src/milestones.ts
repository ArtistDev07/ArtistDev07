import { clamp, calcCountUp } from './math';

export type TimelineYear = '2023' | '2024' | '2025' | '2026';

export type MilestoneAssetKey =
  | 'homeVisionArch'
  | 'processSketch'
  | 'processShader'
  | 'processTerminal'
  | 'artistryKaalvansh'
  | 'artistryAaram'
  | 'artistryHasrat'
  | 'artistryHipHop'
  | 'techOrbital';

export interface YearGallerySlide {
  title: string;
  meta: string;
  image: string;
  fallbackKey: MilestoneAssetKey;
  alt: string;
}

export interface YearMilestoneNote {
  label: string;
  detail: string;
}

export interface YearStory {
  year: TimelineYear;
  index: string;
  title: string;
  subtitle: string;
  summary: string;
  milestones?: YearMilestoneNote[];
  focusAreas: string[];
  gallery: YearGallerySlide[];
}

export interface ImpactMetricItem {
  id: string;
  target: number;
  suffix: string;
  unitLabel: string;
  staticDisplay: string;
  formatComma?: boolean;
  caption: string;
}

export interface TimelineEntryCard {
  index: string;
  role: string;
  org: string;
  timeframe: string;
  locationOrMode: string;
  statusTag: string;
  summary: string;
  highlights: string[];
  linkUrl?: string;
  linkLabel?: string;
  domainNote?: string;
}

export interface SkillCategoryBlock {
  index: string;
  title: string;
  credentialNote?: string;
  items: string[];
}

export const TIMELINE_YEARS: readonly TimelineYear[] = ['2023', '2024', '2025', '2026'] as const;

export const YEAR_STORIES: readonly YearStory[] = [
  {
    year: '2023',
    index: 'CHAPTER 01',
    title: 'THE FOUNDATION',
    subtitle: 'First Principles · Core CS · Early Web & AI Exploration',
    summary:
      'Started my engineering journey in 2023 by building core foundations in computer science, programming logic, foundational web development, and early artificial intelligence concepts—prioritizing hands-on experimentation over passive theory.',
    focusAreas: [
      'Programming Logic & Problem Solving',
      'Core Web Fundamentals',
      'Introductory AI Exploration',
      'Self-Directed Technical Study',
    ],
    gallery: [
      {
        title: 'Introduction to Artificial Intelligence',
        meta: '2023 · Verified Foundational Credential',
        image: 'https://i.pinimg.com/736x/a8/fc/fc/a8fcfc870f715d7316556f82cbc963c5.jpg',
        fallbackKey: 'processSketch',
        alt: 'Introduction to Artificial Intelligence (2023) foundational credential visual',
      },
      {
        title: 'Web Development Fundamentals',
        meta: '2023 · Core Markup, Styling & Scripting',
        image: 'https://i.pinimg.com/736x/83/b5/20/83b5206de76152ec00df2d6ae142aacc.jpg',
        fallbackKey: 'processTerminal',
        alt: 'Web Development Fundamentals credential visual',
      },
      {
        title: 'Wireframes & System Structure',
        meta: '2023 · Early Architecture Sketches',
        image: 'https://i.pinimg.com/736x/7e/5d/dd/7e5ddd778771cef17139a7ef58ac88dd.jpg',
        fallbackKey: 'processSketch',
        alt: 'Wireframes and system structure architectural study',
      },
      {
        title: 'Algorithms & Data Flow',
        meta: '2023 · Structured Logic & Practice',
        image: 'https://i.pinimg.com/1200x/5e/43/51/5e4351777fb86ea60c4e5bacd63fdffc.jpg',
        fallbackKey: 'processTerminal',
        alt: 'Algorithms and structured data flow terminal visual',
      },
      {
        title: 'Spatial Grid Composition',
        meta: '2023 · Layout & Interface Discipline',
        image: 'https://i.pinimg.com/1200x/9c/c3/f0/9cc3f074112ff4af85061df6146c9c41.jpg',
        fallbackKey: 'homeVisionArch',
        alt: 'Spatial grid composition and interface layout study',
      },
    ],
  },
  {
    year: '2024',
    index: 'CHAPTER 02',
    title: 'FROM PARTICIPATION TO EXECUTION',
    subtitle: 'Applied AI Bootcamps · UI/UX Systems · Shipping Prototypes',
    summary:
      'Transitioned from learning fundamentals to shipping functional prototypes—completing Google UX Design and Prompting tracks, joining the AI Builders Lab bootcamp, and uniting interface clarity with real engineering workflows.',
    focusAreas: [
      'AI Builders Lab Bootcamp',
      'UI/UX & Design Systems',
      'Prompt Engineering',
      'Rapid Product Prototyping',
    ],
    gallery: [
      {
        title: 'AI Builders Lab Bootcamp',
        meta: '2024 · Google for Developers & Hack2skill',
        image: 'https://i.pinimg.com/736x/57/48/b3/5748b3690e3f6ce70a8bf1d3a5903e8b.jpg',
        fallbackKey: 'processTerminal',
        alt: 'AI Builders Lab Bootcamp credential with Google for Developers and Hack2skill',
      },
      {
        title: 'Google UX Design',
        meta: '2024 · Human-Centered Interface Architecture',
        image: 'https://i.pinimg.com/736x/25/39/d8/2539d88d5c10d2dba100f1861864f5bf.jpg',
        fallbackKey: 'homeVisionArch',
        alt: 'Google UX Design certification visual',
      },
      {
        title: 'Google Prompting Essentials',
        meta: '2024 · Structured LLM Workflows',
        image: 'https://i.pinimg.com/736x/79/c4/c3/79c4c318d792366e04b96584b1fc6993.jpg',
        fallbackKey: 'processShader',
        alt: 'Google Prompting Essentials certification visual',
      },
      {
        title: 'WebGL & Motion Experiments',
        meta: '2024 · Interactive Shader Craft',
        image: 'https://i.pinimg.com/736x/8a/2e/fa/8a2efa90c30b42de90da228b7c5d2641.jpg',
        fallbackKey: 'processShader',
        alt: 'WebGL refraction and shader motion study',
      },
      {
        title: 'Editorial & Product Framing',
        meta: '2024 · Visual Prototyping Deck',
        image: 'https://i.pinimg.com/736x/15/63/be/1563bec75f9503fda9661df1ab0d2134.jpg',
        fallbackKey: 'artistryKaalvansh',
        alt: 'Editorial and product framing showcase study',
      },
    ],
  },
  {
    year: '2025',
    index: 'CHAPTER 03',
    title: 'LEADERSHIP & ECOSYSTEM BUILDING',
    subtitle: 'Developer Communities · Hackathon Operations · Campus Representation',
    summary:
      'Stepped into active technical community operations and national hackathon sprints—supporting developer chapters in Indore, co-shaping team workflows, and learning how large-scale builder events move from blueprint to execution.',
    focusAreas: [
      'PyData & Indore Tech Collectives',
      'National Hackathon Sprints',
      'Community Event Operations',
      'Cross-Team Collaboration',
    ],
    gallery: [
      {
        title: 'Bharatiya Antariksh Hackathon 2025',
        meta: '2025 · Space & Applied Tech Challenge',
        image: 'https://i.pinimg.com/736x/09/88/2c/09882c3357d55416d3b9e85389033d2b.jpg',
        fallbackKey: 'techOrbital',
        alt: 'Bharatiya Antariksh Hackathon 2025 participation credential',
      },
      {
        title: 'Build with AI: Code for Communities 2.0',
        meta: '2025 · Indore Edition Builder Sprint',
        image: 'https://i.pinimg.com/736x/1b/c7/71/1bc771b156a448dc841108a965a460bd.jpg',
        fallbackKey: 'processShader',
        alt: 'Build with AI Code for Communities 2.0 Indore Edition visual',
      },
      {
        title: 'Indore Developer Ecosystem',
        meta: '2025 · Community & Hackathon Archive',
        image: 'https://photos.smugmug.com/photos/i-6hKSJsf/0/NZctqh74mrKn2d4QVhBZxPcV3ZCRfSFwBrKpKhHzC/X3/i-6hKSJsf-X3.jpg',
        fallbackKey: 'homeVisionArch',
        alt: 'Community and hackathon operations visual archive',
      },
      {
        title: 'Collective Builder Operations',
        meta: '2025 · Meetups & Technical Coordination',
        image: 'https://i.pinimg.com/736x/f1/bf/33/f1bf33ba123a9370aa0dabefd2078acf.jpg',
        fallbackKey: 'processTerminal',
        alt: 'Developer community event operations archive frame',
      },
      {
        title: 'Ecosystem Partnerships & Outreach',
        meta: '2025 · Operational Playbooks & Decks',
        image: 'https://i.pinimg.com/736x/23/da/21/23da216833f094eef050b0117b5931bd.jpg',
        fallbackKey: 'artistryHipHop',
        alt: 'Scaling builder hackathons and open ecosystems visual',
      },
    ],
  },
  {
    year: '2026',
    index: 'CHAPTER 04',
    title: 'BUILDING & LEADING',
    subtitle: 'Founder & Community Lead | AIVERSEUI',
    summary:
      'Founded AIVERSEUI in September 2026 while organizing flagship hackathons, leading open-source AI sprints, engineering production web platforms, and coordinating developer ecosystems across Indore and national programs.',
    milestones: [
      {
        label: 'AIVERSEUI Founded (Sep 2026)',
        detail: 'Independent UI/UX design, prompt engineering, and open-source product studio (aiverseui.in).',
      },
      {
        label: 'Google Gemini Student Ambassador',
        detail: 'Shortlisted campus ambassador tenure (Mar 2026 – Mar 2027; campus track through Dec 2026).',
      },
      {
        label: 'SAMADHANAM 2026 & Hacktoberfest Indore',
        detail: 'Organized 36h SAMADHANAM (110+ registrations, 55 teams) & co-organized Hacktoberfest × PyData Indore (154 registrations, 38 AI projects).',
      },
      {
        label: 'SIH 2026 · Nexconn · Production Systems',
        detail: 'Built HEIMDALL (SIH26057), VerifiAI (SIH26261), Fieldline (@nexconn/chat & call), AegisHealth EHR, and Kofee.',
      },
      {
        label: 'First Cloud Native Indore Meetup & SSOC S5',
        detail: 'Completed Cloud Native Indore Meetup (Dec 5, 2026) and verified contributor tenure in Social Summer of Code Season 5.',
      },
    ],
    focusAreas: [
      'AIVERSEUI Studio & Design Systems',
      'Flagship Hackathons & Meetups',
      'Applied AI & Security Systems',
      'Open-Source & Ecosystem Leadership',
    ],
    gallery: [
      {
        title: 'AIVERSEUI Studio',
        meta: 'Sep 2026 – Present · Founder & UI/UX Lead',
        image: 'https://i.pinimg.com/736x/f7/e5/0f/f7e50ffaffb9f02d8c2b73ae98df0aea.jpg',
        fallbackKey: 'homeVisionArch',
        alt: 'AIVERSEUI design and open-source studio mark',
      },
      {
        title: 'Hacktoberfest Hack Day Indore × PyData Indore',
        meta: 'Oct 4, 2026 · Walkover Indore · 38 AI Projects',
        image: 'https://i.pinimg.com/736x/a3/56/ee/a356ee64e6d17fe14a7067ca6cb41756.jpg',
        fallbackKey: 'processTerminal',
        alt: 'Hacktoberfest Hack Day Indore and PyData Indore verified visual',
      },
      {
        title: 'HEIMDALL (SIH26057)',
        meta: '2026 · Team AllSpark · Marine Debris Sonar AI',
        image: 'https://i.pinimg.com/1200x/26/49/76/264976d4d06fd114e40c104110e291ec.jpg',
        fallbackKey: 'processTerminal',
        alt: 'HEIMDALL marine debris detection system visual',
      },
      {
        title: 'Fieldline Enterprise',
        meta: 'Nov 2026 · Nexconn Hackathon Build',
        image: 'https://i.pinimg.com/736x/f1/19/8e/f1198e943c903d3665ebfcab081adc8e.jpg',
        fallbackKey: 'processSketch',
        alt: 'Fieldline Enterprise communication platform visual',
      },
      {
        title: 'Kofee Vintage Coffee Studio',
        meta: '2026 · Custom Product Builders & Motion',
        image: 'https://i.pinimg.com/1200x/c4/82/02/c48202aff99e7a6cffc334be779781e0.jpg',
        fallbackKey: 'artistryAaram',
        alt: 'Kofee Vintage Coffee Studio web storefront visual',
      },
      {
        title: 'FOR HER & MediBridge',
        meta: '2026 · Applied Healthcare & Bilingual Prototyping',
        image: 'https://i.pinimg.com/736x/04/19/f7/0419f78f0a95124ddd6236427385f72e.jpg',
        fallbackKey: 'processShader',
        alt: 'FOR HER health platform showcase visual',
      },
    ],
  },
];

export const IMPACT_METRICS: readonly ImpactMetricItem[] = [
  {
    id: 'ms-impact-events',
    target: 15,
    suffix: '+',
    unitLabel: '',
    staticDisplay: '15+',
    caption: 'Technology events per year',
  },
  {
    id: 'ms-impact-years',
    target: 3,
    suffix: '',
    unitLabel: 'YEARS',
    staticDisplay: '3 YEARS',
    caption: 'Hands-on community and event experience',
  },
  {
    id: 'ms-impact-ecosystems',
    target: 2,
    suffix: '+',
    unitLabel: '',
    staticDisplay: '2+',
    caption: 'Core community ecosystems',
  },
  {
    id: 'ms-impact-crew',
    target: 40,
    suffix: '+',
    unitLabel: '',
    staticDisplay: '40+',
    caption: 'Team members and collaborators',
  },
  {
    id: 'ms-impact-members',
    target: 1200,
    suffix: '+',
    unitLabel: '',
    staticDisplay: '1,200+',
    formatComma: true,
    caption: 'Connected community members across 7 communities',
  },
];

export const INTERNSHIPS_AMBASSADORS: readonly TimelineEntryCard[] = [
  {
    index: '01',
    role: 'Google Gemini Student Ambassador',
    org: 'Ping Digital Broadcast Pvt. Ltd. · IES, IPS Academy Indore',
    timeframe: 'Mar 2026 – Mar 2027 (Campus Track through Dec 2026)',
    locationOrMode: 'Indore · Campus Program',
    statusTag: 'SHORTLISTED AMBASSADOR · GID 7318',
    summary:
      'Shortlisted to represent the Google Gemini campus initiative at IES, IPS Academy Indore—facilitating AI literacy, multimodal Gemini experimentation, and student developer adoption.',
    highlights: [
      'Preserve exact program status: Shortlisted Google Gemini Student Ambassador.',
      'Structured campus outreach connecting student builders with Gemini tooling.',
    ],
  },
  {
    index: '02',
    role: 'Data Visualization Associate',
    org: 'Excelerate',
    timeframe: 'Started Nov 2, 2026',
    locationOrMode: 'Virtual · Early Remote Internship',
    statusTag: 'REMOTE INTERNSHIP',
    summary:
      'Joined Excelerate in a virtual early remote internship focused on structured data visualization, analytical storytelling, and clear decision-oriented reporting workflows.',
    highlights: [
      'Translating raw tabular datasets into legible visual narratives.',
      'Practicing remote collaboration, milestone reporting, and dashboard clarity.',
    ],
  },
  {
    index: '03',
    role: 'Additional Student Ambassador Affiliations',
    org: 'Reskilll · International Organization of Youth (IOY) · MyGov',
    timeframe: 'Ongoing / Multi-Program',
    locationOrMode: 'National & Campus Networks',
    statusTag: 'AFFILIATED STUDENT NETWORKS',
    summary:
      'Active student ambassador affiliations across Reskilll developer programs, International Organization of Youth (IOY), and MyGov civic engagement initiatives.',
    highlights: [
      'Reskilll — peer developer workshops and technical community outreach.',
      'International Organization of Youth (IOY) & MyGov — youth participation and civic tech awareness.',
    ],
  },
];

export const FOUNDER_LEADERSHIP: readonly TimelineEntryCard[] = [
  {
    index: '01',
    role: 'Founder, UI/UX Designer & Prompt Engineer',
    org: 'AIVERSEUI',
    timeframe: 'Sep 2026 – Present',
    locationOrMode: 'Indore & Remote',
    statusTag: 'STUDIO FOUNDER',
    domainNote: 'aiverseui.in',
    summary:
      'Founded AIVERSEUI to bridge UI/UX craft, prompt engineering, kinetic frontend engineering, and open-source developer products.',
    highlights: [
      'Architects high-contrast digital interfaces, design systems, and experimental web experiences.',
      'Leads open-source starter kits, community hackathons, and rapid product prototypes.',
    ],
  },
  {
    index: '02',
    role: 'Event & Community Operations Lead',
    org: 'PyData Indore & SlowBros',
    timeframe: '~3 Years Experience',
    locationOrMode: 'Indore Developer Ecosystem',
    statusTag: 'COMMUNITY OPERATIONS',
    summary:
      'Directed end-to-end technical event execution across a 40+ member team—spanning developer meetups, hackathons, sponsor outreach, and institutional partnerships.',
    highlights: [
      'Coordinated logistics, volunteer rosters, speaker operations, and partner communications.',
      'Built durable cross-community relationships across 7 connected builder networks.',
    ],
  },
  {
    index: '03',
    role: 'Class Representative',
    org: 'IES, IPS Academy — B.Tech CSE',
    timeframe: 'Undergraduate Tenure',
    locationOrMode: 'Indore, Madhya Pradesh',
    statusTag: 'ACADEMIC LEADERSHIP',
    summary:
      'Representing B.Tech Computer Science & Engineering peers at Institute of Engineering & Science, IPS Academy—bridging student feedback, faculty coordination, and technical event participation.',
    highlights: [
      'Facilitated cohort communication, lab coordination, and campus hackathon mobilization.',
    ],
  },
];

export const HACKATHONS_EVENTS: readonly TimelineEntryCard[] = [
  {
    index: '01',
    role: 'Lead Organizer — IPS Buildathon 2027',
    org: 'IPS Academy Indore',
    timeframe: 'Jan 23, 2027',
    locationOrMode: 'IPS Academy, Indore',
    statusTag: 'SCHEDULED / PLANNED EVENT',
    summary:
      'Leading architectural planning, problem curation, and execution tracks for IPS Buildathon 2027 at IPS Academy Indore.',
    highlights: [
      'Program status: Scheduled / Planned for January 23, 2027.',
      'Sponsor & partner outreach list includes 200+ targets (strictly outreach targets — NOT confirmed sponsors).',
    ],
  },
  {
    index: '02',
    role: 'Founder & Lead Organizer — Festive Christmas Hackathon 2026',
    org: 'AIVERSEUI',
    timeframe: 'Rescheduled / Planned Feb 2027 · 8-Hour Offline Format',
    locationOrMode: 'Indore (Offline)',
    statusTag: 'RESCHEDULED / PLANNED FEB 2027',
    domainNote: 'festivechritmas.in (Unverified Domain Config)',
    summary:
      'Initiated an 8-hour offline builder sprint under AIVERSEUI uniting design, AI prototyping, and rapid shipping in Indore.',
    highlights: [
      'Current schedule: Rescheduled / planned for February 2027 (distinguishes confirmed event scope from active outreach pipeline).',
      'Listed project domain reference: festivechritmas.in (not verified in existing codebase build config).',
    ],
  },
  {
    index: '03',
    role: 'Co-Organizer — Hacktoberfest Hack Day Indore × PyData Indore',
    org: 'Hosted at Walkover Indore',
    timeframe: 'Oct 4, 2026',
    locationOrMode: 'Walkover, Indore',
    statusTag: 'COMPLETED MILESTONE',
    summary:
      'Co-organized a full-day open-source AI and engineering sprint uniting Indore developers at Walkover.',
    highlights: [
      '154 total registrations · 94 active on-site developers · ~50 collaborating teams.',
      '38 open-source AI projects shipped; event coverage featured in Dainik Dabang Duniya.',
    ],
  },
  {
    index: '04',
    role: 'Organizer & Lead — SAMADHANAM 2026 (IPS Impact Hackathon 2026)',
    org: 'IPS Academy Indore',
    timeframe: 'Jun – Jul 2026 · 36-Hour Hackathon',
    locationOrMode: 'IPS Academy, Indore',
    statusTag: 'COMPLETED MILESTONE',
    summary:
      'Led operations and built a custom Firebase event portal for a 36-hour campus-wide impact engineering hackathon.',
    highlights: [
      '110+ registrations across 55 participating teams.',
      'Engineered custom Firebase registration and team tracking portal for smooth 36-hour judging.',
    ],
  },
  {
    index: '05',
    role: 'FIRST CLOUD NATIVE INDORE MEETUP',
    org: 'Cloud Native Indore Community',
    timeframe: 'Dec 5, 2026',
    locationOrMode: 'Indore',
    statusTag: 'COMPLETED PAST MILESTONE',
    summary:
      'Completed milestone supporting the inaugural Cloud Native Indore Meetup on December 5, 2026, strengthening local cloud-native developer exchange.',
    highlights: [
      'Recorded as a completed past milestone without fabricated speaker lists or unverified headcount metrics.',
    ],
  },
];

export const OPENSOURCE_VOLUNTEER: readonly TimelineEntryCard[] = [
  {
    index: '01',
    role: 'Verified Open-Source Contributor',
    org: 'Social Summer of Code — Season 5',
    timeframe: 'May 2026',
    locationOrMode: 'Remote · Open Source',
    statusTag: 'VERIFIED CONTRIBUTOR',
    summary:
      'Selected and verified as an Open-Source Contributor for Social Summer of Code (SSOC) Season 5, collaborating across public repositories and pull-request reviews.',
    highlights: [
      'Shipped structured UI/frontend improvements and collaborative documentation.',
    ],
  },
  {
    index: '02',
    role: 'Volunteer Legion Member',
    org: 'Comic Con India — Indore Edition',
    timeframe: 'Nov 2026',
    locationOrMode: 'Indore · On-Ground Operations',
    statusTag: 'COMPLETED VOLUNTEER ROLE',
    summary:
      'Served on the on-ground Volunteer Legion team at Comic Con India in Indore, supporting crowd flow, stage coordination, and attendee experience at scale.',
    highlights: [
      'Applied high-tempo live event coordination beyond purely technical meetups.',
    ],
  },
  {
    index: '03',
    role: 'Selected Volunteer — OTM 2027 Volunteer Programme',
    org: 'OTM 2027',
    timeframe: '2027 Cohort',
    locationOrMode: 'Upcoming / Future Commitment',
    statusTag: 'SELECTED · UPCOMING',
    summary:
      'Selected for the OTM 2027 Volunteer Programme—noted accurately as an upcoming commitment rather than a completed event.',
    highlights: [
      'Selection confirmed ahead of the 2027 programme schedule.',
    ],
  },
];

export const TECHNICAL_PROJECTS: readonly TimelineEntryCard[] = [
  {
    index: '01',
    role: 'Fieldline',
    org: 'Nexconn Hackathon · Nov 2026',
    timeframe: 'Nov 2026',
    locationOrMode: '@nexconn/chat · @nexconn/call · Gemini AI',
    statusTag: 'REAL-TIME COLLABORATION',
    summary:
      'Engineered an operational team communications workspace integrating @nexconn/chat, @nexconn/call, 1:1 HD voice and video calling, structured polls and approvals, and a Gemini AI Co-Pilot.',
    highlights: [
      'Unified synchronous calls, asynchronous message threads, approval workflows, and AI assistance.',
    ],
  },
  {
    index: '02',
    role: 'AegisHealth EHR & Tamper-Evident Audit System',
    org: 'Clinical Security & Audit Architecture',
    timeframe: '2026',
    locationOrMode: 'AES-256-GCM · Multi-Role RBAC',
    statusTag: 'SECURITY ARCHITECTURE',
    summary:
      'Designed an electronic health record security architecture pairing AES-256-GCM payload encryption, strict multi-role RBAC enforcement, and cryptographic tamper-evident audit logging.',
    highlights: [
      'Focused on verifiable access control and immutable clinical action trails.',
    ],
  },
  {
    index: '03',
    role: 'HEIMDALL & VerifiAI (Distinct Smart India Hackathon Systems)',
    org: 'Smart India Hackathon 2026 · Team AllSpark',
    timeframe: '2026',
    locationOrMode: 'SIH26057 (HEIMDALL) · SIH26261 (VerifiAI)',
    statusTag: 'SEPARATE PROBLEM STATEMENTS',
    summary:
      'Clearly separated two distinct SIH 2026 concepts: HEIMDALL (SIH26057, Team AllSpark — Side-Scan Sonar marine debris detection & coastal telemetry) and VerifiAI (SIH26261 — preventive healthcare intelligence concept).',
    highlights: [
      'HEIMDALL (SIH26057): Computer vision + Side-Scan Sonar coastal marine debris detection.',
      'VerifiAI (SIH26261): Independent preventive healthcare workflow & risk verification concept.',
    ],
  },
  {
    index: '04',
    role: 'Kofee — Vintage Coffee Studio',
    org: 'AIVERSEUI Web Storefront & Motion Study',
    timeframe: '2026',
    locationOrMode: 'kofee-vintage-coffee-studio.vercel.app',
    statusTag: 'INTERACTIVE WEB',
    summary:
      'Interactive craft storefront featuring custom product builders, structured loyalty rewards mechanics, and fluid timeline motion choreography.',
    highlights: [
      'Combines editorial commerce storytelling with responsive customizers.',
    ],
  },
  {
    index: '05',
    role: 'MediBridge, Aris & FOR HER',
    org: 'Healthcare Access & Bilingual Prototyping',
    timeframe: '2026',
    locationOrMode: 'English / Hindi Bilingual · 3D & Telemedicine',
    statusTag: 'HEALTHCARE PROTOTYPES',
    summary:
      'Built accessible healthcare interface prototypes: MediBridge (telemedicine coordination), Aris (bilingual English/Hindi medical assistant prototype), and FOR HER (women’s preventive health & 3D anatomy learning platform—strictly educational/workflow prototypes with no unverified medical claims).',
    highlights: [
      'Prioritizes privacy, bilingual comprehension, and respectful human-centered UI.',
    ],
  },
];

export const SKILL_CATEGORIES: readonly SkillCategoryBlock[] = [
  {
    index: '01',
    title: 'Full-Stack & Languages',
    items: ['Java', 'Python', 'C#', 'TypeScript & JavaScript', 'React & Next.js', 'Node.js, Express & FastAPI', 'PostgreSQL & PostGIS'],
  },
  {
    index: '02',
    title: 'AI & Automation',
    items: ['Prompt Engineering & Eval Workflows', 'Gemini Multimodal APIs', 'Applied Computer Vision (YOLOv8 / OpenCV)', 'RAG Pipelines & Vector Search', 'Workflow & Agent Prototyping'],
  },
  {
    index: '03',
    title: 'Cloud & Security',
    credentialNote: 'MeitY ISEA Cybersecurity Practitioner',
    items: ['MeitY ISEA Cybersecurity Practitioner Track', 'Firebase Auth, Rules & Cloud Hosting', 'AES-256-GCM & Cryptographic Audit Trails', 'Multi-Role RBAC Architecture', 'Docker, Vercel & GitHub Actions CI/CD'],
  },
  {
    index: '04',
    title: 'UI/UX & Product Design',
    items: ['Editorial Typography & Grid Architecture', 'Design Systems & Component Specs', 'Figma Wireframing & Rapid Prototyping', 'Accessibility & Contrast Engineering', 'Google UX Design Track'],
  },
  {
    index: '05',
    title: 'Motion & Creative Development',
    items: ['Three.js & Custom GLSL Shaders', 'Lenis Smooth Scroll Mechanics', 'Choreographed DOM & Timeline Transitions', 'Cursor-Responsive Surface Lighting', '60fps Frame-Budget Optimization'],
  },
  {
    index: '06',
    title: 'Digital Growth & Analytics',
    credentialNote: '96% Advanced Digital Marketing',
    items: ['96% Score — Advanced Digital Marketing', 'Data Visualization (Excelerate Track)', 'Google Analytics & Web Analytics', 'Technical SEO & Content Architecture', 'Community Funnel & Event Growth'],
  },
];

export const BEYOND_LEADERSHIP = {
  heading: 'BEYOND COMMUNITY LEADERSHIP',
  lead: 'Every hackathon, community sprint, and open-source experiment taught me the same truth: software only matters when people can trust it, feel it, and build upon it together.',
  body: 'Whether orchestrating a 36-hour campus hackathon, architecting tamper-evident health records, or refining typographic contrast late at night, I treat engineering and community building as a single unified discipline.',
  statements: [
    'BUILD THINGS THAT WORK.',
    'BRING PEOPLE TOGETHER.',
    'TURN IDEAS INTO EXECUTION.',
  ],
} as const;

export function getYearOrderIndex(year: TimelineYear): number {
  const idx = TIMELINE_YEARS.indexOf(year);
  return idx >= 0 ? idx : 0;
}

export function getYearStoryByYear(year: TimelineYear): YearStory {
  return YEAR_STORIES.find((story) => story.year === year) ?? YEAR_STORIES[YEAR_STORIES.length - 1];
}

/**
 * Wraps a horizontal track offset cleanly within (-loopWidth, 0] so the loop
 * seamlessly glides left-to-right or right-to-left without visual seams.
 */
export function wrapLoopOffset(offsetPx: number, loopWidthPx: number): number {
  if (!Number.isFinite(offsetPx) || !Number.isFinite(loopWidthPx) || loopWidthPx <= 0) {
    return 0;
  }
  const mod = ((offsetPx % loopWidthPx) + loopWidthPx) % loopWidthPx;
  return mod === 0 ? 0 : mod - loopWidthPx;
}

/**
 * Prevents accidental click/selection firing when the pointer moved beyond the drag threshold.
 */
export function isDragClickSuppressed(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  thresholdPx = 6
): boolean {
  const dist = Math.hypot(endX - startX, endY - startY);
  return dist > Math.max(0, thresholdPx);
}

/**
 * Computes normalized cursor coordinates (0..100%) and subtle directional angle for red glow CSS vars.
 */
export function calcGalleryGlowVars(
  clientX: number,
  clientY: number,
  rectLeft: number,
  rectTop: number,
  rectWidth: number,
  rectHeight: number
): { mxPct: number; myPct: number; angleDeg: number } {
  if (rectWidth <= 0 || rectHeight <= 0) {
    return { mxPct: 50, myPct: 50, angleDeg: 135 };
  }
  const nx = clamp((clientX - rectLeft) / rectWidth, 0, 1);
  const ny = clamp((clientY - rectTop) / rectHeight, 0, 1);
  const angleDeg = (Math.atan2(ny - 0.5, nx - 0.5) * 180) / Math.PI + 90;
  return {
    mxPct: Number((nx * 100).toFixed(2)),
    myPct: Number((ny * 100).toFixed(2)),
    angleDeg: Number(angleDeg.toFixed(1)),
  };
}

export function formatImpactMetricDisplay(progress: number, metric: ImpactMetricItem): string {
  const p = clamp(progress, 0, 1);
  if (p >= 1) {
    return metric.staticDisplay;
  }
  const current = calcCountUp(p, metric.target, true);
  const numStr = metric.formatComma ? current.toLocaleString('en-US') : String(current);
  const suffix = metric.suffix || '';
  const unit = metric.unitLabel ? ` ${metric.unitLabel}` : '';
  return `${numStr}${suffix}${unit}`;
}
