export type ContentSection = {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type SeoRoute = {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lede: string;
  kind: 'home' | 'service' | 'about' | 'contact' | 'case-study' | 'not-found';
  sections: ContentSection[];
  faqs?: FaqItem[];
  image?: string;
  externalUrl?: string;
};

export const SITE_URL = 'https://voltzdigitalja.com';
export const DEFAULT_SOCIAL_IMAGE = `${SITE_URL}/assets/voltz-social.jpg`;

export const seoRoutes: SeoRoute[] = [
  {
    path: '/',
    title: 'Web Design Jamaica | Voltz Digital',
    description: 'Voltz Digital builds first websites and redesigns existing ones for Jamaican and Caribbean service businesses. Explore packages or start a project.',
    eyebrow: 'Independent web studio in Kingston, Jamaica',
    heading: 'Websites that make the next step clear.',
    lede: 'For businesses launching online or ready for something better.',
    kind: 'home',
    sections: [],
  },
  {
    path: '/web-design-jamaica/',
    title: 'New Websites and Redesigns in Jamaica | Voltz Digital',
    description: 'Custom first websites and website redesigns for Jamaican service businesses that need clearer messaging, stronger mobile experiences, and more qualified enquiries.',
    eyebrow: 'Web design Jamaica',
    heading: 'A website people understand.',
    lede: 'New site or rebuild, planned around a clear offer and an easy route to enquiry.',
    kind: 'service',
    sections: [
      {
        eyebrow: 'Built around the decision',
        title: 'Lead with the right message.',
        paragraphs: [
          'We shape the offer, proof, and next action before design begins.',
        ],
        bullets: ['Offer clarity', 'Page planning', 'Responsive design', 'Lead capture', 'Managed hosting'],
      },
      {
        eyebrow: 'For real devices',
        title: 'Designed for every screen.',
        paragraphs: [
          'Navigation, type, forms, and calls to action are composed for mobile from the start.',
        ],
      },
      {
        eyebrow: 'Search foundation',
        title: 'Ready to be found.',
        paragraphs: [
          'Clean structure, metadata, performance, and crawlable content give search engines a dependable foundation.',
        ],
      },
    ],
    faqs: [
      {question: 'How long does a business website take?', answer: 'Most Bronze and Silver websites launch in 5 to 14 business days once content and approvals are ready. Custom-build timelines follow the final scope.'},
      {question: 'Do you build first websites and redesigns?', answer: 'Yes. We build first websites and rebuild existing ones, keeping only what still works.'},
      {question: 'Do you work outside Kingston?', answer: 'Yes. We work across Jamaica, the Caribbean, and internationally.'},
    ],
  },
  {
    path: '/ecommerce-web-design-jamaica/',
    title: 'E-commerce Web Design Jamaica | Voltz Digital',
    description: 'Responsive e-commerce website design for Jamaican brands that need clearer product discovery, trustworthy checkout paths, and room to grow.',
    eyebrow: 'E-commerce web design Jamaica',
    heading: 'Turn product interest into sales.',
    lede: 'Clear product discovery, confident decisions, and a checkout path that works on every screen.',
    kind: 'service',
    sections: [
      {
        eyebrow: 'Merchandising first',
        title: 'Make products easy to choose.',
        paragraphs: ['We organise collections, product pages, delivery details, and trust signals around real buying questions.'],
        bullets: ['Catalogue structure', 'Product pages', 'Mobile shopping', 'Conversion tracking'],
      },
      {
        eyebrow: 'Regional realities',
        title: 'Plan operations before pixels.',
        paragraphs: ['Currency, payments, delivery, and inventory are confirmed early so the website matches how you sell.'],
      },
      {
        eyebrow: 'After launch',
        title: 'Keep improving after launch.',
        paragraphs: ['Ongoing updates and analytics help the store stay fast, current, and useful.'],
      },
    ],
  },
  {
    path: '/website-maintenance-jamaica/',
    title: 'Website Maintenance Jamaica | Voltz Digital',
    description: 'Website maintenance for Jamaican businesses, including updates, backups, uptime checks, performance reviews, and practical support.',
    eyebrow: 'Website maintenance Jamaica',
    heading: 'Keep your website working.',
    lede: 'Updates, backups, monitoring, and practical support after launch.',
    kind: 'service',
    sections: [
      {
        eyebrow: 'Core care',
        title: 'Routine care, handled.',
        paragraphs: ['We confirm a clear maintenance scope for your website, hosting, and business needs.'],
        bullets: ['Backups and updates', 'Uptime and forms', 'Security maintenance', 'Performance review'],
      },
      {
        eyebrow: 'Clear ownership',
        title: 'Your accounts stay yours.',
        paragraphs: ['You keep control of domains, analytics, and critical accounts while we manage the hosting.'],
      },
    ],
  },
  {
    path: '/seo-aio-websites/',
    title: 'SEO and AI-Ready Websites Jamaica | Voltz Digital',
    description: 'SEO and AI-ready website foundations for Jamaican businesses: crawlable content, structured data, fast pages, useful service content, and measurement.',
    eyebrow: 'SEO + AI-readable foundations',
    heading: 'Be easier to find and trust.',
    lede: 'Useful content and clean technical delivery for people, search engines, and AI systems.',
    kind: 'service',
    sections: [
      {
        eyebrow: 'Crawlability',
        title: 'Make every page crawlable.',
        paragraphs: ['Pre-rendered content, clear titles, canonical URLs, sitemaps, and correct status codes keep pages accessible.'],
        bullets: ['Focused service pages', 'Visible page content', 'Canonical URLs', 'Structured data'],
      },
      {
        eyebrow: 'Answer quality',
        title: 'Answer real questions.',
        paragraphs: ['Specific services, pricing context, timelines, case studies, and FAQs make the offer easier to understand.'],
      },
      {
        eyebrow: 'Measurement',
        title: 'Measure what matters.',
        paragraphs: ['Track queries, landing pages, calls to action, and enquiries instead of relying on assumptions.'],
      },
    ],
  },
  {
    path: '/about/',
    title: 'About Voltz Digital | Kingston Web Design Studio',
    description: 'Voltz Digital is an independent web design and development studio in Kingston, Jamaica, building responsive websites around clear business goals.',
    eyebrow: 'About Voltz Digital',
    heading: 'Small studio. Serious websites.',
    lede: 'Direct strategy, design, and development for businesses starting online or ready for something better.',
    kind: 'about',
    sections: [
      {
        eyebrow: 'How we work',
        title: 'One team from brief to launch.',
        paragraphs: ['Strategy, design, development, search, and launch planning stay connected.'],
      },
      {
        eyebrow: 'What matters',
        title: 'Clarity comes first.',
        paragraphs: ['The website should explain the offer quickly, work everywhere, and make contact easy.'],
      },
      {
        eyebrow: 'Real client work',
        title: 'Real work. Real clients.',
        paragraphs: ['See how we built a responsive digital home for Kingston BETA.'],
      },
    ],
  },
  {
    path: '/contact/',
    title: 'Start a Website Project | Voltz Digital Jamaica',
    description: 'Discuss a new web design, e-commerce, SEO, or maintenance project with Voltz Digital in Jamaica.',
    eyebrow: 'Start a project',
    heading: 'What should your website do?',
    lede: 'Share the goal, your current setup, and what is getting in the way.',
    kind: 'contact',
    sections: [],
  },
  {
    path: '/portfolio/kingston-beta/',
    title: 'Kingston BETA Website Case Study | Voltz Digital',
    description: 'See how Voltz Digital designed and developed a responsive digital home for Kingston BETA, Jamaica’s pioneering technology event series and community.',
    eyebrow: 'Client case study / Kingston BETA',
    heading: 'Kingston BETA, built for its community.',
    lede: 'A responsive home for nearly two decades of Caribbean technology, events, people, and progress.',
    kind: 'case-study',
    image: '/portfolio/kingston-beta-poster.webp',
    externalUrl: 'https://kingstonbeta.com/',
    sections: [
      {
        eyebrow: 'The assignment',
        title: 'Make its history feel current.',
        paragraphs: ['The site introduces Kingston BETA quickly while preserving the story that began in 2007.'],
      },
      {
        eyebrow: 'The response',
        title: 'Build around the community.',
        paragraphs: ['Editorial structure, strong imagery, and deliberate mobile behaviour connect people to the mission and events.'],
        bullets: ['Website strategy', 'Custom interface', 'Responsive build', 'Search foundation'],
      },
      {
        eyebrow: 'Proof in the content',
        title: 'Let the proof speak.',
        paragraphs: ['Published milestones and named testimonials show the scale of the community.'],
        bullets: ['5,000+ members', '2,000+ pitches', '300+ events', '10+ industries'],
      },
    ],
  },
  {
    path: '/404.html',
    title: 'Page Not Found | Voltz Digital',
    description: 'The page you requested could not be found. Return to Voltz Digital or explore our web design services and client work.',
    eyebrow: '404 / Page not found',
    heading: 'That page is not here.',
    lede: 'The address may have changed. Choose a page below to continue.',
    kind: 'not-found',
    sections: [],
  },
];

export const normalizePath = (value: string) => {
  const pathname = value.split('?')[0].split('#')[0] || '/';
  if (pathname === '/404') return '/404.html';
  if (pathname === '/' || pathname.endsWith('.html')) return pathname;
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
};

export const getSeoRoute = (value: string) => {
  const normalized = normalizePath(value);
  return seoRoutes.find((route) => route.path === normalized) || seoRoutes.find((route) => route.path === '/404.html')!;
};

export const indexableRoutes = seoRoutes.filter((route) => route.kind !== 'not-found');
