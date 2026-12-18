export const TEMPLATES = [
  {
    id: 'minimalist-ats',
    name: 'Minimalist ATS',
    tagline: 'Classic Single Column',
    badge: 'Most ATS-Safe',
    category: 'ats',
    supportsPhoto: false,
    description:
      'Clean hierarchy, crisp thin dividers, and zero visual clutter—engineered for strict ATS parsers.',
    bestFor: 'Tech, Finance, Consulting & Enterprise',
    defaultAccent: '#334155',
    defaultFont: 'sans',
  },
  {
    id: 'modern-executive',
    name: 'Modern Executive',
    tagline: 'Two-Column Leadership',
    badge: 'Popular',
    category: 'ats',
    supportsPhoto: false,
    description:
      'Bold header banner with refined typography, subtle accent bar, and a structured two-column body.',
    bestFor: 'Product, Management & Senior Roles',
    defaultAccent: '#ea580c',
    defaultFont: 'jakarta',
  },
  {
    id: 'tech-developer',
    name: 'Tech / Developer',
    tagline: 'Monospace & Projects',
    badge: 'Dev Favorite',
    category: 'ats',
    supportsPhoto: false,
    description:
      'Sleek monospace-accented headings, compact skill pill tags, GitHub/Portfolio badges, and project blocks.',
    bestFor: 'Software Engineers, DevOps & AI/ML',
    defaultAccent: '#0f766e',
    defaultFont: 'sans',
  },
  {
    id: 'creative-designer',
    name: 'Creative Designer',
    tagline: 'Accent Edge & Monogram',
    badge: 'Editorial',
    category: 'creative',
    supportsPhoto: false,
    description:
      'Subtle left-edge colored accent bar with a clean circular initials badge and generous whitespace.',
    bestFor: 'UX/UI Designers, Brand & Creative',
    defaultAccent: '#c2410c',
    defaultFont: 'jakarta',
  },
  {
    id: 'corporate-split',
    name: 'Corporate Split',
    tagline: '32% Tinted Sidebar',
    badge: 'Structured',
    category: 'ats',
    supportsPhoto: false,
    description:
      'Soft-tinted left sidebar for contact details, skills, and certifications paired with crisp main columns.',
    bestFor: 'Operations, Marketing & Analysts',
    defaultAccent: '#1d4ed8',
    defaultFont: 'sans',
  },
  {
    id: 'academic-fresher',
    name: 'Academic / Fresher',
    tagline: 'Dense Single-Page',
    badge: 'Compact',
    category: 'ats',
    supportsPhoto: false,
    description:
      'Clean, high-density layout highlighting education, coursework, certifications, and projects upfront.',
    bestFor: 'Graduates, Researchers & Internships',
    defaultAccent: '#1e293b',
    defaultFont: 'serif',
  },
  {
    id: 'portrait-sidebar-pro',
    name: 'Portrait Sidebar Pro',
    tagline: '30% Dark/Accent Sidebar',
    badge: 'Photo',
    category: 'photo',
    supportsPhoto: true,
    description:
      'Rich accent sidebar with circular portrait ring, contact icons, and skill bars paired with a crisp white main column.',
    bestFor: 'Consultants, Client-Facing & Global Roles',
    defaultAccent: '#ea580c',
    defaultFont: 'jakarta',
  },
  {
    id: 'executive-banner-photo',
    name: 'Executive Banner Photo',
    tagline: 'Tinted Header + Portrait',
    badge: 'Photo',
    category: 'photo',
    supportsPhoto: true,
    description:
      'Full-width soft-tinted header with a rounded-square portrait on the left, bold title, and two-column body.',
    bestFor: 'Directors, VPs & Product Leaders',
    defaultAccent: '#334155',
    defaultFont: 'jakarta',
  },
  {
    id: 'minimalist-photo-card',
    name: 'Minimalist Photo Card',
    tagline: 'Single-Column + Avatar',
    badge: 'Photo',
    category: 'photo',
    supportsPhoto: true,
    description:
      'Clean single-column layout with a crisp top-right circular avatar and thin hairline section dividers.',
    bestFor: 'Modern Tech, Startups & Operations',
    defaultAccent: '#0f766e',
    defaultFont: 'sans',
  },
  {
    id: 'nordic-two-column',
    name: 'Nordic Two-Column Visual',
    tagline: 'Warm Gray & Serif',
    badge: 'Photo · Editorial',
    category: 'photo',
    supportsPhoto: true,
    description:
      'Soft warm-gray header card with an offset square portrait, editorial serif headings, and airy two-column layout.',
    bestFor: 'Designers, Architects & European CVs',
    defaultAccent: '#b45309',
    defaultFont: 'serif',
  },
  {
    id: 'creative-diagonal-accent',
    name: 'Creative Diagonal Accent',
    tagline: 'Corner Accent + Links',
    badge: 'Photo · Creative',
    category: 'photo',
    supportsPhoto: true,
    description:
      'Subtle colored top-corner diagonal accent behind a circular portrait with modern headings and social links bar.',
    bestFor: 'Creative Leads, Marketing & DevRel',
    defaultAccent: '#be123c',
    defaultFont: 'jakarta',
  },
  {
    id: 'timeline-flow',
    name: 'Timeline Flow',
    tagline: 'Connected Career Nodes',
    badge: 'Editorial',
    category: 'creative',
    supportsPhoto: false,
    description:
      'Vertical timeline line with circular nodes connecting Experience and Education dates in chronological flow.',
    bestFor: 'Program Managers, Engineers & Storytellers',
    defaultAccent: '#ea580c',
    defaultFont: 'sans',
  },
  {
    id: 'swiss-grid-editorial',
    name: 'Swiss Grid Editorial',
    tagline: 'Oversized Type & Rules',
    badge: 'Editorial',
    category: 'creative',
    supportsPhoto: false,
    description:
      'Bold oversized typography, crisp Swiss grid rules, and uppercase section labels for high-contrast readability.',
    bestFor: 'Design Directors, Brand & Editorial',
    defaultAccent: '#171717',
    defaultFont: 'jakarta',
  },
  {
    id: 'compact-metrics-matrix',
    name: 'Compact Metrics Matrix',
    tagline: '3-Box Highlights Strip',
    badge: 'ATS · Impact',
    category: 'ats',
    supportsPhoto: false,
    description:
      'Dense, high-impact layout featuring a top 3-box highlights strip plus clean structured experience blocks.',
    bestFor: 'Growth, Sales, PM & Engineering Leads',
    defaultAccent: '#1d4ed8',
    defaultFont: 'sans',
  },
  {
    id: 'apex-executive-gold',
    name: 'Apex Executive Gold',
    tagline: 'Obsidian Header + Metrics',
    badge: 'PRO • ₹30',
    isPremium: true,
    price: 30,
    category: 'creative',
    supportsPhoto: false,
    description:
      'Dark obsidian header with amber accent bar, executive metrics row, and crisp leadership blocks.',
    bestFor: 'VPs, Directors & Senior Leaders',
    defaultAccent: '#f59e0b',
    defaultFont: 'jakarta',
  },
  {
    id: 'obsidian-studio-photo',
    name: 'Obsidian Studio Photo',
    tagline: 'Black Sidebar + Orange Ring',
    badge: 'PRO • ₹30',
    isPremium: true,
    price: 30,
    category: 'photo',
    supportsPhoto: true,
    description:
      'Deep obsidian left sidebar with orange-ringed portrait, skill meters, and crisp white main column.',
    bestFor: 'Product Designers, Leads & Consultants',
    defaultAccent: '#f97316',
    defaultFont: 'jakarta',
  },
  {
    id: 'faang-impact-pro',
    name: 'FAANG Impact Pro',
    tagline: 'Recruiter Tech + Impact',
    badge: 'PRO • ₹30',
    isPremium: true,
    price: 30,
    category: 'ats',
    supportsPhoto: false,
    description:
      'Ultra-clean recruiter tech layout with high-impact role badges, crisp skill pills, and strict ATS clarity.',
    bestFor: 'Big Tech SWE, Staff & ML Engineers',
    defaultAccent: '#f97316',
    defaultFont: 'sans',
  },
  {
    id: 'c-suite-prestige',
    name: 'C-Suite Prestige',
    tagline: 'Luxury Editorial Borders',
    badge: 'PRO • ₹30',
    isPremium: true,
    price: 30,
    category: 'creative',
    supportsPhoto: false,
    description:
      'Framed luxury editorial borders with centered monogram, serif typography, and board-level leadership sections.',
    bestFor: 'CXOs, Founders & Executive Advisors',
    defaultAccent: '#b45309',
    defaultFont: 'serif',
  },
  {
    id: 'startup-founder-pitch',
    name: 'Startup Founder Pitch',
    tagline: 'KPI Cards + Bento Stack',
    badge: 'PRO • ₹30',
    isPremium: true,
    price: 30,
    category: 'creative',
    supportsPhoto: false,
    description:
      'Orange-to-black top strip paired with dark KPI cards and a modern bento grid for skills and launches.',
    bestFor: 'Founders, Product Builders & Growth',
    defaultAccent: '#f97316',
    defaultFont: 'jakarta',
  },
  {
    id: 'creative-portfolio-photo',
    name: 'Creative Portfolio Grid',
    tagline: 'Asymmetric Portrait + Pills',
    badge: 'PRO • ₹30',
    isPremium: true,
    price: 30,
    category: 'photo',
    supportsPhoto: true,
    description:
      'Asymmetric portrait header card, portfolio link pills, and 2-column project showcase grid.',
    bestFor: 'Creative Directors, Brand & UI/UX',
    defaultAccent: '#f97316',
    defaultFont: 'jakarta',
  },
];

