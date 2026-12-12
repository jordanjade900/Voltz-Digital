import React from 'react';
import {renderToString} from 'react-dom/server';
import App from './App';
import {DEFAULT_SOCIAL_IMAGE, SITE_URL, getSeoRoute, indexableRoutes} from './seoRoutes';

const escapeHtml = (value: string) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': ['ProfessionalService', 'Organization'],
  '@id': `${SITE_URL}/#organization`,
  name: 'Voltz Digital',
  url: `${SITE_URL}/`,
  email: 'voltzkxng2318@gmail.com',
  logo: `${SITE_URL}/assets/voltz-logo.png`,
  description: 'Independent web design and development studio in Kingston, Jamaica.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Kingston',
    addressCountry: 'JM',
  },
  areaServed: [
    {'@type': 'Country', name: 'Jamaica'},
    {'@type': 'Place', name: 'Caribbean'},
  ],
  knowsAbout: ['Web design', 'Web development', 'E-commerce websites', 'Technical SEO', 'Website maintenance'],
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: 'Voltz Digital',
  inLanguage: 'en-JM',
  publisher: {'@id': `${SITE_URL}/#organization`},
};

const pageSchema = (path: string) => {
  const route = getSeoRoute(path);
  const canonical = route.kind === 'not-found' ? `${SITE_URL}/404.html` : `${SITE_URL}${route.path}`;
  const base = {
    '@context': 'https://schema.org',
    '@type': route.kind === 'about' ? 'AboutPage' : route.kind === 'contact' ? 'ContactPage' : 'WebPage',
    '@id': `${canonical}#page`,
    url: canonical,
    name: route.title,
    description: route.description,
    isPartOf: {'@id': `${SITE_URL}/#website`},
    about: {'@id': `${SITE_URL}/#organization`},
  };

  if (route.kind === 'service') {
    return {
      ...base,
      mainEntity: {
        '@type': 'Service',
        name: route.heading,
        description: route.lede,
        provider: {'@id': `${SITE_URL}/#organization`},
        areaServed: {'@type': 'Country', name: 'Jamaica'},
      },
    };
  }

  if (route.kind === 'case-study') {
    return {
      ...base,
      mainEntity: {
        '@type': 'CreativeWork',
        name: 'Kingston BETA website',
        url: route.externalUrl,
        creator: {'@id': `${SITE_URL}/#organization`},
        image: `${SITE_URL}${route.image}`,
      },
    };
  }

  return base;
};

const breadcrumbSchema = (path: string) => {
  const route = getSeoRoute(path);
  if (route.path === '/') return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/`},
      {'@type': 'ListItem', position: 2, name: route.eyebrow, item: `${SITE_URL}${route.path}`},
    ],
  };
};

export const render = (path: string) => {
  const route = getSeoRoute(path);
  const canonical = route.kind === 'not-found' ? `${SITE_URL}/404.html` : `${SITE_URL}${route.path}`;
  const socialImage = route.image ? `${SITE_URL}${route.image}` : DEFAULT_SOCIAL_IMAGE;
  const schemas = [organizationSchema, websiteSchema, pageSchema(path), breadcrumbSchema(path)].filter(Boolean);
  const head = [
    `<title>${escapeHtml(route.title)}</title>`,
    `<meta name="description" content="${escapeHtml(route.description)}">`,
    `<link rel="canonical" href="${canonical}">`,
    route.kind === 'not-found' ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large">',
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:title" content="${escapeHtml(route.title)}">`,
    `<meta property="og:description" content="${escapeHtml(route.description)}">`,
    `<meta property="og:image" content="${socialImage}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(route.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}">`,
    `<meta name="twitter:image" content="${socialImage}">`,
    path === '/' ? '<link rel="preload" as="image" href="/portfolio/kingston-beta-poster.webp" fetchpriority="high">' : '',
    `<script type="application/ld+json">${JSON.stringify(schemas)}</script>`,
  ].filter(Boolean).join('\n    ');

  const html = renderToString(<App path={route.path} />);

  return {html, head, route};
};

export {indexableRoutes};
