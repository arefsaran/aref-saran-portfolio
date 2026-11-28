import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { Admin } from '../src/models/Admin.js';
import { Article } from '../src/models/Article.js';
import { Project } from '../src/models/Project.js';
import { SiteSettings } from '../src/models/SiteSettings.js';

const externalMongoUri = process.env.TEST_MONGO_URI;
if (externalMongoUri) {
  const uri = new URL(externalMongoUri);
  if (uri.protocol !== 'mongodb:' || !['localhost', '127.0.0.1'].includes(uri.hostname)
    || uri.username || uri.password || !/^\/arefsaran_.*_e2e\d*$/.test(uri.pathname)) {
    throw new Error('TEST_MONGO_URI must point to a dedicated local e2e database.');
  }
}
const mongo = externalMongoUri ? null : await MongoMemoryServer.create();
const mongoUri = externalMongoUri || mongo.getUri();
const port = Number(process.env.TEST_PORT || 4173);
await mongoose.connect(mongoUri);
await Admin.create({ email: 'admin@example.com', passwordHash: await bcrypt.hash('testing-password-123', 10) });
await Article.create({ title: 'Published Engineering Note', slug: 'published-engineering-note', excerpt: 'A safe public article used by browser tests.', body: '# Public article\n\nBusiness state matters.', status: 'published', publishedAt: new Date(), tags: ['API Testing'], series: 'Test Engineering Notes' });

await SiteSettings.create({
  siteTitle: 'Aref Saran — Senior QA / Test Automation Engineer',
  defaultSeoDescription: 'Senior QA and Test Automation Engineer specializing in FinTech, credit and payments: API, integration, database, E2E, performance and CI/CD quality engineering.',
  cvUrl: '/resume/Aref_Saran_QA_Engineer.pdf',
  opportunityText: 'Open to Senior QA opportunities in Germany and Europe',
  defaultOgImage: '/og-card-v2.png',
});
await Project.create([
  { name: 'AI-assisted QA engineering agent', slug: 'qa-agent-legacy', summary: 'Previously saved project copy.', status: 'active' },
  { name: 'Test Harness', slug: 'test-harness', summary: 'A separate CMS-managed project.', status: 'experimental' },
  { name: 'Retired Harness', slug: 'retired-harness', summary: 'An archived project.', status: 'archived' },
]);

const app = createApp({ mode: 'test', port, baseUrl: `http://127.0.0.1:${port}`, mongoUri, sessionSecret: 'test-session-secret-that-is-long-enough', trustProxy: false, uploadDir: './uploads-test' });
const server = app.listen(port, '127.0.0.1', () => console.log('E2E server ready'));

const stop = async () => {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongo?.stop();
  process.exit(0);
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
