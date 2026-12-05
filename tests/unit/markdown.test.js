import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown, estimateReadingTime } from '../../src/utils/markdown.js';

test('markdown renderer removes executable HTML and javascript URLs', () => {
  const html = renderMarkdown('# Safe\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1))');
  assert.match(html, /<h2>Safe<\/h2>/);
  assert.doesNotMatch(html, /<h1/i);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /javascript:/i);
});

test('reading time has a minimum of one minute', () => {
  assert.equal(estimateReadingTime('small article'), 1);
});

test('Markdown and raw HTML tables share one accessible scroll wrapper each', () => {
  const html = renderMarkdown([
    '| Markdown header |',
    '| --- |',
    '| Markdown cell |',
    '',
    '<div><TABLE style="width: 9999px" onclick="alert(1)"><tr><th scope="col">Raw header</th></tr><tr><td>Raw cell</td></tr></TABLE></div>',
    '',
    '\x60<table>\x60',
  ].join('\n'));
  assert.equal((html.match(/<div class="table-scroll" role="region" aria-label="Article table" tabindex="0"><table>/g) ?? []).length, 2);
  assert.equal((html.match(/<\/table><\/div>/g) ?? []).length, 2);
  assert.match(html, /<th scope="col">Raw header<\/th>/);
  assert.match(html, /<code>&lt;table&gt;<\/code>/);
  assert.doesNotMatch(html, /onclick|9999px/);
});
