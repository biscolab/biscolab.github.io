/**
 * Google Analytics 4, loaded only after the visitor accepts the "analytics" category.
 * Nothing is requested from Google before consent.
 */
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean;
  }
}

export const GA_ID: string = import.meta.env.VITE_GA_ID ?? '';
export const analyticsEnabled = /^G-[A-Z0-9]+$/.test(GA_ID);

let loaded = false;

export function enableAnalytics(): void {
  if (!analyticsEnabled) return;
  window[`ga-disable-${GA_ID}`] = false;
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
}

/** Stops further hits after consent is withdrawn; the consent library removes the _ga cookies. */
export function disableAnalytics(): void {
  if (analyticsEnabled) window[`ga-disable-${GA_ID}`] = true;
}

export function track(event: string, params: Record<string, string | number> = {}): void {
  window.gtag?.('event', event, params);
}
