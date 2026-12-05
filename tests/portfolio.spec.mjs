import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

import { resume } from '../src/config/resume.js';

const headline = 'Quality Engineering | Test Architecture & Automation | Quality Strategy | Engineering Enablement';
const digitalResumePages = [
  ['/', headline],
  ['/experience', 'Experience'],
  ['/expertise', 'Expertise'],
  ['/about', 'About Aref Saran'],
  ['/projects', 'Quality engineering projects'],
  ['/contact', 'Contact'],
];

for (const [layout, width] of [['desktop', 1440], ['mobile', 375]]) {
  test(`LinkedIn résumé renders on ${layout}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const runtimeErrors = [];
    page.on('pageerror', (error) => runtimeErrors.push(error.message));

    for (const [path, heading] of digitalResumePages) {
      const response = await page.goto(path);
      expect(response.ok(), path).toBeTruthy();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('main')).not.toContainText(/(?:QA Engineering Chapter|Quality Engineering) Lead\b/i);
      await expect(page.locator('main a[download]')).toHaveCount(0);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', await page.title());
      await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', await page.title());
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description).toBeTruthy();
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description);
      await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute('content', description);
      const imageUrl = new URL('/og-card-v2.png?v=20261205', page.url()).href;
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', imageUrl);
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', imageUrl);

      if (path === '/') {
        await expect(page).toHaveTitle(`Aref Saran — ${headline}`);
        await expect(page.getByRole('heading', { name: 'Senior Quality Assurance Engineer', exact: true })).toBeVisible();
        const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph']
          .find((entity) => entity['@type'] === 'Person');
        expect(person.jobTitle).toBe('Senior Quality Assurance Engineer');
        expect(person.worksFor.name).toBe('Azkivam | ازکی‌وام');
        expect(person.knowsAbout).toEqual(resume.coreAreas);
        const preview = page.locator('.experience-preview li');
        await expect(preview).toHaveCount(3);
        for (const [index, job] of resume.experience.entries()) {
          await expect(preview.nth(index).locator('strong')).toHaveText(job.employer);
          await expect(preview.nth(index).locator('p')).toHaveText([job.title, `${job.location} · ${job.workArrangement}`]);
          await expect(preview.nth(index).locator('span')).toHaveText(`${job.dates} · ${job.employmentType}`);
        }
        await expect(page.getByRole('link', { name: 'View experience' })).toHaveAttribute('href', '/experience');
        await expect(page.getByRole('link', { name: resume.project.name })).toHaveAttribute('href', `/projects#${resume.project.slug}`);
      } else if (path === '/experience') {
        const cards = page.locator('.career-list article');
        await expect(cards.locator('h2')).toHaveText([
          'Senior Quality Assurance Engineer', 'Software Test Engineer', 'Software Test Engineer',
        ]);
        await expect(cards.locator('.eyebrow')).toHaveText([
          'Jun 2026 – Present · Full-time', 'Dec 2023 – Jun 2026 · Full-time', 'Oct 2021 – Oct 2023 · Part-time',
        ]);
        for (const [index, job] of resume.experience.entries()) {
          const card = cards.nth(index);
          await expect(card.locator('.role')).toHaveText(job.employer);
          await expect(card.getByText(`${job.location} · ${job.workArrangement}`, { exact: true })).toBeVisible();
          await expect(card.locator('.career-description > p')).toHaveText(job.paragraphs);
          const bullets = card.locator('.career-description li');
          await expect(bullets).toHaveCount(job.bullets.length);
          if (job.bullets.length) await expect(bullets).toHaveText(job.bullets);
        }
      } else if (path === '/about') {
        await expect(page.getByText('Tehran, Tehran Province, Iran', { exact: true })).toBeVisible();
        await expect(page.locator('.about-copy > p')).toHaveText(resume.about);
        await expect(page.getByRole('region', { name: 'Core areas' }).locator('p')).toHaveText(resume.coreAreas.join(' · '));
        const education = page.getByRole('region', { name: 'Education' });
        await expect(education.locator('h3')).toHaveText(['Lorestan University']);
        await expect(education.locator('p')).toHaveText(["Bachelor's degree, Computer Software Engineering", 'Oct 2017 – Feb 2022']);
      } else if (path === '/expertise') {
        const skills = page.locator('.expertise-groups li');
        await expect(skills).toHaveCount(39);
        const expected = resume.skillGroups.flatMap((group) => group.skills);
        expect(new Set(expected).size).toBe(39);
        await expect(skills).toHaveText(expected);
      } else if (path === '/projects') {
        await expect(page.getByRole('heading', { name: resume.project.name, exact: true })).toHaveCount(1);
        const project = page.locator(`#${resume.project.slug}`);
        await expect(project.locator('p')).toHaveText(['Jun 2026 – Present', 'Associated with Azkivam | ازکی‌وام', resume.project.summary]);
        await expect(project.locator('#qa-agent-legacy')).toHaveCount(1);
        await expect(page.getByRole('heading', { name: 'Test Harness', exact: true })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Retired Harness', exact: true })).toHaveCount(0);
      } else {
        await expect(page.locator('main').getByText(resume.about.at(-1), { exact: true })).toBeVisible();
        await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:arefsaran@gmail.com');
        await expect(page.locator('main').getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://linkedin.com/in/arefsaran');
      }
    }

    const socialCard = await page.request.get('/og-card-v2.png?v=20261205');
    expect(socialCard.ok()).toBeTruthy();
    expect(socialCard.headers()['content-type']).toContain('image/png');
    const image = await socialCard.body();
    expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(runtimeErrors).toEqual([]);
  });
}

