import React from 'react';
import {ArrowRight, ExternalLink, Mail} from 'lucide-react';
import LeadForm from './components/LeadForm';
import {getSeoRoute} from './seoRoutes';

type StaticPageProps = {
  path: string;
};

const routeLinks = [
  {href: '/web-design-jamaica/', label: 'Web design'},
  {href: '/seo-aio-websites/', label: 'SEO + AIO'},
  {href: '/portfolio/kingston-beta/', label: 'Kingston BETA'},
  {href: '/about/', label: 'About'},
];

export default function StaticPage({path}: StaticPageProps) {
  const route = getSeoRoute(path);
  return (
    <div className={`static-page-shell static-page-${route.kind}`}>
      <a className="skip-link" href="#page-content">Skip to main content</a>
      <header className="static-header">
        <a className="static-brand-logo" href="/" aria-label="Voltz Digital home">
          <img src="/assets/voltz-logo.png" alt="Voltz Digital" width="668" height="374" />
        </a>
        <nav aria-label="Primary navigation">
          {routeLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
          <a className="static-header-cta" href="/contact/">Request an audit</a>
        </nav>
      </header>

      <main id="page-content">
        <section className="static-hero">
          <div className="static-hero-index" aria-hidden="true">VD / {String(Math.max(1, routeLinks.findIndex((item) => item.href === route.path) + 1)).padStart(2, '0')}</div>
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
                  <a className="static-primary" href="/contact/">Discuss your website <ArrowRight size={19} /></a>
                  {route.externalUrl && <a className="static-text-link" href={route.externalUrl} target="_blank" rel="noopener noreferrer">Visit the live website <ExternalLink size={17} /></a>}
                </>
              )}
            </div>
          </div>
        </section>

        {route.image && (
          <section className="static-case-media" aria-label={`${route.heading} project preview`}>
            <video controls playsInline preload="metadata" poster={route.image}>
              <source src="/portfolio/kingston-beta-showcase.mp4" type="video/mp4" />
            </video>
          </section>
        )}

        {route.sections.map((section, index) => (
          <section className="static-content-section" key={section.title}>
            <div className="static-section-number">{String(index + 1).padStart(2, '0')}</div>
            <div className="static-section-copy">
              <p className="static-eyebrow">{section.eyebrow}</p>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </div>
          </section>
        ))}

        {route.kind === 'contact' && (
          <section className="static-form-section">
            <div>
              <p className="static-eyebrow">A practical first step</p>
              <h2>Request the website audit.</h2>
              <p>We review the current message, mobile experience, search structure, and enquiry path. Expect a reply within one business day.</p>
            </div>
            <LeadForm />
          </section>
        )}

        {route.faqs && route.faqs.length > 0 && (
          <section className="static-faq-section">
            <div>
              <p className="static-eyebrow">Common questions</p>
              <h2>Before we begin.</h2>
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
            <p className="static-eyebrow">Your next website can work harder</p>
            <h2>Bring us the business problem. We will shape the digital response.</h2>
            <a className="static-primary static-primary-light" href="/contact/">Request a website audit <ArrowRight size={19} /></a>
          </section>
        )}

        <section className="static-route-grid" aria-label="Explore Voltz Digital">
          <a href="/web-design-jamaica/"><span>01</span> Web design Jamaica <ArrowRight size={18} /></a>
          <a href="/ecommerce-web-design-jamaica/"><span>02</span> E-commerce <ArrowRight size={18} /></a>
          <a href="/website-maintenance-jamaica/"><span>03</span> Maintenance <ArrowRight size={18} /></a>
          <a href="/portfolio/kingston-beta/"><span>04</span> Real client work <ArrowRight size={18} /></a>
        </section>
      </main>

      <footer className="static-footer">
        <a className="static-brand-logo" href="/" aria-label="Voltz Digital home"><img src="/assets/voltz-logo.png" alt="Voltz Digital" width="668" height="374" loading="lazy" /></a>
        <p>Independent web design and development studio in Kingston, Jamaica.</p>
        <div>
          <a href="mailto:info@voltzdigitalja.com">info@voltzdigitalja.com</a>
          <a href="/privacy.html">Privacy</a>
          <span>© 2026 Voltz Digital</span>
        </div>
      </footer>
    </div>
  );
}
