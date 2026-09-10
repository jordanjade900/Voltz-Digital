declare global {
  interface Window {
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    gtag?: (...args: unknown[]) => void;
  }
}

const metaPixelId = (import.meta.env.VITE_META_PIXEL_ID || '').trim();
const gaMeasurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
const ANALYTICS_CONSENT_KEY = 'voltz-analytics-consent';

export type AnalyticsConsent = 'granted' | 'denied' | null;

export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === 'undefined') return null;

  try {
    const storedConsent = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return storedConsent === 'granted' || storedConsent === 'denied' ? storedConsent : null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(consent: Exclude<AnalyticsConsent, null>) {
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, consent);
  } catch {
    // Browsers can block storage. The in-memory preference still applies for this visit.
  }
}

function injectScript(src: string, id: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

export function initializeAnalytics() {
  if (typeof window === 'undefined' || getAnalyticsConsent() !== 'granted') return;

  if (metaPixelId && !window.fbq) {
    const fbq = (...args: unknown[]) => {
      (fbq as typeof fbq & { queue?: unknown[][] }).queue ||= [];
      (fbq as typeof fbq & { queue: unknown[][] }).queue.push(args);
    };
    window.fbq = fbq;
    injectScript('https://connect.facebook.net/en_US/fbevents.js', 'meta-pixel-script');
    window.fbq('init', metaPixelId);
    window.fbq('track', 'PageView');
  }

  if (gaMeasurementId && !window.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = (...args: unknown[]) => window.dataLayer?.push(args);
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`, 'google-analytics-script');
    window.gtag('js', new Date());
    window.gtag('config', gaMeasurementId, { anonymize_ip: true });
  }
}

export function trackEvent(name: string, parameters: Record<string, string | number | boolean> = {}) {
  window.fbq?.('trackCustom', name, parameters);
  window.gtag?.('event', name, parameters);
}

export function trackStandardEvent(name: 'Lead' | 'Contact' | 'ViewContent' | 'InitiateCheckout', parameters: Record<string, string | number | boolean> = {}) {
  window.fbq?.('track', name, parameters);
  window.gtag?.('event', name, parameters);
}

export const analyticsEnabled = Boolean(metaPixelId || gaMeasurementId);

