import { defaultSiteSettings } from '../config/site-settings.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { safeHttpUrl } from '../utils/url.js';

export { defaultSiteSettings };

const previousDefaults = {
  siteTitle: 'Aref Saran — Senior QA / Test Automation Engineer',
  defaultSeoDescription: 'Senior QA and Test Automation Engineer specializing in FinTech, credit and payments: API, integration, database, E2E, performance and CI/CD quality engineering.',
  opportunityText: 'Open to Senior QA opportunities in Germany and Europe',
  defaultOgImage: '/og-card-v2.png',
};

const previousResumePath = '/resume/Aref_Saran_QA_Engineer.pdf';

export function resolveSiteSettings(stored) {
  const effective = { ...defaultSiteSettings, ...stored };
  for (const [field, previousValue] of Object.entries(previousDefaults)) {
    if (effective[field] === previousValue) effective[field] = defaultSiteSettings[field];
  }
  effective.defaultOgImage ||= defaultSiteSettings.defaultOgImage;

  effective.cvUrl = safeHttpUrl(effective.cvUrl, { allowRelative: true });
  if (effective.cvUrl && URL.canParse(effective.cvUrl, 'https://arefsaran.ir')) {
    const url = new URL(effective.cvUrl, 'https://arefsaran.ir');
    if (['arefsaran.ir', 'www.arefsaran.ir'].includes(url.hostname) && url.pathname === previousResumePath) {
      // The historical PDF remains available by direct URL until a replacement is approved.
      effective.cvUrl = '';
    }
  }
  return effective;
}

export async function getSiteSettings() {
  return resolveSiteSettings(await SiteSettings.findOne({ key: 'default' }).lean());
}
