import mongoose from 'mongoose';
import { defaultSiteSettings } from '../config/site-settings.js';

const siteSettingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'default' },
  siteTitle: { type: String, default: defaultSiteSettings.siteTitle },
  defaultSeoDescription: { type: String, default: defaultSiteSettings.defaultSeoDescription },
  authorName: { type: String, default: defaultSiteSettings.authorName },
  publicEmail: { type: String, default: defaultSiteSettings.publicEmail },
  githubUrl: { type: String, default: defaultSiteSettings.githubUrl },
  linkedinUrl: { type: String, default: defaultSiteSettings.linkedinUrl },
  youtubeUrl: { type: String, default: defaultSiteSettings.youtubeUrl },
  cvUrl: { type: String, default: defaultSiteSettings.cvUrl },
  learningGermanUrl: { type: String, default: defaultSiteSettings.learningGermanUrl },
  opportunityText: { type: String, default: defaultSiteSettings.opportunityText },
  defaultOgImage: { type: String, default: defaultSiteSettings.defaultOgImage },
}, { timestamps: true });

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
