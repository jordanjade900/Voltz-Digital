import React, {useEffect, useState} from 'react';
import {ArrowRight, ExternalLink, Mail, Menu, X} from 'lucide-react';
import LeadForm from './components/LeadForm';
import {getSeoRoute} from './seoRoutes';

type StaticPageProps = {
  path: string;
};

const routeLinks = [
  {href: '/', label: 'Home'},
  {href: '/web-design-jamaica/', label: 'Web design'},
  {href: '/seo-aio-websites/', label: 'SEO + AIO'},
  {href: '/#portfolio', label: 'Work'},
  {href: '/#pricing', label: 'Pricing'},
  {href: '/about/', label: 'About'},
];

const exploreLinks = [
  {href: '/web-design-jamaica/', label: 'Web design', description: 'First websites and focused rebuilds'},
  {href: '/ecommerce-web-design-jamaica/', label: 'E-commerce', description: 'Stores built around real buying decisions'},
  {href: '/website-maintenance-jamaica/', label: 'Maintenance', description: 'Updates, backups, and practical support'},
  {href: '/portfolio/kingston-beta/', label: 'Client work', description: 'See the Kingston BETA case study'},
];

export default function StaticPage({path}: StaticPageProps) {
  const route = getSeoRoute(path);
  const [isNavigationOpen, setIsNavigationOpen] = useState(false);
  const heroMedia = route.kind === 'about' || route.kind === 'contact'
    ? {
        src: '/assets/voltz-about-studio-v1.webp',
        alt: 'Designer arranging website layouts at a dark studio desk',
      }
    : route.kind === 'case-study' && route.image
      ? {
          src: route.image,
          alt: 'Kingston BETA website project preview',
        }
      : {
          src: '/assets/voltz-service-studio-v1.webp',
          alt: 'Laptop and phone showing interface layouts on a dark studio desk',
        };

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsNavigationOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  return (
    <div className={`static-page-shell static-page-${route.kind}`}>
      <a className="skip-link" href="#page-content">Skip to main content</a>
      <header className="static-header">
        <a className="static-brand-logo" href="/" aria-label="Voltz Digital home">
          <img src="/assets/voltz-logo.png" alt="Voltz Digital" width="668" height="374" />
        </a>
        <button
          type="button"
          className="static-nav-toggle"
          aria-label={isNavigationOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isNavigationOpen}
          aria-controls="static-navigation"
          onClick={() => setIsNavigationOpen((open) => !open)}
        >
          {isNavigationOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav id="static-navigation" className={isNavigationOpen ? 'is-open' : ''} aria-label="Primary navigation">
          {routeLinks.map((link) => <a key={link.href} href={link.href} aria-current={link.href === route.path ? 'page' : undefined}>{link.label}</a>)}
          <a className="static-header-cta" href="/contact/">Start a project</a>
        </nav>
      </header>

      <main id="page-content">
        <section className="static-hero">
          <div className="static-hero-copy">
            <p className="static-eyebrow">{route.eyebrow}</p>
            <h1>{route.heading}</h1>
            <p className="static-lede">{route.lede}</p>
            <div className="static-actions">
              {route.kind === 'not-found' ? (
                <a className="static-primary" href="/">Return home <ArrowRight size={19} /></a>
              ) : route.kind === 'contact' ? (
                <a className="static-text-link" href="mailto:info@voltzdigitalja.com"><Mail size={18} /> info@voltzdigitalja.com</a>
              ) : (
                <>
                  <a className="static-primary" href="/contact/">Start a project <ArrowRight size={19} /></a>
                  {route.externalUrl && <a className="static-text-link" href={route.externalUrl} target="_blank" rel="noopener noreferrer">Visit the live website <ExternalLink size={17} /></a>}
                </>
              )}
            </div>
          </div>
          <figure className="static-hero-media">
            <img src={heroMedia.src} alt={heroMedia.alt} width="1200" height="1500" fetchPriority="high" decoding="async" />
          </figure>
        </section>

        {route.image && (
          <section className="static-case-media" aria-label={`${route.heading} project preview`}>
            <video controls playsInline preload="metadata" poster={route.image}>
              <source src="/portfolio/kingston-beta-showcase.mp4" type="video/mp4" />
            </video>
          </section>
        )}

        {route.sections.length > 0 && (
          <section className="static-story" aria-label={`${route.eyebrow} overview`}>
            <div className={`static-story-grid static-story-grid-${route.sections.length}`}>
              {route.sections.map((section) => (
                <article className={`static-story-card${section.bullets ? ' has-bullets' : ''}`} key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
                </article>
              ))}
            </div>
          </section>
        )}

        {route.kind === 'contact' && (
          <section className="static-form-section">
            <div>
              <h2>Start with the essentials.</h2>
              <p>Share the goal, your current setup, and the package you are considering.</p>
            </div>
            <LeadForm />
          </section>
        )}

        {route.faqs && route.faqs.length > 0 && (
          <section className="static-faq-section">
            <div>
              <h2>Quick answers.</h2>
            </div>
            <div className="static-faq-list">
              {route.faqs.map((faq) => (
                <article key={faq.question}>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {route.kind !== 'contact' && route.kind !== 'not-found' && (
          <section className="static-cta">
            <h2>Ready to build it?</h2>
            <a className="static-primary static-primary-light" href="/contact/">Start a project <ArrowRight size={19} /></a>
          </section>
        )}

        <section className="static-explore" aria-label="Explore Voltz Digital">
          <header>
            <h2>Explore more</h2>
            <p>Services, support, and proof of work.</p>
          </header>
          <div className="static-route-grid">
            {exploreLinks.map((link) => (
              <a key={link.href} href={link.href}>
                <strong>{link.label}</strong>
                <span>{link.description}</span>
                <ArrowRight size={19} />
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="static-footer">
        <a className="static-brand-logo" href="/" aria-label="Voltz Digital home"><img src="/assets/voltz-logo.png" alt="Voltz Digital" width="668" height="374" loading="lazy" /></a>
        <p>Web design from Kingston, Jamaica.</p>
        <div>
          <a href="mailto:info@voltzdigitalja.com">info@voltzdigitalja.com</a>
          <a href="/privacy.html">Privacy</a>
          <span>© 2026 Voltz Digital</span>
        </div>
      </footer>
    </div>
  );
}
