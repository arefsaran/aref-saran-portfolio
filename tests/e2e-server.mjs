import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { Admin } from '../src/models/Admin.js';
import { Article } from '../src/models/Article.js';
import { CaseStudy } from '../src/models/CaseStudy.js';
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

const caseStudy = await CaseStudy.create({
  title: 'Release evidence for a payments workflow',
  slug: 'fixture-payments-workflow',
  summary: 'A synthetic case study used to review the public layout.',
  problem: 'Retries can obscure the final business state.',
  approach: 'Correlate the provider receipt and internal records.',
  result: 'Each relevant business event has an independent check.',
  status: 'published',
});
await Article.create({
  title: 'Designing reliable release evidence for asynchronous payment callbacks, retries, and reconciliation',
  slug: 'long-engineering-note',
  excerpt: 'A synthetic writing sample for reviewing long titles, links, code, and tables.',
  body: [
    '## Correlation and business state',
    '',
    'Read the [case study](/case-studies#fixture-payments-workflow) for context.',
    '',
    '```javascript',
    'const expectedBusinessState = correlatePaymentEventsAcrossProvidersAndInternalTransactionRecords(paymentEvents, providerReceipts, transactionHistory);',
    '```',
    '',
    '| Event | Expected state | Independent evidence | Outcome |',
    '| --- | --- | --- | --- |',
    '| Provider callback | Accepted | Provider receipt and correlated transaction | Continue processing |',
    '| Retry | Stable | Same correlation reference | Preserve the outcome |',
    '',
    'The final state remains visible after the table.',
  ].join('\n'),
  status: 'published',
  publishedAt: new Date('2026-01-01T00:00:00Z'),
  series: 'Test Engineering Notes',
  relatedCaseStudies: [caseStudy._id],
});

await Article.create({
  title: 'Raw HTML Table Note',
  slug: 'raw-html-table-note',
  excerpt: 'A synthetic article covering existing HTML-based tables.',
  body: [
    '<div><table><thead><tr><th scope="col">Provider receipt</th><th scope="col">Business state</th><th scope="col">Transaction history</th><th scope="col">Outcome</th></tr></thead>',
    '<tbody><tr><td>Verified receipt</td><td>Accepted</td><td>Correlated record</td><td>Continue</td></tr></tbody></table></div>',
    '',
    'The article continues after the table.',
  ].join('\n'),
  status: 'published',
  publishedAt: new Date('2025-01-01T00:00:00Z'),
});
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