test('writing aliases preserve article URLs', async ({ page }) => {
  const response = await page.request.get('/writing/published-engineering-note', { maxRedirects: 0 });
  expect(response.status()).toBe(301);
  expect(response.headers().location).toBe('/articles/published-engineering-note');
});

test('published article is server-rendered and discoverable', async ({ page }) => {
  await page.goto('/articles');
  await expect(page.getByRole('link', { name: 'Published Engineering Note' })).toBeVisible();
  await page.getByRole('link', { name: 'Published Engineering Note' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Published Engineering Note' })).toBeVisible();
  await expect(page.getByText('Business state matters.')).toBeVisible();
});

test('RSS and sitemap expose canonical writing routes', async ({ request }) => {
  const rss = await request.get('/rss.xml');
  expect(rss.ok()).toBeTruthy();
  expect(await rss.text()).toContain('/articles/published-engineering-note');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain('/articles/published-engineering-note');
});

test('the retired PDF URL redirects to the current web résumé', async ({ request }) => {
  const response = await request.get('/resume/Aref_Saran_QA_Engineer.pdf', { maxRedirects: 0 });
  expect(response.status()).toBe(302);
  expect(response.headers().location).toBe('/experience');
});

test('public content has no automatically detectable WCAG A/AA violations', async ({ page }) => {
  await page.goto('/articles/published-engineering-note');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
});

test('public pages do not horizontally overflow common widths', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const pages = [...digitalResumePages.map(([path]) => path), '/articles',
      '/articles/long-engineering-note', '/articles/raw-html-table-note', '/case-studies', '/videos', '/missing-page', '/articles/%C0'];
    for (const path of pages) {
      await page.goto(path);
      const widths = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      expect(widths.scroll, `${path} at ${width}px`).toBeLessThanOrEqual(widths.client + 1);
    }
  }
});

test('mobile presentation loads its visual system and exposes navigation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('.hero-portrait img')).toBeVisible();
  const background = await page.locator('body').evaluate((element) => element.ownerDocument.defaultView.getComputedStyle(element).backgroundColor);
  expect(background).toBe('rgb(25, 25, 27)');
  const menu = page.getByRole('button', { name: 'Menu' });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  const navigation = page.getByRole('navigation', { name: 'Primary navigation' });
  await expect(navigation.getByRole('link', { name: 'Experience' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(navigation.getByRole('link', { name: 'Home', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation).toBeHidden();
});

test('long articles preserve readable content, table semantics and navigation on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/articles/long-engineering-note');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/asynchronous payment callbacks, retries, and reconciliation/);
  const code = page.locator('.article-body pre');
  await expect(code).toContainText('correlatePaymentEventsAcrossProvidersAndInternalTransactionRecords');
  await code.focus();
  await expect(code).toBeFocused();
  expect(await code.evaluate((block) => block.scrollWidth > block.clientWidth)).toBe(true);
  const tableRegion = page.getByRole('region', { name: 'Article table' });
  await tableRegion.focus();
  await expect(tableRegion).toBeFocused();
  await expect(tableRegion.getByRole('columnheader', { name: 'Independent evidence' })).toBeVisible();
  await expect(page.getByText('The final state remains visible after the table.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Published Engineering Note' })).toHaveAttribute('href', '/articles/published-engineering-note');
  await expect(page.getByRole('link', { name: 'case study', exact: true })).toHaveAttribute('href', '/case-studies#fixture-payments-workflow');
  await expect(page.getByRole('link', { name: 'All articles' })).toHaveAttribute('href', '/articles');
});

test('raw HTML article tables scroll independently on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/articles/raw-html-table-note');

  const tableRegion = page.getByRole('region', { name: 'Article table' });
  await expect(tableRegion).toHaveCount(1);
  await expect(tableRegion.getByRole('columnheader', { name: 'Provider receipt' })).toBeVisible();
  await tableRegion.focus();
  await expect(tableRegion).toBeFocused();
  expect(await tableRegion.evaluate((region) => region.scrollWidth > region.clientWidth)).toBe(true);
  await tableRegion.evaluate((region) => { region.scrollLeft = 100; });
  expect(await tableRegion.evaluate((region) => region.scrollLeft)).toBeGreaterThan(0);

  const root = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(root.scroll).toBeLessThanOrEqual(root.client + 1);
  await expect(page.getByText('The article continues after the table.')).toBeVisible();
});