export const ACCENT_COLORS = [
  { name: 'Orange', value: '#ea580c' },
  { name: 'Black', value: '#171717' },
  { name: 'Amber', value: '#d97706' },
  { name: 'Slate', value: '#334155' },
  { name: 'Cobalt', value: '#1d4ed8' },
  { name: 'Teal', value: '#0f766e' },
  { name: 'Emerald', value: '#047857' },
  { name: 'Rose', value: '#be123c' },
];

export const FONT_OPTIONS = [
  { id: 'sans', label: 'Inter (Clean Sans)', className: 'font-resume-sans' },
  { id: 'jakarta', label: 'Plus Jakarta Sans', className: 'font-resume-jakarta' },
  { id: 'serif', label: 'Merriweather / Georgia', className: 'font-resume-serif' },
  { id: 'mono', label: 'JetBrains Mono', className: 'font-resume-mono' },
];

export const SPACING_OPTIONS = [
  { id: 'compact', label: 'Compact' },
  { id: 'normal', label: 'Normal' },
  { id: 'relaxed', label: 'Relaxed' },
];

export const ACTION_VERBS = [
  'Spearheaded',
  'Architected',
  'Accelerated',
  'Reduced',
  'Scaled',
  'Automated',
  'Launched',
  'Optimized',
  'Mentored',
  'Delivered',
  'Engineered',
  'Streamlined',
];

