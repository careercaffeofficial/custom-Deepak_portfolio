export const THEME_PRESETS = {
  home: {
    label: 'Midnight Obsidian',
    bgPrimary: '#110d1a',
    bgSecondary: '#0a0710',
    bgSurface: '#050308',
    bgSubtle: '#1c162b',
    cardBg: '#07050a',
    accentPurple: '#c084fc',
  },
  'bench-sales': {
    label: 'Royal Purple',
    bgPrimary: '#4d1d80',
    bgSecondary: '#3b1464',
    bgSurface: '#0a0314',
    bgSubtle: '#1f0a38',
    cardBg: '#090314',
    accentPurple: '#c084fc',
  },
  'namma-yatri': {
    label: 'Civic Emerald',
    bgPrimary: '#005F3F',
    bgSecondary: '#022418',
    bgSurface: '#021a12',
    bgSubtle: '#032b1e',
    cardBg: '#02150e',
    accentPurple: '#10b981',
  },
  'job-pulse': {
    label: 'Electric Cobalt',
    bgPrimary: '#0a489e',
    bgSecondary: '#081b44',
    bgSurface: '#040b14',
    bgSubtle: '#080f2b',
    cardBg: '#040b14',
    accentPurple: '#7195f8',
  },
  gymogram: {
    label: 'Sunset Ember',
    bgPrimary: '#24130d',
    bgSecondary: '#3d1407',
    bgSurface: '#140602',
    bgSubtle: '#2f0f06',
    cardBg: '#170702',
    accentPurple: '#FF6B35',
  },
  laundry: {
    label: 'Deep Sapphire',
    bgPrimary: '#005988',
    bgSecondary: '#0a1b40',
    bgSurface: '#040c20',
    bgSubtle: '#020d24',
    cardBg: '#050e24',
    accentPurple: '#38bdf8',
  },
  'lead-generator': {
    label: 'Petrol Teal',
    bgPrimary: '#062a56',
    bgSecondary: '#07242c',
    bgSurface: '#020e12',
    bgSubtle: '#04171f',
    cardBg: '#031116',
    accentPurple: '#22d3ee',
  },
  'design-system': {
    label: 'Violet Slate',
    bgPrimary: '#4a0355',
    bgSecondary: '#131034',
    bgSurface: '#070617',
    bgSubtle: '#1b0a2e',
    cardBg: '#08071a',
    accentPurple: '#e879f9',
  },
  stripe: {
    label: 'Midnight Blurple',
    bgPrimary: '#1e144f',
    bgSecondary: '#120b34',
    bgSurface: '#070316',
    bgSubtle: '#291b6b',
    cardBg: '#09041a',
    accentPurple: '#818cf8',
  },
  zoho: {
    label: 'Corporate Steel Navy',
    bgPrimary: '#0f2d52',
    bgSecondary: '#091e38',
    bgSurface: '#030a13',
    bgSubtle: '#163d6e',
    cardBg: '#040c17',
    accentPurple: '#60a5fa',
  },
  work: {
    label: 'Charcoal Slate',
    bgPrimary: '#121217',
    bgSecondary: '#0a0a0d',
    bgSurface: '#050507',
    bgSubtle: '#1c1c24',
    cardBg: '#08080a',
    accentPurple: '#c084fc',
  },
  about: {
    label: 'Warm Obsidian',
    bgPrimary: '#16171d',
    bgSecondary: '#0e0f13',
    bgSurface: '#07070a',
    bgSubtle: '#22232c',
    cardBg: '#0b0c0f',
    accentPurple: '#facc15',
  },
  research: {
    label: 'Obsidian Navy',
    bgPrimary: '#10141f',
    bgSecondary: '#0a0d14',
    bgSubtle: '#191f2e',
    bgSurface: '#05070a',
    cardBg: '#07090e',
    accentPurple: '#38bdf8',
  },
};

