import React, { useEffect, useRef, useState } from 'react';
import { 
  Bolt, 
  Mail, 
  Play, 
  ShieldCheck, 
  Pen, 
  Check, 
  X, 
  Loader,
  ArrowRight,
  ArrowUp,
  CreditCard,
  ExternalLink,
  LockKeyhole,
  Menu
} from 'lucide-react';
import {
  getAnalyticsConsent,
  initializeAnalytics,
  setAnalyticsConsent,
  trackEvent,
  trackStandardEvent,
  type AnalyticsConsent,
} from './lib/analytics';
import StaticPage from './StaticPage';

const GOOGLE_ONBOARDING_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdMGJzZIfm-zK4zj8vAawX2bhTaNkctbX2U-OoirKh95U5DjA/viewform?usp=publish-editor';

type AppProps = {
  path?: string;
};

type PortfolioItem = {
  id: number;
  tag: string;
  sector: string;
  title: string;
  scope: string;
  videoUrl: string;
  img: string;
  desc: string;
  caseStudyUrl?: string;
  liveUrl?: string;
};

export default function App({ path }: AppProps) {
  const requestedPath = path || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const [activeSection, setActiveSection] = useState('home');
  const [scrollY, setScrollY] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [selectedPackageForAgreement, setSelectedPackageForAgreement] = useState<string | null>(null);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [analyticsConsent, setAnalyticsConsentState] = useState<AnalyticsConsent>(null);
  const isAutoScrolling = useRef(false);
  const autoScrollTimeout = useRef<number | null>(null);
  const videoDialogRef = useRef<HTMLDivElement>(null);
  const videoCloseRef = useRef<HTMLButtonElement>(null);
  const agreementDialogRef = useRef<HTMLDivElement>(null);
  const agreementCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const storedConsent = getAnalyticsConsent();
    setAnalyticsConsentState(storedConsent);
    if (storedConsent === 'granted') initializeAnalytics();
  }, []);

  // Scroll-based Reveal Animations for Fade-up Elements
  useEffect(() => {
    const animationObserverOptions = {
      root: null,
      rootMargin: '0px 0px -50px 0px', // triggers animation slightly before elements enter screen for smooth experience
      threshold: 0
    };

    const animationObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          animationObserver.unobserve(entry.target);
        }
      });
    }, animationObserverOptions);

    const animatedElements = document.querySelectorAll('.fade-up');
    animatedElements.forEach(el => animationObserver.observe(el));

    // Force above-the-fold Hero elements to load instantly without waiting for scroll
    const forceAboveFold = () => {
      document.querySelectorAll('.hero-pitch .fade-up').forEach(el => {
        el.classList.add('in-view');
      });
    };
    requestAnimationFrame(forceAboveFold);

    return () => {
      animationObserver.disconnect();
    };
  }, []);

  // Section Tracking & Global Event Listeners
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('onboarding') === 'true' || params.get('order') === 'success') {
      window.location.replace(GOOGLE_ONBOARDING_URL);
      return;
    }

    const sectionObserverOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px', // Strict margin for reliable nav menu highlight matching
      threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (entry.target.tagName === 'SECTION' && entry.target.id && !isAutoScrolling.current) {
            setActiveSection(entry.target.id);
          }
        }
      });
    }, sectionObserverOptions);

    const sections = document.querySelectorAll('section');
    sections.forEach(el => sectionObserver.observe(el));

    const handleScroll = () => {
      const top = window.scrollY;
      setScrollY(top);
      
      if (isAutoScrolling.current) {
        if (autoScrollTimeout.current) window.clearTimeout(autoScrollTimeout.current);
        autoScrollTimeout.current = window.setTimeout(() => {
          isAutoScrolling.current = false;
        }, 150);
      }
      
      // Force home active when near top
      if (top < 100 && !isAutoScrolling.current) {
        setActiveSection('home');
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      sectionObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Reset loading state when video changes
  useEffect(() => {
    if (selectedVideo) {
      setIsVideoLoading(true);
    }
  }, [selectedVideo]);

  useEffect(() => {
    const modalOpen = Boolean(selectedVideo || selectedPackageForAgreement);
    if (!modalOpen) return;

    const dialog = selectedPackageForAgreement ? agreementDialogRef.current : videoDialogRef.current;
    const closeButton = selectedPackageForAgreement ? agreementCloseRef.current : videoCloseRef.current;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const backgroundElements = document.querySelectorAll<HTMLElement>('[data-modal-background]');

    document.body.style.overflow = 'hidden';
    backgroundElements.forEach((element) => { element.inert = true; });
    const focusFrame = window.requestAnimationFrame(() => (closeButton || dialog)?.focus());

    const handleModalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (selectedPackageForAgreement) setSelectedPackageForAgreement(null);
        else setSelectedVideo(null);
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((element) => !element.hasAttribute('hidden'));

      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleModalKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleModalKeyDown);
      document.body.style.overflow = previousOverflow;
      backgroundElements.forEach((element) => { element.inert = false; });
      previouslyFocused?.focus();
    };
  }, [selectedPackageForAgreement, selectedVideo]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    setIsMobileNavOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      isAutoScrolling.current = true;
      setActiveSection(sectionId);
      element.scrollIntoView({ behavior: 'smooth' });
      
      if (autoScrollTimeout.current) window.clearTimeout(autoScrollTimeout.current);
      autoScrollTimeout.current = window.setTimeout(() => {
        isAutoScrolling.current = false;
      }, 2000); // Fallback timeout if scroll events don't fire or stop early
    }
  };

  const chooseAnalyticsConsent = (consent: Exclude<AnalyticsConsent, null>) => {
    setAnalyticsConsent(consent);
    setAnalyticsConsentState(consent);
    if (consent === 'granted') initializeAnalytics();
  };

  const handleCheckout = (packageType: string) => {
    setSelectedPackageForAgreement(packageType);
    setAgreementChecked(packageType === 'Standalone'); // Standalone agreement preview doesn't require check to dismiss or read
  };

  const handleProceedToPayment = (packageType: string, paymentMode: 'upfront' | 'split1' | 'split2' = 'upfront') => {
    const checkoutLinks: { [key: string]: { upfront?: string, split1?: string, split2?: string } } = {
      'Bronze': { upfront: 'https://whop.com/checkout/plan_hYndIG5BiktAY' },
      'Silver': { 
        upfront: 'https://whop.com/checkout/plan_wRUfg71dqDjJL',
        split1: 'https://whop.com/checkout/plan_5bICcD2lWA2wc',
        split2: 'https://whop.com/checkout/plan_VcaUz3IftEDXT'
      },
      'Pulse': { upfront: 'https://whop.com/checkout/plan_JOjIYmrTrTHkE' },
      'Supercharge': { upfront: 'https://whop.com/checkout/plan_pP9bDrydl30dS' }
    };
    
    const planLinks = checkoutLinks[packageType] || {};
    const url = planLinks[paymentMode] || planLinks.upfront || 'https://whop.com/voltz-digital/checkout/prod_w4K0Oa0QTDnKx?direct=true';
    trackStandardEvent('InitiateCheckout', { package: packageType, payment_mode: paymentMode });
    const checkoutWindow = window.open(url, '_blank', 'noopener,noreferrer');
    if (checkoutWindow) checkoutWindow.opener = null;
    setSelectedPackageForAgreement(null);
  };

  const portfolioItems: PortfolioItem[] = [
    {
      id: 7,
      tag: 'Client launch',
      sector: 'Digital art e-commerce',
      title: 'ROOMFIELD',
      scope: 'Strategy · Editorial commerce · Responsive development',
      videoUrl: '/portfolio/roomfield-showcase-v1.mp4',
      img: '/portfolio/roomfield/hero.webp',
      desc: 'An editorial storefront for printable art collections, pairing an atmospheric visual world with clear guidance from file to finished room.',
      liveUrl: 'https://room-field.com/',
    },
    {
      id: 0,
      tag: 'Client launch',
      sector: 'Technology community',
      title: 'Kingston BETA',
      scope: 'Strategy · Interface · Responsive development',
      videoUrl: '/portfolio/kingston-beta-showcase.mp4',
      img: '/portfolio/kingston-beta-poster.webp',
      desc: 'A responsive digital home for Jamaica’s pioneering technology event series and the Caribbean builders around it.',
      caseStudyUrl: '/portfolio/kingston-beta/',
    },
    { id: 1, tag: 'Independent build', sector: 'Landscape & hospitality', title: 'Verdant', scope: 'Brand direction · Lead-generation website', videoUrl: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,vc_auto/v1780353369/Verdant_Final_gln7ec.mov', img: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,w_600/v1780353369/Verdant_Final_gln7ec.jpg', desc: 'A calm, image-led website system designed to turn visual credibility into consultation enquiries.' },
    { id: 2, tag: 'Independent build', sector: 'Architecture', title: 'Meridian', scope: 'Portfolio strategy · Responsive build', videoUrl: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,vc_auto/v1780353088/Meridian_rjtos2.mov', img: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,w_600/v1780353088/Meridian_rjtos2.jpg', desc: 'A restrained project showcase that gives detailed work room to breathe while keeping contact paths clear.' },
    { id: 3, tag: 'Independent build', sector: 'Luxury fashion', title: 'Aurelle', scope: 'Editorial design · Product storytelling', videoUrl: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,vc_auto/v1780213227/Aurelle_ch36y2.mov', img: 'https://res.cloudinary.com/dad155oxi/image/upload/v1779861300/Max_a_It_should_be_season__xiv1wp.png', desc: 'A refined fashion experience balancing strong art direction with an intuitive route into the collection.' },
    { id: 4, tag: 'Independent build', sector: 'Automotive', title: 'Astaor', scope: 'Launch page · Motion system', videoUrl: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,vc_auto/v1780353132/Astaor_Final_nz6eyv.mov', img: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,w_600/v1780353132/Astaor_Final_nz6eyv.jpg', desc: 'A cinematic product launch page built around speed, technical detail, and decisive calls to action.' },
    { id: 5, tag: 'Independent build', sector: 'Beauty e-commerce', title: 'Artelier', scope: 'Shop experience · Product merchandising', videoUrl: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,vc_auto/v1776499132/ARTELIER_FINAL_zoqqfy.mov', img: 'https://res.cloudinary.com/dad155oxi/image/upload/f_auto,q_auto,w_600/v1776846762/WhatsApp_Image_2026-04-22_at_3.30.51_AM_a4uexu.jpg', desc: 'A premium shopping experience designed to make product discovery and purchase feel direct and considered.' },
    { id: 6, tag: 'Independent build', sector: 'Craft & culture', title: 'Bushido', scope: 'Editorial commerce · Brand storytelling', videoUrl: 'https://res.cloudinary.com/dad155oxi/video/upload/f_auto,q_auto,vc_auto/v1776847518/BUSHIDO_FINAL_rjxvm4.mov', img: 'https://res.cloudinary.com/dad155oxi/image/upload/f_auto,q_auto,w_600/v1776846762/WhatsApp_Image_2026-04-22_at_3.31.51_AM_wsjvkk.jpg', desc: 'A story-driven experience that presents traditional craftsmanship with the authority of a specialist brand.' }
  ];

  const analyticsConsentNotice = analyticsConsent === null ? (
    <aside className="analytics-consent" aria-label="Analytics preferences" data-modal-background>
      <div>
        <strong>Your privacy, your choice</strong>
        <p>We use optional analytics to understand which pages help visitors. Nothing loads unless you allow it. <a href="/privacy.html">Privacy details</a></p>
      </div>
      <div className="analytics-consent-actions">
        <button type="button" className="analytics-decline" onClick={() => chooseAnalyticsConsent('denied')}>Decline</button>
        <button type="button" className="analytics-accept" onClick={() => chooseAnalyticsConsent('granted')}>Allow analytics</button>
      </div>
    </aside>
  ) : null;

  if (requestedPath !== '/') {
    return (
      <>
        <StaticPage path={requestedPath} />
        {analyticsConsentNotice}
      </>
    );
  }

  return (
    <div className="app-container">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header" data-modal-background>
        <div className="site-header-inner">
          <a href="#home" className="brand-logo" aria-label="Voltz Digital home" onClick={(e) => handleNavClick(e, 'home')}>
            <img src="/assets/voltz-logo.png" alt="Voltz Digital" width="668" height="374" fetchPriority="high" />
          </a>
          <button
            type="button"
            className="site-nav-toggle"
            aria-label={isMobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileNavOpen}
            aria-controls="site-nav-links"
            onClick={() => setIsMobileNavOpen((open) => !open)}
          >
            {isMobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav id="site-nav-links" className={`site-nav ${isMobileNavOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
            <a href="#portfolio" className={activeSection === 'portfolio' ? 'active-link' : ''} onClick={(e) => handleNavClick(e, 'portfolio')}>Work</a>
            <a href="#about" className={activeSection === 'about' ? 'active-link' : ''} onClick={(e) => handleNavClick(e, 'about')}>Services</a>
            <a href="#pricing" className={activeSection === 'pricing' ? 'active-link' : ''} onClick={(e) => handleNavClick(e, 'pricing')}>Pricing</a>
            <a href="/about/">About</a>
            <a className="site-nav-mobile-contact" href="/contact/" onClick={() => trackStandardEvent('Contact', { source: 'mobile_navigation' })}>Start a project</a>
          </nav>
          <a className="site-header-cta" href="/contact/" onClick={() => trackStandardEvent('Contact', { source: 'header' })}>
            Start a project <ArrowRight size={15} strokeWidth={2.2} />
          </a>
        </div>
      </header>

      <main id="main-content" data-modal-background>
        {/* Home Section */}
        <section id="home" className="hero-pitch hero-poster">
          <div className="hero-poster-inner">
            <div className="hero-poster-shell">
              <div className="hero-poster-copy">
                <p className="hero-poster-eyebrow fade-up">Jamaican web studio — worldwide</p>
                <h1 className="hero-poster-title fade-up">
                  <span className="hero-poster-line">Websites that</span>
                  <span className="hero-poster-line hero-poster-mark">earn their keep</span>
                </h1>
                <p className="hero-poster-context fade-up delay-1">
                  Strategy, design, and development for businesses launching their first serious website or replacing one that no longer works.
                </p>
                <div className="hero-poster-actions fade-up delay-2">
                  <a href="#pricing" className="hero-poster-primary" onClick={(e) => handleNavClick(e, 'pricing')}>
                    View website packages <ArrowRight size={18} strokeWidth={2} />
                  </a>
                  <a href="#portfolio" className="hero-poster-secondary" onClick={(e) => handleNavClick(e, 'portfolio')}>
                    View the work <ArrowRight size={16} strokeWidth={2} />
                  </a>
                </div>
              </div>
            </div>

            <div className="hero-poster-facts fade-up delay-3">
              <div><Bolt size={17} strokeWidth={1.9} /><span><strong>5–14 days</strong> for focused sites</span></div>
              <div><ShieldCheck size={17} strokeWidth={1.9} /><span><strong>Managed hosting</strong> with every build</span></div>
              <div><Pen size={17} strokeWidth={1.9} /><span><strong>Custom-built</strong>, never templated</span></div>
            </div>
          </div>
        </section>

        {/* About Section (Core Capabilities) */}
        <section id="about" className="minimal-section">
          <div className="container capabilities-layout">
            <div className="section-header capabilities-intro fade-up">
              <p className="section-kicker">What we do</p>
              <h2>A focused website service, from first decision to launch.</h2>
              <p>Strategy, design, development, and the practical foundations that help the finished site keep working.</p>
            </div>
            <div className="capabilities-list">
              <article className="capability-row fade-up delay-1">
                <span>01</span>
                <div>
                  <h3>Conversion-led websites</h3>
                  <p>Clear messaging, mobile-first layouts, and calls to action shaped around the way customers actually choose a business.</p>
                </div>
              </article>
              <article className="capability-row fade-up delay-2">
                <span>02</span>
                <div>
                  <h3>Search-ready foundations</h3>
                  <p>Technical metadata, accessible structure, and fast-loading pages that give search engines a clean foundation to understand.</p>
                </div>
              </article>
              <article className="capability-row fade-up delay-3">
                <span>03</span>
                <div>
                  <h3>Website maintenance</h3>
                  <p>Backups, updates, monitoring, and support that keep the website dependable after launch.</p>
                </div>
              </article>
              <article className="capability-row fade-up delay-1">
                <span>04</span>
                <div>
                  <h3>Copywriting</h3>
                  <p>Plain, specific messaging that explains what you offer, who it is for, and what the visitor should do next.</p>
                </div>
              </article>
              <article className="capability-row fade-up delay-2">
                <span>05</span>
                <div>
                  <h3>Analytics setup</h3>
                  <p>Optional Meta Pixel and Google Analytics integrations configured around useful actions such as enquiries and checkout starts.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="minimal-section process-section">
          <div className="container">
            <div className="how-it-works-grid">
              <div className="fade-up how-it-works-header">
                <p className="section-kicker">How it works</p>
                <h2>A clear path to launch.</h2>
                <p>
                  Four defined steps, direct communication, and a clear next action at every stage.
                </p>
              </div>
              
              <div className="how-it-works-steps">
                {[
                  { num: '01', title: 'Share the project', desc: 'Tell us what the website needs to accomplish and what is getting in the way today.' },
                  { num: '02', title: 'Confirm the scope', desc: 'We agree on the package, pages, features, timeline, and responsibilities before work begins.' },
                  { num: '03', title: 'Pay and onboard', desc: 'Review the service agreement, complete secure checkout, and send the content we need.' },
                  { num: '04', title: 'Build and launch', desc: 'Most Bronze and Silver sites launch in 5–14 business days once content and approvals are ready. Custom builds are scoped separately.' }
                ].map((step, i) => (
                  <article
                    key={i} 
                    className={`how-it-works-step fade-up delay-${i % 4 + 1}`}
                  >
                    <div className="how-it-works-step-num">
                      {step.num}
                    </div>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.desc}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Trust Bar */}
        <section className="trust-bar">
          <div className="container">
            <div className="trust-bar-grid">
              <div className="trust-bar-item fade-up">
                <ShieldCheck size={22} strokeWidth={1.6} />
                <div>
                  <strong>You own the final website</strong>
                  <p>Full ownership of the finished site and custom assets once your project is complete.</p>
                </div>
              </div>
              <div className="trust-bar-item fade-up delay-1">
                <CreditCard size={22} strokeWidth={1.6} />
                <div>
                  <strong>Secure checkout via WHOP</strong>
                  <p>Card, Apple Pay, and Google Pay accepted. Payment details are handled by the processor, not stored by us.</p>
                </div>
              </div>
              <div className="trust-bar-item fade-up delay-2">
                <Pen size={22} strokeWidth={1.6} />
                <div>
                  <strong>Direct with the studio</strong>
                  <p>You work with the people building the site — no account managers, no handoffs.</p>
                </div>
              </div>
              <div className="trust-bar-item fade-up delay-3">
                <Bolt size={22} strokeWidth={1.6} />
                <div>
                  <strong>Clear starting prices</strong>
                  <p>Bronze and Silver are fixed. Custom builds start at $2,500 and are scoped with you.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Portfolio Section */}
        <section id="portfolio" className="minimal-section">
          <div className="container">
            <div className="section-header fade-up">
              <h2>Selected work</h2>
              <p>Client work first, then independent builds that show the range of what we make.</p>
            </div>

            <div className="work-grid">
              {portfolioItems.map((item) => (
                <article key={item.id} className="work-card fade-up in-view">
                  <button
                    type="button"
                    className="work-media"
                    onClick={() => { setSelectedVideo(item.videoUrl); trackStandardEvent('ViewContent', { project: item.title }); }}
                    aria-label={`Play the ${item.title} project reel`}
                  >
                    <img
                      src={item.img}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.fallbackTried) {
                          target.dataset.fallbackTried = 'true';
                          if (item.videoUrl) {
                            const posterUrl = item.videoUrl
                              .replace(/\.(mp4|mov|webm)$/i, '.jpg')
                              .replace('f_auto,q_auto,vc_auto', 'f_auto,q_auto,w_600');
                            target.src = posterUrl;
                          } else {
                            target.src = 'https://res.cloudinary.com/dad155oxi/image/upload/f_auto,q_auto,w_600/v1776846762/WhatsApp_Image_2026-04-22_at_3.24.05_AM_fhqja8.jpg';
                          }
                        }
                      }}
                    />
                    <span className="work-play"><Play size={15} strokeWidth={2.2} /> Reel</span>
                  </button>
                  <div className="work-meta">
                    <span className="work-tag">{item.tag}</span>
                    <h3>{item.title}</h3>
                    <span className="work-sector">{item.sector}</span>
                    {item.caseStudyUrl && (
                      <a className="work-case" href={item.caseStudyUrl}>Case study <ArrowRight size={14} strokeWidth={2.2} /></a>
                    )}
                    {item.liveUrl && (
                      <a className="work-case" href={item.liveUrl} target="_blank" rel="noreferrer">Visit live site <ExternalLink size={13} strokeWidth={2.2} /></a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="minimal-section">
          <div className="container">
            <div className="section-header fade-up">
              <h2>Choose a starting point</h2>
              <p>Choose a package, review the service terms, and select your secure payment option. Pricing in USD.</p>
            </div>
            <div className="grid grid-3">
              {([
                { name: 'Bronze', price: '$600', desc: 'A complete three-page website for a small business', features: ['3 custom-designed pages', 'Managed hosting', 'Mobile-responsive build', 'Foundational on-page SEO', 'Enquiry form and one revision round', 'Typical delivery: 5–10 business days'] },
                { name: 'Silver', price: '$1,200', desc: 'A larger website for a growing service business', popular: true, features: ['5–8 custom-designed pages', 'Managed hosting', 'Purposeful motion and interactions', 'Expanded search foundations', 'Performance optimisation and two revision rounds', 'Typical delivery: 7–14 business days'] },
                { name: 'Custom builds', price: '$2,500+', custom: true, desc: 'Flexible scope for e-commerce, booking systems, and advanced websites', features: ['Starting at $2,500', 'Managed hosting', 'Scope designed around the business', 'Advanced integrations or commerce', 'Timeline and revisions confirmed before work begins'] }
              ] as { name: string; price: string; desc: string; features: string[]; popular?: boolean; custom?: boolean }[]).map((p, i) => (
                <div key={i} className={`minimal-card pricing-card ${p.popular ? 'popular' : ''} fade-up delay-${i + 1}`}>
                  {p.popular && <div className="popular-badge">MOST POPULAR</div>}
                  <h3>{p.name}</h3>
                  <p>{p.desc}</p>
                  <div className={`pricing-price ${p.custom ? 'pricing-price-custom' : ''}`} style={p.popular ? { color: 'var(--primary)' } : {}}>{p.price}</div>
                  <ul className="pricing-features">
                    {p.features.map((f, j) => (
                      <li key={j}><Check size={16} /> {f}</li>
                    ))}
                  </ul>
                  <div className="pricing-actions">
                    {p.custom ? (
                      <a href="/contact/" className="btn-outline btn-block" onClick={() => trackStandardEvent('Contact', { source: 'pricing_custom' })}>
                        Discuss a custom build
                      </a>
                    ) : (
                      <button onClick={() => handleCheckout(p.name)} className={p.popular ? "btn-primary-action btn-block" : "btn-outline btn-block"}>
                        {p.name === 'Bronze' ? `Pay ${p.price}` : `Get started with ${p.name}`}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="pricing-reassurance fade-up delay-2">
              Managed hosting with every build · Bronze and Silver are fixed · <a href="/contact/" onClick={() => trackStandardEvent('Contact', { source: 'pricing' })}>Ask us which package fits</a>
            </p>

            {/* Maintenance Pricing */}
            <div className="maintenance-section fade-up delay-1">
              <div className="section-header" style={{ marginBottom: '50px' }}>
                <h2 style={{ fontSize: '2rem' }}>Ongoing website care</h2>
                <p>Keep the website monitored, updated, and reported on after launch with the level of care that fits your business.</p>
              </div>
              <div className="grid grid-2" style={{ maxWidth: '900px', margin: '0 auto', gap: '30px' }}>
                {[
                  { name: 'Pulse', price: '$99/mo', desc: 'Essential security & performance', features: ['Monthly Backups', 'Uptime Monitoring', 'Security Patches', 'Standard Support'] },
                  { name: 'Supercharge', price: '$169/mo', desc: 'Aggressive growth & optimization', popular: true, features: ['Weekly Backups', 'Speed Optimization', 'SEO Performance Reports', 'Priority Support'] }
                ].map((p, i) => (
                  <div key={i} className={`minimal-card pricing-card ${p.popular ? 'popular' : ''}`}>
                    {p.popular && <div className="popular-badge">RECOMMENDED</div>}
                    <h3 style={{ fontSize: '1.4rem' }}>{p.name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{p.desc}</p>
                    <div className="pricing-price" style={p.popular ? { color: 'var(--primary)', fontSize: '2.8rem' } : { fontSize: '2.8rem' }}>{p.price}</div>
                    <ul className="pricing-features">
                      {p.features.map((f, j) => (
                        <li key={j}><Check size={16} style={{ color: p.popular ? 'var(--primary)' : 'inherit' }} /> {f}</li>
                      ))}
                    </ul>
                    <div className="pricing-actions">
                      <button onClick={() => handleCheckout(p.name)} className={p.popular ? "btn-primary-action btn-block" : "btn-outline btn-block"}>
                        Subscribe for {p.price}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fade-up delay-4" style={{ textAlign: 'center', marginTop: '60px' }}>
              <div style={{ 
                background: 'rgba(255,255,255,0.03)', 
                padding: '20px', 
                borderRadius: '12px', 
                border: '1px solid var(--border-color)',
                display: 'inline-block',
                maxWidth: '100%'
              }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '15px' }}>
                  <CreditCard size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} /> Secure checkout via <strong>WHOP</strong>. Card, Apple Pay, and Google Pay accepted.
                </p>
                <div className="payment-methods">
                  <span>Card</span>
                  <span>Apple Pay</span>
                  <span>Google Pay</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="minimal-section">
          <div className="container">
            <div className="section-header fade-up">
              <h2>Common questions</h2>
              <p>Short answers about payment, delivery, hosting, and what happens after launch.</p>
            </div>
            <div className="faq-list-simple fade-up delay-1">
              {[
                { q: 'Do I need to have a website already?', a: 'No. We build first websites for businesses starting from a social profile, a marketplace page, or no online presence at all. We also redesign existing websites when there is something useful to retain or improve.' },
                { q: 'How do I pay?', a: 'We use WHOP for secure online checkout, so payment details are handled by the payment provider rather than stored by Voltz Digital. Available methods are shown during checkout. Clients in specific regions can also ask about alternative payment arrangements.' },
                { q: 'What is included in the website packages?', a: 'Every package includes custom design, mobile responsiveness, managed hosting, search-ready foundations, and a clear enquiry path. Bronze is exactly 3 pages, Silver covers 5–8 pages, and custom builds start at $2,500 for larger sites, stores, or advanced integrations.' },
                { q: 'Do you provide hosting and domain names?', a: 'Yes. We manage hosting for every website package. Your domain is purchased in your name so you retain ownership, and we can guide you through setup.' },
                { q: 'How long does it take to build a website?', a: 'Most Bronze and Silver websites take 5–14 business days. Custom builds receive a timeline after the final scope is confirmed. The clock starts after payment, onboarding, and the required content and branding materials are received.' },
                { q: 'What happens after launch?', a: 'After launch, we continue to manage hosting for your website. Monthly care plans add backups, updates, monitoring, performance reviews, and priority support.' }
              ].map((faq, i) => (
                <article key={i}>
                  <h3>{faq.q}</h3>
                  <p>{faq.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Project enquiry and client onboarding */}
        <section id="contact" className="minimal-section homepage-contact-section">
          <div className="container">
            <div className="homepage-contact-panel fade-up">
              <div className="homepage-contact-copy">
                <span className="section-kicker">Ready when you are</span>
                <h2>Tell us what the website needs to do.</h2>
                <p>Starting without a website or replacing one that no longer works? Share the business goal and the package you are considering. We will reply with a practical next step.</p>
                <a className="hero-poster-primary" href="/contact/" onClick={() => trackStandardEvent('Contact', { source: 'homepage_cta' })}>
                  Start a project <ArrowRight size={18} />
                </a>
              </div>
              <aside className="homepage-onboarding-action">
                <div className="onboarding-action-head">
                  <span className="client-onboarding-icon"><LockKeyhole size={19} /></span>
                  <div>
                    <p className="section-kicker">Existing clients</p>
                    <h3>Already paid?</h3>
                  </div>
                </div>
                <p>Send your business details, goals, content, and brand assets through the secure onboarding form.</p>
                <a
                  href={GOOGLE_ONBOARDING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary-action btn-block"
                  onClick={() => trackEvent('OpenGoogleOnboarding', { source: 'contact_section' })}
                >
                  Open onboarding form <ExternalLink size={17} />
                </a>
              </aside>
            </div>
          </div>
        </section>
      </main>

      {/* Video Modal */}
      {selectedVideo && (
        <div className="video-modal" onClick={() => setSelectedVideo(null)}>
          <div
            className="video-modal-content"
            ref={videoDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-reel-title"
            tabIndex={-1}
            onClick={e => e.stopPropagation()}
          >
            <h2 id="project-reel-title" className="sr-only">Project reel</h2>
            <button ref={videoCloseRef} className="close-modal" onClick={() => setSelectedVideo(null)} aria-label="Close project presentation">
              <X size={24} />
            </button>
            <div className="video-container">
              {isVideoLoading && (
                <div className="video-loader">
                  <Loader size={40} className="spin" />
                </div>
              )}
              {selectedVideo.match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i) ? (
                <video 
                  src={selectedVideo} 
                  controls 
                  controlsList="nodownload"
                  onContextMenu={(e) => e.preventDefault()}
                  autoPlay 
                  playsInline
                  preload="auto"
                  poster={portfolioItems.find(i => i.videoUrl === selectedVideo)?.img}
                  onCanPlay={() => setIsVideoLoading(false)}
                  onError={() => setIsVideoLoading(false)}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <iframe 
                  src={`${selectedVideo}${selectedVideo.includes('?') ? '&' : '?'}autoplay=1`}
                  title="Project Presentation"
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                  onLoad={() => setIsVideoLoading(false)}
                  onError={() => setIsVideoLoading(false)}
                ></iframe>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="minimal-footer" data-modal-background>
        <div className="footer-grid">
          <div className="footer-col">
            <a className="brand-logo footer-brand-logo" href="#home" aria-label="Voltz Digital home" onClick={(e) => handleNavClick(e, 'home')}>
              <img src="/assets/voltz-logo.png" alt="Voltz Digital" width="668" height="374" loading="lazy" />
            </a>
            <p>First websites and strategic redesigns for Jamaican and international businesses ready to grow.</p>
            <a className="footer-email" href="mailto:info@voltzdigitalja.com">info@voltzdigitalja.com</a>
          </div>
          <div className="footer-col">
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><a href="#home" onClick={(e) => handleNavClick(e, 'home')}>Home</a></li>
              <li><a href="#about" onClick={(e) => handleNavClick(e, 'about')}>About</a></li>
              <li><a href="#pricing" onClick={(e) => handleNavClick(e, 'pricing')}>Pricing</a></li>
              <li><a href="#portfolio" onClick={(e) => handleNavClick(e, 'portfolio')}>Portfolio</a></li>
              <li><a href="/contact/">Contact</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Capabilities</h4>
            <ul className="footer-links">
              <li><a href="/web-design-jamaica/">Web design Jamaica</a></li>
              <li><a href="/seo-aio-websites/">SEO + AI-ready websites</a></li>
              <li><a href="/website-maintenance-jamaica/">Website maintenance</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Connect</h4>
            <ul className="footer-links">
              <li><a href="/contact/">Contact Us</a></li>
              <li><a href="mailto:info@voltzdigitalja.com">info@voltzdigitalja.com</a></li>
              <li><span>Kingston, Jamaica</span></li>
              <li><a href={GOOGLE_ONBOARDING_URL} target="_blank" rel="noopener noreferrer">Client Onboarding</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <div>&copy; 2026 Voltz Digital. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <a href="/privacy.html">Privacy Policy</a>
            <a href="#service-agreement" onClick={(e) => { e.preventDefault(); handleCheckout('Standalone'); }}>Service Agreement</a>
          </div>
        </div>
      </footer>

      {analyticsConsentNotice}

      <button 
        className={`scroll-to-top ${scrollY > 500 ? 'visible' : ''}`} 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        data-modal-background
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <ArrowUp size={20} />
      </button>

      {selectedPackageForAgreement && (
        <div className="video-modal" style={{ zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            className="video-modal-content service-agreement-modal"
            ref={agreementDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-agreement-title"
            tabIndex={-1}
            style={{ maxWidth: '800px', width: '90%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', background: '#050505', border: '1px solid rgba(0, 212, 255, 0.2)', borderRadius: '16px' }}
            onClick={e => e.stopPropagation()}
          >
            
            {/* Modal Header */}
            <div className="service-agreement-header" style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 id="service-agreement-title" style={{ fontSize: '1.6rem', fontWeight: 500, margin: 0, color: '#fff', letterSpacing: '-0.02em' }}>
                  {selectedPackageForAgreement === 'Standalone' ? 'Voltz Digital Service Agreement' : `Service Agreement: ${selectedPackageForAgreement} Package`}
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: 'var(--text-muted)', opacity: 0.8 }}>
                  {selectedPackageForAgreement === 'Standalone' ? 'Please review our service, payment, and delivery policies.' : 'Please read and accept the agreement to proceed with checkout.'}
                </p>
              </div>
              <button 
                ref={agreementCloseRef}
                onClick={() => setSelectedPackageForAgreement(null)} 
                aria-label="Close service agreement"
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.7 }}
                className="service-agreement-close hover:opacity-100 hover:text-[#00D4FF] transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Scrollable Agreement Body */}
            <div style={{ padding: '32px', overflowY: 'auto', flexGrow: 1, fontSize: '0.95rem', lineHeight: '1.7', color: 'rgba(255, 255, 255, 0.85)' }} className="service-agreement-body scrollbar-custom">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                <div style={{ textAlign: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '20px', marginBottom: '10px' }}>
                  <h2 style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--primary)', margin: '0 0 8px 0', letterSpacing: '0.05em' }}>VOLTZ DIGITAL</h2>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 500, color: '#fff', margin: '0 0 12px 0', letterSpacing: '0.1em' }}>SERVICE AGREEMENT</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.55)', fontStyle: 'italic' }}>Last Updated: September 2026</p>
                </div>

                <p style={{ fontWeight: 500 }}>
                  By purchasing any service from Voltz Digital, you ("Client") acknowledge that you have read, understood, and agreed to the following terms.
                </p>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>SERVICES</h5>
                  <p>Voltz Digital provides website design, website development, branding, consulting, maintenance, and related digital services.</p>
                  <p style={{ marginTop: '8px' }}>The specific deliverables included in your purchase are determined by the package selected at checkout and any information submitted through the onboarding process.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>PROJECT COMMENCEMENT</h5>
                  <p>Work begins only after:</p>
                  <ul style={{ listStyleType: 'decimal', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Payment has been successfully received.</li>
                    <li>The onboarding form has been completed.</li>
                    <li>Required assets and information have been supplied.</li>
                  </ul>
                  <p style={{ marginTop: '8px' }}>Failure to provide required information may delay project delivery.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>CLIENT RESPONSIBILITIES</h5>
                  <p>The Client agrees to provide:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Accurate business information.</li>
                    <li>Required content and images.</li>
                    <li>Branding materials where applicable.</li>
                    <li>Timely feedback and approvals.</li>
                  </ul>
                  <p style={{ marginTop: '8px' }}>The Client is responsible for ensuring that all submitted materials are owned, licensed, or legally authorized for use.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>PAYMENT</h5>
                  <p>Project payments are due in full before work begins unless the selected checkout option expressly offers a 50% deposit.</p>
                  <p style={{ marginTop: '8px' }}>For an approved split payment, the first 50% is due before work begins and the remaining 50% is due before launch, transfer, or delivery of the final website.</p>
                  <p style={{ marginTop: '8px' }}>Payments are processed securely through approved payment providers.</p>
                  <p style={{ marginTop: '8px' }}>By submitting payment, the Client authorizes Voltz Digital to begin work on the selected service package.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>REFUND POLICY</h5>
                  <p>Due to the custom nature of digital services:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Payments are non-refundable once project work has commenced.</li>
                    <li>Refund requests submitted before work begins may be reviewed at Voltz Digital\'s discretion.</li>
                    <li>Completed work, partially completed work, strategy, design, development, and research are non-refundable.</li>
                  </ul>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>REVISIONS</h5>
                  <p>Unless the selected checkout option or written proposal states otherwise, Bronze includes one revision round and Silver includes two. Custom-build revisions are confirmed in the proposal.</p>
                  <p style={{ marginTop: '8px' }}>Each round covers a consolidated set of minor design and content adjustments within the agreed scope.</p>
                  <p style={{ marginTop: '8px' }}>Requests that significantly alter the original scope, structure, functionality, or direction of the project may require additional fees.</p>
                  <p style={{ marginTop: '8px' }}>Voltz Digital reserves the right to determine whether a request falls outside the original scope.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>PROJECT TIMELINES</h5>
                  <p>Estimated delivery timelines may vary depending on:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Project complexity.</li>
                    <li>Client response times.</li>
                    <li>Content delivery delays.</li>
                    <li>Third-party service delays.</li>
                  </ul>
                  <p style={{ marginTop: '8px' }}>Voltz Digital is not responsible for delays caused by missing information, delayed approvals, or external providers.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>WEBSITE OWNERSHIP</h5>
                  <p>Upon project completion and full payment:</p>
                  <p style={{ marginTop: '8px', fontWeight: 500 }}>The Client receives ownership of:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>The final website deliverables.</li>
                    <li>Custom design assets created specifically for the project.</li>
                    <li>Client-provided content and branding materials.</li>
                  </ul>
                  <p style={{ marginTop: '12px', fontWeight: 500 }}>Voltz Digital retains ownership of:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Internal systems.</li>
                    <li>Development methodologies.</li>
                    <li>Proprietary workflows.</li>
                    <li>Reusable code libraries.</li>
                    <li>Frameworks and tools used during development.</li>
                  </ul>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>DOMAINS, HOSTING, AND THIRD-PARTY SERVICES</h5>
                  <p>The Client is responsible for keeping domain registration, email, software licences, and third-party subscriptions in accounts the Client owns or controls.</p>
                  <p style={{ marginTop: '8px', fontWeight: 500 }}>Voltz Digital manages hosting for every Bronze, Silver, and Custom build package:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Voltz Digital handles hosting setup, deployment, and ongoing hosting management.</li>
                    <li>Any applicable hosting terms, fees, access, and service limits are confirmed in the selected package or written proposal.</li>
                    <li>Monthly maintenance plans cover updates, backups, monitoring, performance reviews, and support separately from hosting management.</li>
                    <li>If hosting service ends, Voltz Digital will provide a website handover and reasonable migration assistance so the Client can move to an account it controls.</li>
                  </ul>
                  <p style={{ marginTop: '8px' }}>Voltz Digital may assist with setup but does not assume ownership of the Client's domain or third-party accounts.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>MAINTENANCE SERVICES</h5>
                  <p>Ongoing maintenance is optional unless a signed proposal explicitly includes it as part of the project scope.</p>
                  <p style={{ marginTop: '8px' }}>If a maintenance plan is active, Voltz Digital will provide the services described within the selected maintenance package.</p>
                  <p style={{ marginTop: '8px', fontWeight: 500 }}>If maintenance is cancelled:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>The Client retains ownership of the website.</li>
                    <li>If hosting service also ends, the Client must move the website to its own hosting arrangement; Voltz Digital will provide reasonable handover assistance.</li>
                    <li>Voltz Digital\'s maintenance obligations cease.</li>
                  </ul>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>PORTFOLIO RIGHTS</h5>
                  <p>Voltz Digital may display completed projects in:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Portfolio showcases.</li>
                    <li>Marketing materials.</li>
                    <li>Social media.</li>
                    <li>Case studies.</li>
                  </ul>
                  <p style={{ marginTop: '8px' }}>This right does not transfer ownership of the Client\'s business or trademarks.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>LIMITATION OF LIABILITY</h5>
                  <p>To the fullest extent permitted by law, Voltz Digital shall not be liable for:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Loss of profits.</li>
                    <li>Business interruption.</li>
                    <li>Data loss.</li>
                    <li>Revenue loss.</li>
                    <li>Indirect damages.</li>
                    <li>Consequential damages.</li>
                  </ul>
                  <p style={{ marginTop: '8px' }}>Total liability shall not exceed the amount paid by the Client for the purchased service.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>TERMINATION</h5>
                  <p>Voltz Digital reserves the right to refuse, suspend, or terminate services if:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>False information is provided.</li>
                    <li>Abuse or harassment occurs.</li>
                    <li>Required cooperation is not provided.</li>
                    <li>The project becomes impossible to complete due to Client actions.</li>
                  </ul>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>NO GUARANTEE OF BUSINESS RESULTS</h5>
                  <p>While Voltz Digital strives to create high-quality digital experiences, no guarantee is made regarding:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Revenue increases.</li>
                    <li>Search engine rankings.</li>
                    <li>Lead generation.</li>
                    <li>Conversion rates.</li>
                    <li>Business performance.</li>
                  </ul>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>GOVERNING LAW</h5>
                  <p>These terms shall be governed by and interpreted in accordance with the laws of Jamaica.</p>
                  <p style={{ marginTop: '8px' }}>Any disputes shall be subject to the jurisdiction of the courts of Jamaica.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>ACCEPTANCE</h5>
                  <p>By proceeding with payment, the Client confirms that:</p>
                  <ul style={{ listStyleType: 'decimal', paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>They have read this Service Agreement.</li>
                    <li>They understand the terms.</li>
                    <li>They agree to be legally bound by these terms.</li>
                  </ul>
                </div>

              </div>
            </div>

            {/* Required Checkbox and Checkout Actions Footer */}
            <div className="service-agreement-footer" style={{ padding: '24px 32px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(0, 0, 0, 0.8)' }}>
              {selectedPackageForAgreement !== 'Standalone' ? (
                <>
                  <label className="flex items-start gap-3 select-none text-left" style={{ cursor: 'pointer', marginBottom: '20px' }}>
                    <input 
                      type="checkbox" 
                      checked={agreementChecked} 
                      onChange={(e) => setAgreementChecked(e.target.checked)} 
                      className="w-5 h-5 rounded bg-black text-[#00D4FF] focus:ring-0 focus:ring-offset-0 border-white/20 accent-[#00D4FF]"
                      style={{ marginTop: '2px', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>
                      I have read and agree to the <strong>Voltz Digital Service Agreement</strong> and understand that work begins after payment and onboarding.
                    </span>
                  </label>
                  <div className="service-agreement-actions" style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    <button 
                      onClick={() => setSelectedPackageForAgreement(null)} 
                      className="btn-outline" 
                      style={{ padding: '12px 24px', fontSize: '0.95rem' }}
                    >
                      Cancel
                    </button>

                    {selectedPackageForAgreement === 'Silver' ? (
                      <div className="service-agreement-payment-options flex gap-4 items-start">
                        <button 
                          disabled={!agreementChecked} 
                          onClick={() => handleProceedToPayment(selectedPackageForAgreement, 'upfront')} 
                          className={agreementChecked ? "btn-primary-action" : "btn-outline"}
                          style={{ 
                            padding: '12px 28px', 
                            fontSize: '0.95rem', 
                            opacity: agreementChecked ? 1 : 0.4, 
                            cursor: agreementChecked ? 'pointer' : 'not-allowed',
                            boxShadow: agreementChecked ? '0 0 15px rgba(0, 212, 255, 0.3)' : 'none',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            height: '46px'
                          }}
                        >
                          Pay in full — $1,200 <ArrowRight size={16} />
                        </button>
                        
                        <div className="service-agreement-split-options flex flex-col gap-3">
                           <button 
                             disabled={!agreementChecked} 
                             onClick={() => handleProceedToPayment(selectedPackageForAgreement, 'split1')} 
                             className={agreementChecked ? "btn-primary-action" : "btn-outline"}
                             style={{ 
                               padding: '12px 28px', 
                               fontSize: '0.95rem', 
                               opacity: agreementChecked ? 1 : 0.4, 
                               cursor: agreementChecked ? 'pointer' : 'not-allowed',
                               boxShadow: agreementChecked ? '0 0 15px rgba(0, 212, 255, 0.3)' : 'none',
                               display: 'flex',
                               alignItems: 'center',
                               background: agreementChecked ? 'transparent' : 'transparent',
                               border: '1px solid #00D4FF',
                               gap: '8px',
                               height: '46px'
                             }}
                           >
                              Pay 50% deposit — $600 <ArrowRight size={16} />
                           </button>
                           
                           <button 
                             disabled={!agreementChecked} 
                             onClick={() => handleProceedToPayment(selectedPackageForAgreement, 'split2')} 
                             className="text-[0.85rem] text-white hover:text-[#00D4FF] transition duration-300 underline flex justify-end"
                             style={{ cursor: agreementChecked ? 'pointer' : 'not-allowed', width: '100%', textAlign: 'right' }}
                           >
                              Already paid the deposit? Pay the remaining $600
                           </button>
                        </div>
                      </div>
                    ) : (
                      <button 
                        disabled={!agreementChecked} 
                        onClick={() => handleProceedToPayment(selectedPackageForAgreement)} 
                        className={agreementChecked ? "btn-primary-action" : "btn-outline"}
                        style={{ 
                          padding: '12px 28px', 
                          fontSize: '0.95rem', 
                          opacity: agreementChecked ? 1 : 0.4, 
                          cursor: agreementChecked ? 'pointer' : 'not-allowed',
                          boxShadow: agreementChecked ? '0 0 15px rgba(0, 212, 255, 0.3)' : 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        Proceed to Secure Checkout <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button 
                    onClick={() => setSelectedPackageForAgreement(null)} 
                    className="btn-primary-action" 
                    style={{ padding: '12px 32px', fontSize: '0.95rem', boxShadow: '0 0 15px rgba(0, 212, 255, 0.3)' }}
                  >
                    Ok, Got It
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
