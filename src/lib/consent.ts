import 'vanilla-cookieconsent/dist/cookieconsent.css';
import * as CookieConsent from 'vanilla-cookieconsent';
import { GA_ID, analyticsEnabled, disableAnalytics, enableAnalytics } from './analytics';

const PRIVACY_URL = `${import.meta.env.BASE_URL}privacy.html`;

/** GA4 sets `_ga` plus `_ga_<measurement ID without "G-">` (verified with a scan of the live site). */
const GA_COOKIE = `_ga_${GA_ID.replace(/^G-/, '')}`;
const DOMAIN = typeof location === 'undefined' ? '' : `.${location.hostname.replace(/^www\./, '')}`;

const tableHeaders = { name: 'Name', domain: 'Domain', duration: 'Duration', description: 'Purpose' };

function sync(): void {
  if (CookieConsent.acceptedCategory('analytics')) enableAnalytics();
  else disableAnalytics();
}

/**
 * Starts the consent banner. Without a GA measurement ID the site sets no
 * optional cookies, so no banner is shown at all.
 */
export function startConsent(): void {
  if (!analyticsEnabled) return;
  void CookieConsent.run({
    guiOptions: {
      consentModal: { layout: 'box', position: 'bottom left', equalWeightButtons: true },
      preferencesModal: { layout: 'box', equalWeightButtons: true },
    },
    categories: {
      necessary: { enabled: true, readOnly: true },
      analytics: {
        autoClear: { cookies: [{ name: /^_ga/ }] },
      },
    },
    onConsent: sync,
    onChange: sync,
    language: {
      default: 'en',
      translations: {
        en: {
          consentModal: {
            title: 'Cookies',
            description: 'This site uses Google Analytics to count visits. It is loaded only if you accept.',
            acceptAllBtn: 'Accept',
            acceptNecessaryBtn: 'Reject',
            showPreferencesBtn: 'Settings',
            footer: `<a href="${PRIVACY_URL}">Privacy</a>`,
          },
          preferencesModal: {
            title: 'Cookie preferences',
            acceptAllBtn: 'Accept all',
            acceptNecessaryBtn: 'Reject all',
            savePreferencesBtn: 'Save choices',
            closeIconLabel: 'Close',
            sections: [
              {
                title: 'Strictly necessary',
                description: 'Remembers your cookie choice and your puzzle progress in this browser. Nothing is sent anywhere.',
                linkedCategory: 'necessary',
                cookieTable: {
                  headers: tableHeaders,
                  body: [
                    { name: 'cc_cookie', domain: DOMAIN, duration: '6 months', description: 'Your cookie choice' },
                    { name: 'rb-crossword-v1', domain: 'Local storage', duration: 'Until you clear it', description: 'Your puzzle progress' },
                  ],
                },
              },
              {
                title: 'Analytics',
                description: 'Google Analytics 4: anonymous visit statistics (pages, country, device). Deleted if you withdraw consent.',
                linkedCategory: 'analytics',
                cookieTable: {
                  headers: tableHeaders,
                  body: [
                    { name: '_ga', domain: DOMAIN, duration: '2 years', description: 'Tells visits apart' },
                    { name: GA_COOKIE, domain: DOMAIN, duration: '2 years', description: 'Keeps the session state' },
                  ],
                },
              },
              {
                title: 'More information',
                description: `Details on what is collected and how to object are in the <a href="${PRIVACY_URL}">privacy notice</a>.`,
              },
            ],
          },
        },
      },
    },
  });
}

export const openCookieSettings = () => CookieConsent.showPreferences();
