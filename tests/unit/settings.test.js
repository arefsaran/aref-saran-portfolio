import assert from 'node:assert/strict';
import test from 'node:test';
import { SiteSettings } from '../../src/models/SiteSettings.js';
import { defaultSiteSettings, resolveSiteSettings } from '../../src/services/settings.js';

test('fresh model and public fallback use the same settings defaults', () => {
  const model = new SiteSettings().toObject();
  assert.deepEqual(resolveSiteSettings(null), defaultSiteSettings);
  for (const [field, value] of Object.entries(defaultSiteSettings)) {
    assert.equal(model[field], value, field);
  }
});

test('previous résumé defaults resolve to the current values', () => {
  const resolved = resolveSiteSettings({
    siteTitle: 'Aref Saran — Senior QA / Test Automation Engineer',
    defaultSeoDescription: 'Senior QA and Test Automation Engineer specializing in FinTech, credit and payments: API, integration, database, E2E, performance and CI/CD quality engineering.',
    cvUrl: 'https://arefsaran.ir/resume/Aref_Saran_QA_Engineer.pdf?v=old',
    opportunityText: 'Open to Senior QA opportunities in Germany and Europe',
    defaultOgImage: '/og-card-v2.png',
  });
  assert.deepEqual(resolved, defaultSiteSettings);
});

test('stored lead profile defaults resolve to current non-lead defaults', () => {
  const resolved = resolveSiteSettings({
    siteTitle: 'Aref Saran — Quality Engineering Lead | Test Architecture & Automation | Quality Strategy | Engineering Enablement',
    defaultSeoDescription: 'I am a Quality Engineering Lead with 5+ years of experience in test automation, test architecture, and quality engineering for business-critical systems.',
    opportunityText: 'I am interested in opportunities where I can combine hands-on engineering with technical leadership to improve software reliability, engineering effectiveness, and release confidence.',
    defaultOgImage: '/og-card-v2.png?v=20261128',
  });
  assert.deepEqual(resolved, defaultSiteSettings);
});

test('saved custom résumé metadata, alternate CV, and unrelated settings are preserved', () => {
  const saved = {
    siteTitle: 'Custom title',
    defaultSeoDescription: 'Custom description',
    cvUrl: 'https://assets.example.com/resume/approved.pdf',
    opportunityText: 'Custom opportunity text',
    defaultOgImage: '/custom-card.png',
    publicEmail: 'custom@example.com',
    youtubeUrl: 'https://www.youtube.com/@example',
  };
  const resolved = resolveSiteSettings(saved);
  for (const [field, value] of Object.entries(saved)) {
    assert.equal(resolved[field], value, field);
  }
});
