import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { 
  Home, 
  Briefcase, 
  Bolt, 
  Mail, 
  Play, 
  Target, 
  ShieldCheck, 
  Pen, 
  TrendingUp, 
  Star, 
  Check, 
  X, 
  Loader,
  ChevronDown,
  ArrowRight,
  ArrowUp,
  CreditCard,
  ExternalLink,
  LockKeyhole
} from 'lucide-react';
import { initializeAnalytics, trackEvent, trackStandardEvent } from './lib/analytics';
import StaticPage from './StaticPage';
import LeadForm from './components/LeadForm';

const Particles = lazy(() => import('./components/Particles'));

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
};

export default function App({ path }: AppProps) {
  const requestedPath = path || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const [activeSection, setActiveSection] = useState('home');
  const [isNavVisible, setIsNavVisible] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [clientReady, setClientReady] = useState(false);
  const [selectedPackageForAgreement, setSelectedPackageForAgreement] = useState<string | null>(null);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const navIndicatorRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const isAutoScrolling = useRef(false);
  const autoScrollTimeout = useRef<number | null>(null);

  useEffect(() => {
    initializeAnalytics();
    setClientReady(true);
    setIsMobile(window.innerWidth <= 768);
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

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    // Handle escape key for modals
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedVideo(null);
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);

    // Initial nav visibility
    setTimeout(() => {
      setIsNavVisible(true);
    }, 500);

    return () => {
      sectionObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Reset loading state when video changes
  useEffect(() => {
    if (selectedVideo) {
      setIsVideoLoading(true);
    }
  }, [selectedVideo]);

  // Nav Indicator Logic - Separated to ensure it runs whenever activeSection changes
  useEffect(() => {
    const updateIndicator = () => {
      const activeLink = document.querySelector(`.floating-nav a[href="#${activeSection}"]`) as HTMLElement;
      if (activeLink && navIndicatorRef.current) {
        navIndicatorRef.current.style.width = `${activeLink.offsetWidth}px`;
        navIndicatorRef.current.style.left = `${activeLink.offsetLeft}px`;
      }
    };
    
    // Use requestAnimationFrame to ensure DOM is updated
    requestAnimationFrame(updateIndicator);
    
    // Also update after fonts are ready
    if (document.fonts) {
      document.fonts.ready.then(updateIndicator);
    }
    
    // Fallback delay to ensure it catches late CSS loads
    const tm = setTimeout(updateIndicator, 300);
    return () => clearTimeout(tm);
  }, [activeSection, isMobile]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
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

  const handleAuditClick = (e: React.MouseEvent<HTMLAnchorElement>, source: string) => {
    e.preventDefault();
    trackStandardEvent('Contact', { source });
    const element = document.getElementById('audit');
    if (element) {
      isAutoScrolling.current = true;
      element.scrollIntoView({ behavior: 'smooth' });
      if (autoScrollTimeout.current) window.clearTimeout(autoScrollTimeout.current);
      autoScrollTimeout.current = window.setTimeout(() => {
        isAutoScrolling.current = false;
      }, 2000);
    }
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
      'Gold': { 
        upfront: 'https://whop.com/checkout/plan_UN9zDYrXtPQsp',
        split1: 'https://whop.com/checkout/plan_1vUkJJvzi1BFn',
        split2: 'https://whop.com/checkout/plan_AJ6jj0aAhx3hy'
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

  if (requestedPath !== '/') {
    return <StaticPage path={requestedPath} />;
  }

  return (
    <div className="app-container">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="particles-container">
        {clientReady && (
          <Suspense fallback={null}>
            <Particles
              particleColors={["#00D4FF", "#ffffff"]}
              particleCount={isMobile ? 48 : 150}
              particleSpread={12}
              speed={0.08}
              particleBaseSize={90}
              moveParticlesOnHover={false}
              alphaParticles={false}
              disableRotation={false}
            />
          </Suspense>
        )}
      </div>

      <nav className={`floating-nav ${isNavVisible ? 'visible' : ''}`} ref={navRef}>
        <div className="nav-indicator" ref={navIndicatorRef}></div>
        <a href="#home" className={`${activeSection === 'home' ? 'active-link' : ''}`} onClick={(e) => handleNavClick(e, 'home')}>
          <Home size={18} /> <span>Home</span>
        </a>
        <a href="#about" className={`${activeSection === 'about' ? 'active-link' : ''}`} onClick={(e) => handleNavClick(e, 'about')}>
          <Star size={18} /> <span>About</span>
        </a>

        <a href="#pricing" className={`${activeSection === 'pricing' ? 'active-link' : ''}`} onClick={(e) => handleNavClick(e, 'pricing')}>
          <Bolt size={18} /> <span>Pricing</span>
        </a>
        <a href="#portfolio" className={`${activeSection === 'portfolio' ? 'active-link' : ''}`} onClick={(e) => handleNavClick(e, 'portfolio')}>
          <Briefcase size={18} /> <span>Portfolio</span>
        </a>
        <a href="#contact" className={`${activeSection === 'contact' ? 'active-link' : ''}`} onClick={(e) => handleNavClick(e, 'contact')}>
          <Mail size={18} /> <span>Contact</span>
        </a>
      </nav>

      <header className="minimal-header">
        <a href="#home" className="brand-logo" aria-label="Voltz Digital home" onClick={(e) => handleNavClick(e, 'home')}>
          <img src="/assets/voltz-logo.png" alt="Voltz Digital" width="668" height="374" fetchPriority="high" />
        </a>
      </header>

      <main id="main-content">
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
                  Strategy, design, and development for businesses that need their website to do more than exist.
                </p>
                <div className="hero-poster-actions fade-up delay-2">
                  <a href="#audit" className="hero-poster-primary" onClick={(e) => handleAuditClick(e, 'hero')}>
                    Get my free visibility snapshot <ArrowRight size={18} strokeWidth={2} />
                  </a>
                  <a href="#portfolio" className="hero-poster-secondary" onClick={(e) => handleNavClick(e, 'portfolio')}>
                    View the work <ArrowRight size={16} strokeWidth={2} />
                  </a>
                </div>
              </div>
            </div>

            <div className="hero-poster-facts fade-up delay-3">
              <div><Bolt size={17} strokeWidth={1.9} /><span><strong>7–14 days</strong> to launch</span></div>
              <div><ShieldCheck size={17} strokeWidth={1.9} /><span><strong>Fixed-price</strong> packages</span></div>
              <div><Pen size={17} strokeWidth={1.9} /><span><strong>Custom-built</strong>, never templated</span></div>
            </div>
          </div>
        </section>

        {/* Free Visibility Snapshot / Lead Capture Section */}
        <section id="audit" className="minimal-section audit-inquiry-section">
          <div className="container">
            <div className="section-header fade-up">
              <h2>Get your free visibility snapshot</h2>
              <p>Tell us about your business — with or without a website today — and we'll send back what's working, what's missing, and a clear recommendation.</p>
            </div>
            <div className="fade-up delay-1 audit-inquiry-form">
              <LeadForm />
            </div>
          </div>
        </section>

        {/* About Section (Core Capabilities) */}
        <section id="about" className="minimal-section">
          <div className="container">
            <div className="section-header fade-up">
              <h2>Core Capabilities</h2>
              <p>Plan, design, and build the pages your customers need to act.</p>
            </div>
            <div className="grid grid-3">
              <div className="minimal-card fade-up delay-1">
                <Bolt size={32} strokeWidth={1.5} style={{ color: 'var(--primary)', marginBottom: '20px' }} />
                <h3>Conversion-led websites</h3>
                <p>Clear messaging, mobile-first layouts, and calls to action shaped around the way customers actually choose a business.</p>
              </div>
              <div className="minimal-card fade-up delay-2">
                <Target size={32} strokeWidth={1.5} style={{ color: 'var(--primary)', marginBottom: '20px' }} />
                <h3>Search-ready foundations</h3>
                <p>Technical metadata, accessible structure, and fast-loading pages that give search engines a clean foundation to understand.</p>
              </div>
              <div className="minimal-card fade-up delay-3">
                <ShieldCheck size={32} strokeWidth={1.5} style={{ color: 'var(--primary)', marginBottom: '20px' }} />
                <h3>Website Maintenance</h3>
                <p>Backups, updates, monitoring, and support that keep the website dependable after launch.</p>
              </div>
              <div className="minimal-card fade-up delay-1">
                <Pen size={32} strokeWidth={1.5} style={{ color: 'var(--primary)', marginBottom: '20px' }} />
                <h3>Copywriting</h3>
                <p>Plain, specific messaging that explains what you offer, who it is for, and what the visitor should do next.</p>
              </div>
              <div className="minimal-card fade-up delay-2">
                <TrendingUp size={32} strokeWidth={1.5} style={{ color: 'var(--primary)', marginBottom: '20px' }} />
                <h3>Analytics Setup</h3>
                <p>Optional Meta Pixel and Google Analytics integrations configured around useful actions such as enquiries and checkout starts.</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="minimal-section" style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
          <div className="container">
            <div className="how-it-works-grid">
              <div className="fade-up how-it-works-header">
                <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 500, letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: '20px' }}>
                  Streamlined<br />
                  <span style={{ color: 'var(--primary)' }}>Delivery</span>
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6, maxWidth: '400px' }}>
                   A clear path from the first conversation to launch, with fewer handoffs and no mystery around the next step.
                </p>
              </div>
              
              <div className="how-it-works-steps">
                {[
                  { num: '01', title: 'Request your snapshot', desc: 'Tell us what the current website or social presence needs to accomplish.' },
                  { num: '02', title: 'Choose the scope', desc: 'We recommend a package and confirm the pages, features, timeline, and responsibilities.' },
                  { num: '03', title: 'Confirm and onboard', desc: 'Review the agreement, complete secure checkout, then submit the Google onboarding form.' },
                  { num: '04', title: 'Build and launch', desc: 'Review focused milestones and launch in 7–14 days once content and approvals are ready.' }
                ].map((step, i) => (
                  <div 
                    key={i} 
                    className={`minimal-card how-it-works-step fade-up delay-${i % 4 + 1}`} 
                    onMouseEnter={(e) => { 
                      e.currentTarget.style.borderLeftColor = 'var(--primary)'; 
                      e.currentTarget.style.transform = 'translateX(10px)'; 
                    }} 
                    onMouseLeave={(e) => { 
                      e.currentTarget.style.borderLeftColor = 'rgba(0, 212, 255, 0.2)'; 
                      e.currentTarget.style.transform = 'translateX(0)'; 
                    }}
                  >
                    <div className="how-it-works-step-num">
                      {step.num}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1.5rem', marginBottom: '12px', fontWeight: 500 }}>{step.title}</h4>
                      <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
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
                  <strong>Fixed-price packages</strong>
                  <p>The price you see is the price you pay — no surprise invoices after launch.</p>
                </div>
              </div>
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
                { name: 'Bronze', price: '$600', desc: 'Perfect for small local businesses', features: ['Static Custom Design', 'Mobile Responsive', 'Basic SEO Setup', 'Contact Form'] },
                { name: 'Silver', price: '$1200', desc: 'Great for growing companies', popular: true, features: ['Animated Custom Design', 'Advanced SEO Optimization', 'Performance Optimization', 'Launch Support'] },
                { name: 'Custom build', price: 'Scoped to you', custom: true, desc: 'E-commerce, booking systems, or a larger build', features: ['Priced after we scope it', 'Advanced Motion Suite', 'Premium Infrastructure', 'Priority Technical Support'] }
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
                      <a href="#audit" className="btn-outline btn-block" onClick={(e) => handleAuditClick(e, 'pricing_custom')}>
                        Tell us about the project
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
              Fixed-price packages · No long-term contracts · Not sure which fits? <a href="#audit" onClick={(e) => handleAuditClick(e, 'pricing')}>Get a free recommendation</a>
            </p>

            {/* Comparison Table */}
            <div className="comparison-container fade-up delay-4">
              <h3 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '1.8rem', fontWeight: 500 }}>Compare Packages</h3>
              <p className="comparison-scroll-hint">Swipe horizontally to compare every package</p>
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Bronze</th>
                    <th className="highlight-col">Silver</th>
                    <th>Custom build</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'Website Type', b: 'Static', s: 'Animated', g: 'Animated' },
                    { name: 'Mobile Responsive', b: true, s: true, g: true },
                    { name: 'Performance Optimization', b: true, s: true, g: true },
                    { name: 'SEO Setup', b: 'Basic', s: 'Advanced', g: 'Premium' },
                    { name: 'Advanced Motion', b: false, s: false, g: true },
                    { name: 'Launch Support', b: false, s: true, g: true },
                    { name: 'Priority Support', b: false, s: true, g: true },
                    { name: 'Scope', b: 'Fixed', s: 'Fixed', g: 'Scoped with you' },
                  ].map((row, i) => (
                    <tr key={i}>
                      <td>{row.name}</td>
                      <td>{typeof row.b === 'boolean' ? (row.b ? <Check size={18} className="check-icon" /> : <X size={16} className="x-icon" />) : row.b}</td>
                      <td className="highlight-col">{typeof row.s === 'boolean' ? (row.s ? <Check size={18} className="check-icon" /> : <X size={16} className="x-icon" />) : row.s}</td>
                      <td>{typeof row.g === 'boolean' ? (row.g ? <Check size={18} className="check-icon" /> : <X size={16} className="x-icon" />) : row.g}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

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
                            // Extract a high-performance, optimized thumbnail frame directly from the Cloudinary video asset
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
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="minimal-section">
          <div className="container">
            <div className="section-header fade-up">
              <h2>Frequently Asked Questions</h2>
              <p>Everything you need to know about our services and pricing.</p>
            </div>
            <div className="faq-container fade-up delay-1">
              {[
                { q: 'How do I pay?', a: 'We use WHOP for secure online checkout, so payment details are handled by the payment provider rather than stored by Voltz Digital. Available methods are shown during checkout. Clients in specific regions can also ask about alternative payment arrangements.' },
                { q: 'What is included in the website packages?', a: 'All packages include a custom-designed, mobile-responsive website, basic SEO optimization, and a contact form. Higher-tier packages include additional features like booking systems, advanced motion suites, and professional copywriting.' },
                { q: 'Do you provide hosting and domain names?', a: 'Hosting is included for as long as you stay on a maintenance plan — if the plan ends, so does the hosting, and we will help you move the site to your own account. Domain names are purchased separately by you so the domain stays in your name, but we can walk you through it.' },
                { q: 'How long does it take to build a website?', a: 'Bronze takes about 5 days and Silver about 7 days. Custom builds are scoped individually and we agree the timeline with you before starting. In every case the clock begins once we have received all the content and branding materials we need from you.' },
                { q: 'What happens after launch?', a: 'Once the website is live and launch support is complete, you can move to a monthly care plan or manage the website yourself. We will confirm the handover and ongoing responsibilities before launch.' }
              ].map((faq, i) => (
                <div key={i} className="faq-item">
                  <button className="faq-question" onClick={(e) => {
                    const item = e.currentTarget.parentElement;
                    const answer = item?.querySelector('.faq-answer') as HTMLElement;
                    const isActive = item?.classList.contains('active');
                    
                    document.querySelectorAll('.faq-item').forEach(el => {
                      el.classList.remove('active');
                      (el.querySelector('.faq-answer') as HTMLElement).style.maxHeight = '0';
                    });

                    if (!isActive && item && answer) {
                      item.classList.add('active');
                      answer.style.maxHeight = answer.scrollHeight + 'px';
                    }
                  }}>
                    {faq.q}
                    <ChevronDown size={20} className="faq-icon" />
                  </button>
                  <div className="faq-answer">
                    <p>{faq.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Client Onboarding Section */}
        <section id="contact" className="minimal-section onboarding-only-section">
          <div className="container">
            <div className="onboarding-only-panel fade-up">
              <div className="onboarding-only-copy">
                <span className="eyebrow">Client onboarding</span>
                <h2>Already paid? Start here.</h2>
                <p>Send through your business details, goals, content, and brand assets, and we'll get straight into the build.</p>
              </div>
              <aside className="onboarding-only-action">
                <div className="onboarding-action-head">
                  <span className="client-onboarding-icon"><LockKeyhole size={19} /></span>
                  <h3>Secure onboarding form</h3>
                </div>
                <a
                  href={GOOGLE_ONBOARDING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary-action btn-block"
                  onClick={() => trackEvent('OpenGoogleOnboarding', { source: 'contact_section' })}
                >
                  Open onboarding form <ExternalLink size={17} />
                </a>
                <p className="security-note">Never submit passwords, payment details, or access codes through the form. We’ll provide a secure transfer method if account access is required.</p>
                <div className="direct-email">
                  <Mail size={17} />
                  <a href="mailto:info@voltzdigitalja.com" onClick={() => trackStandardEvent('Contact', { source: 'email_link' })}>info@voltzdigitalja.com</a>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      {/* Video Modal */}
      {selectedVideo && (
        <div className="video-modal" onClick={() => setSelectedVideo(null)}>
          <div className="video-modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setSelectedVideo(null)} aria-label="Close project presentation">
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

      <footer className="minimal-footer">
        <div className="footer-grid">
          <div className="footer-col">
            <a className="brand-logo footer-brand-logo" href="#home" aria-label="Voltz Digital home" onClick={(e) => handleNavClick(e, 'home')}>
              <img src="/assets/voltz-logo.png" alt="Voltz Digital" width="668" height="374" loading="lazy" />
            </a>
            <p>Conversion-focused websites for Jamaican and international businesses ready to grow.</p>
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

      <button 
        className={`scroll-to-top ${scrollY > 500 ? 'visible' : ''}`} 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <ArrowUp size={20} />
      </button>

      {selectedPackageForAgreement && (
        <div className="video-modal" style={{ zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="video-modal-content service-agreement-modal" style={{ maxWidth: '800px', width: '90%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', background: '#050505', border: '1px solid rgba(0, 212, 255, 0.2)', borderRadius: '16px' }} onClick={e => e.stopPropagation()}>
            
            {/* Modal Header */}
            <div className="service-agreement-header" style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.6rem', fontWeight: 500, margin: 0, color: '#fff', letterSpacing: '-0.02em' }}>
                  {selectedPackageForAgreement === 'Standalone' ? 'Voltz Digital Service Agreement' : `Service Agreement: ${selectedPackageForAgreement} Package`}
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: 'var(--text-muted)', opacity: 0.8 }}>
                  {selectedPackageForAgreement === 'Standalone' ? 'Please review our service, payment, and delivery policies.' : 'Please read and accept the agreement to proceed with checkout.'}
                </p>
              </div>
              <button 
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
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>Last Updated: June 2026</p>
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
                  <p>All project payments are due in full before work begins unless otherwise agreed in writing.</p>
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
                  <p>Projects include revisions appropriate to the purchased package.</p>
                  <p style={{ marginTop: '8px' }}>Minor design and content adjustments are included.</p>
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
                  <p>Unless otherwise specified:</p>
                  <p style={{ marginTop: '8px', fontWeight: 500 }}>The Client is responsible for:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>Domain registration.</li>
                    <li>Hosting fees.</li>
                    <li>Third-party subscriptions.</li>
                    <li>Email services.</li>
                    <li>Software licensing fees.</li>
                  </ul>
                  <p style={{ marginTop: '8px' }}>Voltz Digital may assist with setup but does not assume ownership of third-party accounts.</p>
                </div>

                <div>
                  <h5 style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem', marginBottom: '8px' }}>MAINTENANCE SERVICES</h5>
                  <p>Ongoing maintenance is optional unless a signed proposal explicitly includes it as part of the project scope.</p>
                  <p style={{ marginTop: '8px' }}>If a maintenance plan is active, Voltz Digital will provide the services described within the selected maintenance package.</p>
                  <p style={{ marginTop: '8px', fontWeight: 500 }}>If maintenance is cancelled:</p>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>The Client retains ownership of the website.</li>
                    <li>The website remains operational under the Client\'s hosting arrangements.</li>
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

                    {(selectedPackageForAgreement === 'Silver' || selectedPackageForAgreement === 'Gold') ? (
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
                          Pay Upfront (100%) <ArrowRight size={16} />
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
                             Pay 50% To Start <ArrowRight size={16} />
                           </button>
                           
                           <button 
                             disabled={!agreementChecked} 
                             onClick={() => handleProceedToPayment(selectedPackageForAgreement, 'split2')} 
                             className="text-[0.85rem] text-white hover:text-[#00D4FF] transition duration-300 underline flex justify-end"
                             style={{ cursor: agreementChecked ? 'pointer' : 'not-allowed', width: '100%', textAlign: 'right' }}
                           >
                             Pay Remaining 50% Balance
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
