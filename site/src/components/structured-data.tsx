import { DOWNLOAD_URL, FAQ, REPO, SITE_URL as SITE, VERSION } from '../content/site';

const APP_VERSION = VERSION.replace(/^v/, '');

const ORGANIZATION = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Beam',
  alternateName: 'beam.',
  url: SITE,
  logo: `${SITE}/mascot.svg`,
  sameAs: [REPO]
};

const WEBSITE = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  name: 'beam.',
  url: SITE,
  description:
    'A free, offline Windows 11 bar triggered with Alt + Space for local app and file search, live music controls, a file shelf, a countdown timer, and a month calendar.',
  inLanguage: 'en',
  publisher: { '@id': `${SITE}/#organization` }
};

const APP = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': `${SITE}/#app`,
  name: 'Beam',
  alternateName: 'beam.',
  url: SITE,
  image: `${SITE}/og.png`,
  screenshot: `${SITE}/og.png`,
  description:
    'Beam is a free, offline Windows 11 desktop app triggered with Alt + Space or a click above the taskbar. It includes local app and file search, live media controls, a file shelf, a countdown timer, and a month calendar.',
  applicationCategory: 'UtilitiesApplication',
  applicationSubCategory: 'Desktop customization',
  operatingSystem: 'Windows 11',
  softwareVersion: APP_VERSION,
  softwareRequirements: 'Windows 11',
  fileSize: '141 MB',
  datePublished: '2026-11-17',
  dateModified: '2026-12-08',
  inLanguage: 'en',
  isAccessibleForFree: true,
  downloadUrl: DOWNLOAD_URL,
  installUrl: `${SITE}/#download`,
  releaseNotes: `${SITE}/changelog`,
  license: `${REPO}/blob/main/LICENSE`,
  codeRepository: REPO,
  author: { '@type': 'Person', name: 'Karan Wakhare', url: 'https://karan30.vercel.app' },
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: DOWNLOAD_URL
  },
  featureList: [
    'Alt + Space local search for installed apps and files by name or path',
    'Live media controls for the current Windows media session',
    'Album art and play, pause, previous, and next on the bar',
    'A file shelf for dropped files with copy and drag-out',
    'A countdown timer that keeps running while the bar is hidden',
    'A month calendar with navigation and Today',
    'Auto-hide after 5 seconds of inactivity, woken by hovering its spot',
    'Offline operation with no account and no network requests'
  ],
  sameAs: [REPO],
  publisher: { '@id': `${SITE}/#organization` }
};

const FAQ_PAGE = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${SITE}/#faq`,
  mainEntity: FAQ.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer }
  }))
};

export const siteGraph = [ORGANIZATION, WEBSITE, APP];
export const faqGraph = FAQ_PAGE;