export const EMPTY_RESUME = {
  meta: {
    title: 'My Resume',
  },
  personal: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
    photo: {
      dataUrl: '',
      enabled: true,
      shape: 'circle',
      zoom: 1,
      offsetY: 50,
    },
  },
  summary: '',
  experience: [],
  education: [],
  projects: [],
  skills: [],
  certifications: [],
  languages: [],
  customSection: {
    title: 'Awards & Volunteering',
    items: [],
  },
};

export const SAMPLE_RESUME = {
  meta: {
    title: 'Elena Vance — Senior Full-Stack Engineer',
  },
  personal: {
    fullName: 'Elena Vance',
    jobTitle: 'Senior Full-Stack & Product Engineer',
    email: 'elena.vance@example.com',
    phone: '+1 (415) 890-4312',
    location: 'San Francisco, CA',
    website: 'elenavance.dev',
    linkedin: 'linkedin.com/in/elenavance',
    github: 'github.com/elenavance',
    photo: {
      dataUrl: '',
      enabled: true,
      shape: 'circle',
      zoom: 1,
      offsetY: 50,
    },
  },
  summary:
    'Product-minded Senior Full-Stack Engineer with 7+ years of experience building high-throughput SaaS platforms, design systems, and AI-assisted developer workflows. Proven track record of cutting page load times by 62%, scaling Node/TypeScript services to 4M+ monthly active users, and mentoring cross-functional engineering squads.',
  experience: [
    {
      id: 'exp-1',
      role: 'Staff Frontend & Platform Engineer',
      company: 'Linearity Cloud',
      location: 'San Francisco, CA',
      startDate: 'Mar 2023',
      endDate: 'Present',
      current: true,
      bullets: [
        'Architected a unified React 19 + TypeScript workspace editor used by 180K+ weekly teams, reducing client bundle size by 38%.',
        'Spearheaded migration to edge-cached GraphQL queries, cutting p95 API latency from 420ms to 115ms across North America and EU.',
        'Mentored 6 engineers through architecture reviews, establishing automated visual regression and accessibility testing in CI.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Senior Software Engineer',
      company: 'Northstar Payments',
      location: 'New York, NY (Remote)',
      startDate: 'Jun 2020',
      endDate: 'Feb 2023',
      current: false,
      bullets: [
        'Engineered real-time merchant payout dashboards processing $1.4B+ in annual transaction volume with 99.98% uptime.',
        'Automated multi-currency reconciliation pipelines using Node.js and PostgreSQL, saving 24 hours of manual ops work weekly.',
        'Partnered with Product and Design to launch self-serve onboarding, lifting trial-to-paid conversion by 19%.',
      ],
    },
    {
      id: 'exp-3',
      role: 'Software Engineer',
      company: 'Pulse Analytics',
      location: 'Austin, TX',
      startDate: 'Aug 2018',
      endDate: 'May 2020',
      current: false,
      bullets: [
        'Built interactive funnel and cohort visualization components in React and D3.js handling 500K+ rows smoothly.',
        'Reduced CI build times by 45% by parallelizing Jest unit suites and introducing incremental caching.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      school: 'University of Texas at Austin',
      location: 'Austin, TX',
      startDate: '2014',
      endDate: '2018',
      gpa: '3.87 / 4.0',
      highlights: 'Dean’s Honors List, Distributed Systems & Human-Computer Interaction',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'OpenSheet PDF Engine',
      tech: 'TypeScript, WebAssembly, Canvas',
      link: 'github.com/elenavance/opensheet',
      description:
        'Zero-dependency browser PDF layout engine with 12K+ GitHub stars, enabling crisp vector exports without server roundtrips.',
    },
    {
      id: 'proj-2',
      name: 'PulseCLI Telemetry',
      tech: 'Go, OpenTelemetry, SQLite',
      link: 'pulsecli.dev',
      description:
        'Lightweight local-first terminal profiler for tracking REST/GraphQL latency and memory spikes during local development.',
    },
  ],
  skills: [
    'TypeScript',
    'React 19',
    'Next.js',
    'Node.js',
    'Tailwind CSS',
    'PostgreSQL',
    'GraphQL',
    'Docker',
    'AWS',
    'System Design',
    'CI/CD',
    'Accessibility (WCAG)',
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      year: '2024',
    },
    {
      id: 'cert-2',
      name: 'Google UX Design Professional Certificate',
      issuer: 'Coursera / Google',
      year: '2022',
    },
  ],
  languages: ['English (Native)', 'Spanish (Conversational)'],
  customSection: {
    title: 'Speaking & Open Source',
    items: [
      {
        id: 'cust-1',
        title: 'React Conf Lightning Talk — "Zero-Flicker Print Layouts"',
        subtitle: '2024',
        description: 'Presented techniques for exact A4 CSS pagination and vector text preservation.',
      },
    ],
  },
};

export const RESUME_TIPS = [
  {
    title: 'Lead with Impact & Metrics',
    description:
      'Replace passive duties with action verbs and measurable results (e.g., "Reduced API latency by 42%" instead of "Worked on backend APIs").',
  },
  {
    title: 'Keep Formatting ATS-Parseable',
    description:
      'Avoid embedding text inside images or complex SVG charts. Every Resumova template exports real, selectable vector text.',
  },
  {
    title: 'Tailor Keywords to the Role',
    description:
      'Mirror exact skill names and domain terms from the job description in your Summary, Experience bullets, and Skills tags.',
  },
  {
    title: 'Aim for One Crisp A4 Page',
    description:
      'Recruiters spend 6–8 seconds on an initial scan. Use the Compact or Normal spacing toggle to keep high-signal content on a single page.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Is Resumova really 100% free with no watermarks?',
    a: 'Yes. Every template, customization option, JSON backup, and A4 PDF export is completely free with zero watermarks, paywalls, or account requirements.',
  },
  {
    q: 'Where is my resume data stored?',
    a: 'Your data never leaves your device. Everything is automatically saved in your browser’s localStorage as you type, and you can export or import a JSON backup anytime.',
  },
  {
    q: 'Are the exported PDFs ATS-friendly?',
    a: 'Yes. Unlike canvas-based screenshot generators that turn your resume into a flat image, Resumova uses native browser vector print rendering so Applicant Tracking Systems can read every word cleanly.',
  },
  {
    q: 'How do I get the cleanest PDF export?',
    a: 'Click "Download PDF", choose "Save as PDF" as the destination, ensure Paper Size is A4, Margins are set to None/Default, and enable "Background graphics" so accent bars and sidebars render crisply.',
  },
  {
    q: 'Can I switch templates after I enter my information?',
    a: 'Instantly! Your content is stored separately from the template layout, so you can preview and switch between all 6 templates with zero data loss.',
  },
];
