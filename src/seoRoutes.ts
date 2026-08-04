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
    description: 'Voltz Digital designs and develops fast, conversion-focused websites for Jamaican and Caribbean service businesses. Request a practical website audit.',
    eyebrow: 'Independent web studio in Kingston, Jamaica',
    heading: 'Websites built to turn attention into qualified enquiries.',
    lede: 'Strategy, interface design, responsive development, and search foundations for businesses that need their website to do real work.',
    kind: 'home',
    sections: [],
  },
  {
    path: '/web-design-jamaica/',
    title: 'Web Design Jamaica for Growing Businesses | Voltz Digital',
    description: 'Custom web design in Jamaica for service businesses that need clearer messaging, stronger mobile experiences, and more qualified enquiries.',
    eyebrow: 'Web design Jamaica',
    heading: 'A clearer website for the customers you want next.',
    lede: 'Voltz Digital plans, designs, and develops responsive websites for Jamaican businesses that have outgrown a social-only presence, a template, or an underperforming website.',
    kind: 'service',
    sections: [
      {
        eyebrow: 'Built around the decision',
        title: 'The website starts with what your customer needs to understand.',
        paragraphs: [
          'Before layouts and animation, we clarify the offer, the audience, the proof, and the action a visitor should take. That gives every page a purpose.',
          'The result is a custom interface that feels specific to the business rather than a template with a new logo applied.',
        ],
        bullets: ['Offer and audience clarity', 'Page and conversion planning', 'Responsive interface design', 'Lead capture and analytics-ready events'],
      },
      {
        eyebrow: 'For real devices',
        title: 'Mobile is designed deliberately, not repaired at the end.',
        paragraphs: [
          'Navigation, type scale, tap targets, forms, media, and calls to action are recomposed for phones and tablets. The desktop layout is not simply squeezed into a smaller space.',
        ],
      },
      {
        eyebrow: 'Search foundation',
        title: 'Technical structure is included from the beginning.',
        paragraphs: [
          'Semantic headings, descriptive metadata, crawlable page content, structured data, performance budgets, and an XML sitemap give search engines a dependable foundation.',
        ],
      },
    ],
    faqs: [
      {question: 'How long does a business website take?', answer: 'Most focused marketing websites can launch in roughly 7–14 days once the scope, content, and approvals are ready. Larger stores and custom integrations take longer.'},
      {question: 'Can you redesign an existing website?', answer: 'Yes. We audit the existing messaging, search structure, analytics, mobile behavior, and conversion paths before deciding what should be retained or rebuilt.'},
      {question: 'Do you work outside Kingston?', answer: 'Yes. Voltz Digital is based in Kingston and works remotely with businesses across Jamaica, the Caribbean, and other markets.'},
    ],
  },
  {
    path: '/ecommerce-web-design-jamaica/',
    title: 'E-commerce Web Design Jamaica | Voltz Digital',
    description: 'Responsive e-commerce website design for Jamaican brands that need clearer product discovery, trustworthy checkout paths, and room to grow.',
    eyebrow: 'E-commerce web design Jamaica',
    heading: 'Make the route from product interest to purchase feel obvious.',
    lede: 'We design commerce experiences around product discovery, confident decisions, and a checkout path that works cleanly across phones, tablets, and desktops.',
    kind: 'service',
    sections: [
      {
        eyebrow: 'Merchandising first',
        title: 'Products need hierarchy, context, and a reason to choose.',
        paragraphs: ['Collections, product pages, photography, descriptions, delivery details, and trust signals are organized around the questions customers ask before buying.'],
        bullets: ['Collection and catalogue structure', 'Product-page design', 'Mobile shopping flows', 'Analytics and conversion events'],
      },
      {
        eyebrow: 'Regional realities',
        title: 'Payments and fulfilment are discussed before the interface is finalized.',
        paragraphs: ['We confirm the intended currencies, payment provider, delivery rules, inventory workflow, and operational responsibilities early so the final experience matches how the business actually sells.'],
      },
      {
        eyebrow: 'After launch',
        title: 'A store is an operating system, not a finished poster.',
        paragraphs: ['Maintenance, merchandising updates, performance monitoring, and analytics reviews help the store stay useful after launch.'],
      },
    ],
  },
  {
    path: '/website-maintenance-jamaica/',
    title: 'Website Maintenance Jamaica | Voltz Digital',
    description: 'Website maintenance for Jamaican businesses, including updates, backups, uptime checks, performance reviews, and practical support.',
    eyebrow: 'Website maintenance Jamaica',
    heading: 'Keep the website dependable after launch.',
    lede: 'Maintenance plans cover the routine technical work that keeps a business website secure, current, measurable, and available to customers.',
    kind: 'service',
    sections: [
      {
        eyebrow: 'Core care',
        title: 'Updates and monitoring without the guesswork.',
        paragraphs: ['The exact maintenance scope depends on the website stack, hosting arrangement, and business needs. Responsibilities are confirmed before work begins.'],
        bullets: ['Backups and update checks', 'Uptime and form monitoring', 'Security and dependency maintenance', 'Performance and analytics review'],
      },
      {
        eyebrow: 'Clear ownership',
        title: 'You retain control of your website and accounts.',
        paragraphs: ['Domains, hosting, analytics, and other important services should be held in accounts the client controls. Voltz Digital can support setup and maintenance without making the business dependent on hidden access.'],
      },
    ],
  },
  {
    path: '/seo-aio-websites/',
    title: 'SEO and AI-Ready Websites Jamaica | Voltz Digital',
    description: 'SEO and AI-ready website foundations for Jamaican businesses: crawlable content, structured data, fast pages, useful service content, and measurement.',
    eyebrow: 'SEO + AI-readable foundations',
    heading: 'Make the business understandable to people, search engines, and AI systems.',
    lede: 'Visibility begins with useful content, dependable technical delivery, real business proof, and measurement—not a list of keywords hidden in a template.',
    kind: 'service',
    sections: [
      {
        eyebrow: 'Crawlability',
        title: 'Important content should exist before JavaScript has to explain it.',
        paragraphs: ['We use static or pre-rendered marketing content, descriptive page titles, canonical URLs, sitemaps, and correct status codes so crawlers can reliably access each page.'],
        bullets: ['Search-focused service pages', 'Server-visible headings and copy', 'Canonical and sitemap controls', 'Structured organization and service data'],
      },
      {
        eyebrow: 'Answer quality',
        title: 'AIO is strongest when the site contains specific, verifiable answers.',
        paragraphs: ['Service definitions, pricing context, timelines, case studies, locations served, and visible FAQs make the offer easier for customers and automated systems to interpret.'],
      },
      {
        eyebrow: 'Measurement',
        title: 'Impressions, visits, and leads are different problems.',
        paragraphs: ['Search Console and analytics are configured around real actions so decisions can be based on queries, landing pages, CTA engagement, and submitted enquiries rather than assumptions.'],
      },
    ],
  },
  {
    path: '/about/',
    title: 'About Voltz Digital | Kingston Web Design Studio',
    description: 'Voltz Digital is an independent web design and development studio in Kingston, Jamaica, building responsive websites around clear business goals.',
    eyebrow: 'About Voltz Digital',
    heading: 'Independent, hands-on, and built around the business problem.',
    lede: 'Voltz Digital is a Kingston-based web studio working with Jamaican, Caribbean, and international businesses that need a more useful digital presence.',
    kind: 'about',
    sections: [
      {
        eyebrow: 'How we work',
        title: 'Fewer handoffs. Clearer decisions.',
        paragraphs: ['Strategy, design, development, search structure, and launch planning stay connected. That reduces the gaps that appear when each part of a website is treated as a separate task.'],
      },
      {
        eyebrow: 'What matters',
        title: 'Clarity before decoration, responsiveness before launch, measurement after it.',
        paragraphs: ['A website should explain the offer quickly, work across real devices, make contact straightforward, and provide enough data to improve over time.'],
      },
      {
        eyebrow: 'Real client work',
        title: 'Kingston BETA is the first published case study.',
        paragraphs: ['The live platform gives Jamaica’s long-running technology community a responsive home for its history, mission, people, events, and ecosystem impact.'],
      },
    ],
  },
  {
    path: '/contact/',
    title: 'Request a Website Audit | Voltz Digital Jamaica',
    description: 'Request a practical website audit or discuss a new web design, e-commerce, SEO, or maintenance project with Voltz Digital in Jamaica.',
    eyebrow: 'Start with the real constraint',
    heading: 'Tell us where the website is getting stuck.',
    lede: 'Share the current site, social presence, or project goal. We will reply with a practical recommendation and the most sensible next step.',
    kind: 'contact',
    sections: [],
  },
  {
    path: '/portfolio/kingston-beta/',
    title: 'Kingston BETA Website Case Study | Voltz Digital',
    description: 'See how Voltz Digital designed and developed a responsive digital home for Kingston BETA, Jamaica’s pioneering technology event series and community.',
    eyebrow: 'Client case study / Kingston BETA',
    heading: 'A digital home for the people building what the Caribbean becomes next.',
    lede: 'Kingston BETA needed a website capable of carrying nearly two decades of history while giving its present-day community, events, people, and partners a clear place to connect.',
    kind: 'case-study',
    image: '/portfolio/kingston-beta-poster.webp',
    externalUrl: 'https://kingstonbeta.com/',
    sections: [
      {
        eyebrow: 'The assignment',
        title: 'Make a long-running community feel active, credible, and current.',
        paragraphs: ['The platform needed to introduce Kingston BETA quickly, preserve the story that began in 2007, and organize a large amount of community proof without flattening its cultural energy.'],
      },
      {
        eyebrow: 'The response',
        title: 'Editorial structure, community imagery, and deliberate mobile behavior.',
        paragraphs: ['Voltz Digital shaped a responsive experience around the organization’s mission, history, people, events, partners, and calls to join the community. The visual system pairs Kingston BETA’s lime identity with an editorial grid and high-contrast content blocks.'],
        bullets: ['Website strategy and information hierarchy', 'Custom interface design', 'Responsive front-end development', 'Search-ready semantic structure'],
      },
      {
        eyebrow: 'Proof in the content',
        title: 'The story is supported by the people and milestones behind it.',
        paragraphs: ['The live site surfaces Kingston BETA’s published community figures—including 5,000+ members, 2,000+ pitches, 300+ events, and 10+ industries—alongside named testimonials and its founding history. These are Kingston BETA community figures, not website-performance claims.'],
      },
    ],
  },
  {
    path: '/404.html',
    title: 'Page Not Found | Voltz Digital',
    description: 'The page you requested could not be found. Return to Voltz Digital or explore our web design services and client work.',
    eyebrow: '404 / Page not found',
    heading: 'This route does not exist.',
    lede: 'The page may have moved, or the address may be incomplete. Use one of the links below to continue.',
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