function makeSeedSvg(w, h, bg1, bg2, accent, title, subtitle) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  <rect x="36" y="36" width="${w - 72}" height="${h - 72}" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
  <rect x="60" y="60" width="80" height="6" fill="${accent}"/>
  <text x="60" y="${h / 2 - 8}" fill="#ffffff" font-family="Outfit, Inter, sans-serif" font-size="34" font-weight="700">${title}</text>
  <text x="60" y="${h / 2 + 28}" fill="rgba(255,255,255,0.68)" font-family="Inter, sans-serif" font-size="16" font-weight="500">${subtitle}</text>
</svg>`;
}

export const SEED_MEDIA_ASSETS = [
  { filename: 'seed-portrait.svg', content: makeSeedSvg(600, 800, '#140b24', '#07050a', '#c084fc', 'PORTRAIT', 'Stored in MongoDB GridFS') },
  { filename: 'seed-case-emerald.svg', content: makeSeedSvg(1200, 750, '#00472f', '#02150e', '#10b981', 'CIVIC REPORTING FLOW', 'Case Study Cover') },
  { filename: 'seed-case-cobalt.svg', content: makeSeedSvg(1200, 750, '#093473', '#040b14', '#7195f8', 'JOB PULSE DASHBOARD', 'Real-time feed architecture') },
  { filename: 'seed-case-purple.svg', content: makeSeedSvg(1200, 750, '#3e1669', '#090314', '#c084fc', 'BENCH SALES AI', 'Enterprise recruitment workspace') },
  { filename: 'seed-case-violet.svg', content: makeSeedSvg(1200, 750, '#3b0745', '#070617', '#e879f9', 'LEO DESIGN SYSTEM', 'Primitive to Semantic tokens') },
  { filename: 'seed-case-blurple.svg', content: makeSeedSvg(1200, 750, '#1e144f', '#070316', '#818cf8', 'STRIPE UX ANALYSIS', 'Information hierarchy teardown') },
  { filename: 'seed-case-navy.svg', content: makeSeedSvg(1200, 750, '#101d35', '#05070a', '#38bdf8', 'NON-DETERMINISTIC AI', 'Human-in-the-loop controls') },
  { filename: 'seed-sketch-1.svg', content: makeSeedSvg(800, 900, '#191922', '#09090d', '#facc15', 'SKETCH STUDY 01', 'Observational study') },
  { filename: 'seed-sketch-2.svg', content: makeSeedSvg(800, 700, '#181820', '#09090d', '#facc15', 'SKETCH STUDY 02', 'Proportion and grid') },
  { filename: 'seed-sketch-3.svg', content: makeSeedSvg(800, 700, '#16161d', '#09090d', '#facc15', 'SKETCH STUDY 03', 'Light and contrast') },
  { filename: 'seed-graphic-tall.svg', content: makeSeedSvg(800, 1200, '#201033', '#090314', '#c084fc', 'EDITORIAL POSTER', 'Visual design') },
  { filename: 'seed-graphic-1.svg', content: makeSeedSvg(800, 700, '#121826', '#05070a', '#38bdf8', 'GRID SPECIMEN', 'Visual exploration') },
  { filename: 'seed-graphic-wide.svg', content: makeSeedSvg(1200, 650, '#1c1224', '#08050d', '#f472b6', '3D PACKAGING', 'Wide showcase artwork') },
  { filename: 'seed-graphic-2.svg', content: makeSeedSvg(800, 700, '#18181f', '#07070a', '#facc15', 'TYPE SPECIMEN', 'Brand direction') },
];

export function createSeedData() {
  return {
    themePresets: THEME_PRESETS,
    profile: {
      brandName: 'DESIGNER',
      fullName: 'Alex Rivera',
      siteTitle: 'Alex Rivera · AI Product Designer',
      roleEyebrow: 'Open to opportunities',
      headlineLine1: 'Full-time',
      headlineEm1: 'Product Designer',
      headlineLine2: '& Part-time',
      headlineEm2: 'Developer.',
      subheadline:
        'Specializing in B2B SaaS & AI-powered enterprise products — I turn complex workflows into intuitive experiences, and bring them to life with code.',
      heroCtaPrimary: 'View case studies',
      heroCtaSecondary: 'Read philosophy',
      portraitUrl: '/uploads/seed-portrait.svg',
      resumeUrl: '',
      email: 'hello@example.com',
      locationText: 'Crafted in San Francisco',
      availabilityText: 'Available for select projects',
      footerHeadline: "Let's build something",
      footerAccent: 'remarkable together.',
      footerBio:
        'AI Product Designer specialising in B2B SaaS, enterprise workflows, and human-centred systems.',
      socials: [
        { label: 'LinkedIn', url: 'https://linkedin.com', key: 'linkedin' },
        { label: 'Behance', url: 'https://behance.net', key: 'behance' },
        { label: 'Instagram', url: 'https://instagram.com', key: 'instagram' },
        { label: 'GitHub', url: 'https://github.com', key: 'github' },
      ],
      skills: [
        'Figma',
        'UI/UX Design',
        'Agentic AI',
        'HTML/CSS/JS',
        'B2B SaaS',
        'Design Systems',
        'Prototyping',
        'User Research',
        'React',
        'Design Tokens',
      ],
    },
    home: {
      selectedWorkHeading: 'Selected Work',
      selectedWorkEyebrow: 'Product Design & Research',
      workPageTitle: 'Selected Work',
      workPageSubtitle:
        'Case studies covering B2B SaaS product design, full-stack tooling, design systems, and visual work.',
      researchPageTitle: 'Research',
      researchPageSubtitle:
        'Thoughts on enterprise UX reverse-engineering, non-deterministic AI interfaces, and layout architecture.',
      philosophyHeading: 'Philosophy',
      philosophyLead:
        'Simplicity through thoughtful design. AI that empowers people. Every interaction should make work clearer, faster, and more meaningful.',
      philosophyBody:
        'I design digital products that combine human-centered design, systems thinking, and AI to solve complex problems. My focus is on creating intuitive, scalable experiences that improve collaboration, simplify workflows, and help people and businesses achieve better outcomes.',
      metrics: [
        { value: 3, suffix: '+', label: 'Years in product design' },
        { value: 8, suffix: '+', label: 'Enterprise Products Designed' },
      ],
      aiWorkflowHeading: 'AI as Design Partner',
      aiWorkflowIntro:
        'A systematic framework describing how I incorporate agentic AI and machine intelligence throughout my end-to-end design process. Click any phase below to examine details.',
      aiWorkflowSteps: [
        {
          id: 'step-1',
          stepNumber: 1,
          shortTitle: 'Discovery & Data Collection',
          detailTitle: 'Discovery Phase',
          description:
            'I cluster raw stakeholder transcripts, support tickets, and user feedback logs with LLMs to surface friction patterns and initial directional hypotheses.',
          timeline: '2–3 weeks',
          collaborators: 'Design, PM, UX Research',
        },
        {
          id: 'step-2',
          stepNumber: 2,
          shortTitle: 'Research Synthesis',
          detailTitle: 'Research Synthesis',
          description:
            'AI highlights recurring themes and structures them into functional opportunity buckets. I validate every insight against primary evidence before defining requirements.',
          timeline: '1–2 weeks',
          collaborators: 'Product Design',
        },
        {
          id: 'step-3',
          stepNumber: 3,
          shortTitle: 'Journey Mapping & Wireframing',
          detailTitle: 'Journey Mapping',
          description:
            'Draft flows are generated rapidly and reviewed alongside engineering teams to flag edge cases, permissions, and technical constraints early.',
          timeline: '1 week',
          collaborators: 'Design + Frontend Eng',
        },
        {
          id: 'step-4',
          stepNumber: 4,
          shortTitle: 'Rapid Prototyping',
          detailTitle: 'Rapid Prototyping',
          description:
            'Functional HTML/React prototypes verify complex transitions, keyboard navigation, and AI response tolerances in real browser testing.',
          timeline: '2 weeks',
          collaborators: 'Design + Frontend Eng',
        },
        {
          id: 'step-5',
          stepNumber: 5,
          shortTitle: 'Launch, Observe & Refine',
          detailTitle: 'Launch & Learn',
          description:
            'Post-launch telemetry is grouped to identify recurring user drop-offs, slowdowns, or prompt errors, feeding straight into the next iteration.',
          timeline: 'Continuous',
          collaborators: 'Core Product Team',
        },
      ],
    },
    about: {
      pageTitle: 'About Me',
      capabilitiesHeading: 'Core Capabilities',
      radarHeading: 'Design Profile',
      experienceHeading: 'Professional History',
      educationHeading: 'Education',
      portraitUrl: '/uploads/seed-portrait.svg',
      bioLead:
        'I am a Product Designer & Technologist specializing in complex B2B platforms, design systems, and AI workflow automation.',
      bioBody:
        'With a foundation in Computer Science and Human-Centered Design, I bridge design and engineering across research, systems architecture, and production code.',
      capabilities: [
        'Product Strategy',
        'User Experience & Research',
        'Complex Design Systems',
        'Web Accessibility (WCAG 2.2)',
        'Interactive Prototyping',
        'LLM & AI Workflow Mapping',
        'Information Architecture',
      ],
      radarSubtitle:
        'A visual overview of core product design capabilities developed through real-world projects.',
      competencies: [
        {
          name: 'Product Thinking',
          score: 88,
          description: 'Strategic product vision, roadmap planning, and feature prioritization.',
          achievements: ['Feature Prioritization', 'User Story Mapping', 'OKR-Driven Design', 'Stakeholder Alignment'],
        },
        {
          name: 'UX Research',
          score: 84,
          description: 'User-centered research methodologies and insight synthesis.',
          achievements: ['User Interviews', 'Usability Testing', 'Competitive Analysis', 'Journey Mapping'],
        },
        {
          name: 'Visual Design',
          score: 90,
          description: 'Crafting polished, cohesive visual experiences with meticulous detail.',
          achievements: ['UI Design', 'Typography Systems', 'Color Theory', 'Responsive Layouts'],
        },
        {
          name: 'Interaction Design',
          score: 91,
          description: 'Designing intuitive interactions, keyboard flows, and micro-moments.',
          achievements: ['Micro-Interactions', 'Keyboard Shortcuts', 'State Management', 'User Flows'],
        },
        {
          name: 'Design Systems',
          score: 94,
          description: 'Building scalable, token-driven design frameworks across products.',
          achievements: ['Design Tokens', 'Component Libraries', 'Auto Layout', 'Documentation'],
        },
        {
          name: 'Prototyping',
          score: 92,
          description: 'High-fidelity interactive prototypes in Figma and code for rapid validation.',
          achievements: ['Code Prototypes', 'Conditional Logic', 'Rapid Iteration', 'User Testing'],
        },
        {
          name: 'Developer Handoff',
          score: 95,
          description: 'Seamless design-to-development collaboration and production specs.',
          achievements: ['Token Specs', 'Dev Mode', 'React Collaboration', 'Production UI'],
        },
        {
          name: 'AI Workflow Design',
          score: 90,
          description: 'Designing transparent, controllable AI-powered product workflows.',
          achievements: ['Human-in-the-Loop', 'Confidence Indicators', 'Prompt UX', 'Feedback Loops'],
        },
      ],
      experience: [
        {
          id: 'exp-1',
          role: 'AI Product Designer · Studio / Enterprise',
          period: '2025 – Present',
          description:
            'Leading end-to-end UX architecture for B2B SaaS and AI-assisted recruitment and operations platforms.',
        },
        {
          id: 'exp-2',
          role: 'Product Design Intern · SaaS Lab',
          period: '2024 – 2025',
          description:
            'Contributed to internal automation dashboards, semantic token architecture, and interactive user research prototypes.',
        },
      ],
      education: [
        {
          id: 'edu-1',
          degree: 'B.Tech — Computer Science (AI & Machine Learning)',
          period: '2021 – 2025',
          description:
            'Focused on machine learning, human-computer interaction, and frontend engineering.',
        },
      ],
      sketchbookTitle: 'Beyond The Screen',
      sketchbookLead: 'Drawing taught me to observe.',
      sketchbookBody:
        'Observational sketches and visual studies exploring form, proportion, and contrast. Click any tile to inspect in full screen.',
      sketches: [
        {
          id: 'sk-1',
          title: 'Portrait Study',
          caption: 'Charcoal & Pencil · Observational Study',
          imageUrl: '/uploads/seed-sketch-1.svg',
          featured: true,
        },
        {
          id: 'sk-2',
          title: 'Architectural Form',
          caption: 'Proportion & Grid Study',
          imageUrl: '/uploads/seed-sketch-2.svg',
          featured: false,
        },
        {
          id: 'sk-3',
          title: 'Light & Contrast',
          caption: 'Value Study',
          imageUrl: '/uploads/seed-sketch-3.svg',
          featured: false,
        },
      ],
    },
    works: [
      {
        id: 'work-1',
        slug: 'civic-complaint-flow',
        title: 'Frictionless Civic Reporting Flow',
        eyebrow: 'UX Case Study · 2026',
        readTime: '12 min read',
        category: 'uiux',
        tags: ['Civic Tech', 'Mobile Design', 'UX Research', 'Product Design'],
        summary:
          'A simpler, safer and more transparent way to report civic issues — removing administrative complexity from the citizen and moving it into the system.',
        coverImage: '/uploads/seed-case-emerald.svg',
        heroImage: '/uploads/seed-case-emerald.svg',
        theme: 'namma-yatri',
        date: '2026-08-10',
        featured: true,
        underNda: false,
        liveUrl: '',
        published: true,
        infoBar: [
          { label: 'Role', value: 'Lead Product Designer', subtext: 'Research, IA, Prototyping' },
          { label: 'Timeline', value: '3 Weeks', subtext: 'End-to-End Concept' },
          { label: 'Platform', value: 'Mobile (iOS & Android)', subtext: 'Citizen & Ops Flows' },
        ],
        sections: [
          {
            id: 'overview',
            navLabel: 'Overview',
            title: 'Project Overview',
            body:
              'Citizens often abandon municipal issue reporting because forms demand ward numbers, department codes, and repeated logins. By inferring location automatically and classifying issues via visual selection, submission time drops under 30 seconds.',
            blocks: [
              {
                type: 'metrics',
                items: [
                  { value: '28s', label: 'Median submission time' },
                  { value: '4 Steps', label: 'Linear reporting flow' },
                  { value: '100%', label: 'Status transparency' },
                ],
              },
            ],
          },
          {
            id: 'challenge',
            navLabel: 'The Challenge',
            title: 'Removing Administrative Friction',
            body:
              'Traditional portals expose internal government bureaucracy directly to citizens. Our research showed users only know what they see and where they are standing.',
            blocks: [
              {
                type: 'callout',
                title: 'Core Design Principle',
                text: 'Shift routing complexity from the citizen into automated geospatial and category triage.',
              },
            ],
          },
          {
            id: 'solution',
            navLabel: 'Solution',
            title: 'Guided 4-Step Architecture',
            body:
              'Auto-detected pin drop, visual issue cards, optional photo attachment, and a live tracking ticket ID immediately upon submission.',
            blocks: [
              {
                type: 'list',
                items: [
                  'GPS-first location confirmation with landmark snapping',
                  'Visual taxonomy replacing 40+ text dropdown options',
                  'Real-time SLA countdown and resolution proof card',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'work-2',
        slug: 'job-pulse-dashboard',
        title: 'Job Pulse · Real-Time Alert Dashboard',
        eyebrow: 'Live App · 2026',
        readTime: '6 min read',
        category: 'development uiux',
        tags: ['Full-Stack Development', 'UI/UX Design', 'Real-time Feeds'],
        summary:
          'A real-time aggregation dashboard scanning feeds with customizable filters, a sharp dark UI, and automated alerts.',
        coverImage: '/uploads/seed-case-cobalt.svg',
        heroImage: '/uploads/seed-case-cobalt.svg',
        theme: 'job-pulse',
        date: '2026-08-05',
        featured: true,
        underNda: false,
        liveUrl: 'https://example.com',
        published: true,
        infoBar: [
          { label: 'Role', value: 'Full-Stack Designer & Dev', subtext: 'UI Architecture & API' },
          { label: 'Timeline', value: '1 Week', subtext: 'Shipped Production App' },
          { label: 'Stack', value: 'React, Node, RSS', subtext: 'Real-time Filtering' },
        ],
        sections: [
          {
            id: 'overview',
            navLabel: 'Overview',
            title: 'High-Signal Opportunity Monitoring',
            body:
              'Built to eliminate manual tab-checking across dozens of job boards by consolidating RSS and webhook feeds into a single keyboard-friendly triage queue.',
            blocks: [
              {
                type: 'list',
                items: [
                  'Sub-second keyword & exclusion filtering',
                  'Bookmarking and status tracking across columns',
                  'Instant webhook alerts for high-match postings',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'work-3',
        slug: 'ai-bench-sales-platform',
        title: 'AI-Powered Bench Sales Platform',
        eyebrow: 'Shipped · 2026',
        readTime: '8 min read',
        category: 'uiux',
        tags: ['B2B SaaS', 'AI Product Design', 'Enterprise'],
        summary:
          'Designed an AI-powered Bench Sales platform that simplifies consultant tracking, submission management, and recruiter decision-making.',
        coverImage: '/uploads/seed-case-purple.svg',
        heroImage: '/uploads/seed-case-purple.svg',
        theme: 'bench-sales',
        date: '2026-06-18',
        featured: true,
        underNda: true,
        liveUrl: '',
        published: true,
        infoBar: [
          { label: 'Role', value: 'AI Product Designer', subtext: 'User Research, System UI' },
          { label: 'Timeline', value: '3 Months', subtext: 'Team of 12' },
          { label: 'Tools', value: 'Figma / Design Tokens', subtext: 'Enterprise SaaS' },
        ],
        sections: [
          {
            id: 'overview',
            navLabel: 'Overview',
            title: 'Streamlining Enterprise Staffing Operations',
            body:
              'Recruiters previously juggled spreadsheets, inbox threads, and disconnected ATS tabs. The redesigned workspace unifies JD matching, submission pipelines, and AI-assisted outreach.',
            blocks: [
              {
                type: 'callout',
                title: 'Confidentiality Note',
                text: 'Detailed client screens are masked under NDA. Reach out via email for a live walkthrough.',
              },
            ],
          },
        ],
      },
      {
        id: 'work-4',
        slug: 'leo-design-system',
        title: 'Leo Design System · Semantic Tokens',
        eyebrow: 'Design System · 2026',
        readTime: '6 min read',
        category: 'uiux',
        tags: ['Design Systems', 'Tokens', 'UI Architecture'],
        summary:
          'A structured primitive-to-semantic color and spacing token system built for scalable multi-product interfaces.',
        coverImage: '/uploads/seed-case-violet.svg',
        heroImage: '/uploads/seed-case-violet.svg',
        theme: 'design-system',
        date: '2026-05-12',
        featured: false,
        underNda: false,
        liveUrl: '',
        published: true,
        infoBar: [
          { label: 'Role', value: 'Design Systems Lead', subtext: 'Token Taxonomy & Docs' },
          { label: 'Scope', value: 'Color, Spacing, Type', subtext: 'Multi-Theme Ready' },
          { label: 'Output', value: 'Figma Variables + CSS', subtext: '1:1 Code Parity' },
        ],
        sections: [
          {
            id: 'overview',
            navLabel: 'Architecture',
            title: 'Three-Tier Token Architecture',
            body:
              'Separating Primitive palettes from Semantic intent tokens and Component-level overrides ensures instant theme switching without breaking contrast ratios.',
            blocks: [
              {
                type: 'table',
                headers: ['Tier', 'Example Token', 'Purpose'],
                rows: [
                  ['Primitive', '--purple-900', 'Raw palette value'],
                  ['Semantic', '--bg-primary', 'Surface role across themes'],
                  ['Component', '--btn-primary-bg', 'Scoped interactive state'],
                ],
              },
            ],
          },
        ],
      },
    ],
    graphics: [
      {
        id: 'gfx-1',
        title: 'Editorial Poster Series',
        category: 'Photoshop · 2026',
        imageUrl: '/uploads/seed-graphic-tall.svg',
        span: 'tall',
      },
      {
        id: 'gfx-2',
        title: 'Monochrome Grid Study',
        category: 'Visual Design · 2026',
        imageUrl: '/uploads/seed-graphic-1.svg',
        span: 'normal',
      },
      {
        id: 'gfx-3',
        title: 'Packaging 3D Exploration',
        category: 'Digital Art · 2026',
        imageUrl: '/uploads/seed-graphic-wide.svg',
        span: 'wide',
      },
      {
        id: 'gfx-4',
        title: 'Typography Specimen',
        category: 'Brand Direction · 2025',
        imageUrl: '/uploads/seed-graphic-2.svg',
        span: 'normal',
      },
    ],
    research: [
      {
        id: 'res-1',
        slug: 'stripe-homepage-reverse-engineering',
        title: 'Stripe Homepage · UX Reverse Engineering',
        eyebrow: 'UX Reverse Engineering · 2026',
        readTime: '18 min read',
        category: 'Financial Technology',
        summary:
          'How Stripe communicates a complex infrastructure product to multiple technical and executive audiences while guiding them toward conversion.',
        heroImage: '/uploads/seed-case-blurple.svg',
        theme: 'stripe',
        date: '2026-06-22',
        published: true,
        infoBar: [
          { label: 'Role', value: 'UX Researcher', subtext: 'Reverse Engineering' },
          { label: 'Industry', value: 'FinTech', subtext: 'Developer & Enterprise' },
          { label: 'Focus', value: 'Information Hierarchy', subtext: 'Conversion Flows' },
        ],
        sections: [
          {
            id: 'overview',
            navLabel: 'Overview',
            title: 'Dual-Audience Storytelling',
            body:
              'Stripe pairs interactive code/API previews for engineers with clear revenue and global compliance proof points for CFOs and founders.',
            blocks: [
              {
                type: 'list',
                items: [
                  'Above-the-fold clarity paired with live product UI previews',
                  'Progressive audience segmentation by company stage',
                  'Consistent rhythm of claim → interactive artifact → social proof',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'res-2',
        slug: 'designing-for-non-deterministic-outputs',
        title: 'Designing for Non-Deterministic Outputs',
        eyebrow: 'AI Design · 2025',
        readTime: '6 min read',
        category: 'Interaction Design',
        summary:
          'Designing predictable user controls, confidence signals, and error tolerances around stochastic AI responses.',
        heroImage: '/uploads/seed-case-navy.svg',
        theme: 'research',
        date: '2025-11-10',
        published: true,
        infoBar: [
          { label: 'Topic', value: 'Agentic & LLM UX', subtext: 'Control Patterns' },
          { label: 'Read Time', value: '6 min', subtext: 'Essay' },
        ],
        sections: [
          {
            id: 'overview',
            navLabel: 'Core Thesis',
            title: 'Predictable Guardrails for Probabilistic Systems',
            body:
              'When outputs vary run-to-run, trust comes from inspectable sources, editable intermediate steps, and fast undo/regenerate affordances.',
            blocks: [],
          },
        ],
      },
    ],
    researchStats: [
      { value: '12', label: 'Research activities conducted' },
      { value: '15+', label: 'Competitor products analyzed' },
    ],
  };
}
