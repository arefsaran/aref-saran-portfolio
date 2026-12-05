import { defaultSiteSettings } from '../config/site-settings.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { safeHttpUrl } from '../utils/url.js';

export { defaultSiteSettings };

const previousDefaults = {
  siteTitle: [
    'Aref Saran — Senior QA / Test Automation Engineer',
    'Aref Saran — Quality Engineering Lead | Test Architecture & Automation | Quality Strategy | Engineering Enablement',
  ],
  defaultSeoDescription: [
    'Senior QA and Test Automation Engineer specializing in FinTech, credit and payments: API, integration, database, E2E, performance and CI/CD quality engineering.',
    'I am a Quality Engineering Lead with 5+ years of experience in test automation, test architecture, and quality engineering for business-critical systems.',
  ],
  opportunityText: [
    'Open to Senior QA opportunities in Germany and Europe',
    'I am interested in opportunities where I can combine hands-on engineering with technical leadership to improve software reliability, engineering effectiveness, and release confidence.',
  ],
  defaultOgImage: ['/og-card-v2.png', '/og-card-v2.png?v=20261128'],
};

export const historicalResumePath = '/resume/Aref_Saran_QA_Engineer.pdf';

export function resolveSiteSettings(stored) {
  const effective = { ...defaultSiteSettings, ...stored };
  for (const [field, previousValues] of Object.entries(previousDefaults)) {
    if (previousValues.includes(effective[field])) effective[field] = defaultSiteSettings[field];
  }
  effective.defaultOgImage ||= defaultSiteSettings.defaultOgImage;

  effective.cvUrl = safeHttpUrl(effective.cvUrl, { allowRelative: true });
  if (effective.cvUrl && URL.canParse(effective.cvUrl, 'https://arefsaran.ir')) {
    const url = new URL(effective.cvUrl, 'https://arefsaran.ir');
    if (['arefsaran.ir', 'www.arefsaran.ir'].includes(url.hostname) && url.pathname === historicalResumePath) {
      // The old download URL now points to the current web résumé.
      effective.cvUrl = '';
    }
  }
  return effective;
}

export async function getSiteSettings() {
  return resolveSiteSettings(await SiteSettings.findOne({ key: 'default' }).lean());
}
