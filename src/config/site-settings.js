import { resume } from './resume.js';

export const defaultSiteSettings = Object.freeze({
  siteTitle: `${resume.name} — ${resume.headline}`,
  defaultSeoDescription: resume.about[0],
  authorName: resume.name,
  publicEmail: 'arefsaran@gmail.com',
  githubUrl: 'https://github.com/arefsaran',
  linkedinUrl: 'https://linkedin.com/in/arefsaran',
  youtubeUrl: '',
  cvUrl: '',
  learningGermanUrl: 'https://learninggerman.ir',
  opportunityText: resume.about.at(-1),
  defaultOgImage: '/og-card-v2.png?v=20261128',
});
