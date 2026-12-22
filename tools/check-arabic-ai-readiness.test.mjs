// Run: node --test tools/
import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRobots, isAllowed, extractPage, findOrganization, hasArabic, normalizeUrl} from './check-arabic-ai-readiness.mjs';

test('robots: specific group overrides the wildcard group', () => {
  const g = parseRobots('User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n');
  assert.equal(isAllowed(g, 'GPTBot', '/ar/').allowed, false);
  assert.equal(isAllowed(g, 'ClaudeBot', '/ar/').allowed, true);
});

test('robots: longest match wins and Allow wins a tie', () => {
  const g = parseRobots('User-agent: *\nDisallow: /private\nAllow: /private/public\n');
  assert.equal(isAllowed(g, 'PerplexityBot', '/private/x').allowed, false);
  assert.equal(isAllowed(g, 'PerplexityBot', '/private/public/page').allowed, true);
});

test('robots: grouped user agents and wildcards', () => {
  const g = parseRobots('User-agent: ClaudeBot\nUser-agent: CCBot\nDisallow: /*.pdf$\n');
  assert.equal(isAllowed(g, 'CCBot', '/file.pdf').allowed, false);
  assert.equal(isAllowed(g, 'CCBot', '/file.pdf?x=1').allowed, true);
  assert.equal(isAllowed(g, 'ClaudeBot', '/ar/').allowed, true);
});

test('robots: empty Disallow allows everything', () => {
  const g = parseRobots('User-agent: *\nDisallow:\n');
  assert.equal(isAllowed(g, 'GPTBot', '/').allowed, true);
});

test('page extraction: lang, dir, hreflang, canonical, JSON-LD', () => {
  const html = `<!doctype html><html lang="ar" dir="rtl"><head>
  <title>خدمات التسويق</title>
  <meta name="description" content="وصف عربي">
  <link rel="canonical" href="/ar/">
  <link rel="alternate" hreflang="ar" href="https://example.com/ar/">
  <link rel="alternate" hreflang="en" href="https://example.com/en/">
  <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebSite"},{"@type":"Organization","name":"Example","alternateName":"إكزامبل","sameAs":["a","b","c"]}]}</script>
  </head><body></body></html>`;
  const p = extractPage(html, 'https://example.com/ar/');
  assert.equal(p.lang, 'ar');
  assert.equal(p.dir, 'rtl');
  assert.equal(p.canonical, 'https://example.com/ar/');
  assert.deepEqual(p.alternates.map(a => a.hreflang), ['ar', 'en']);
  const org = findOrganization(p.jsonld);
  assert.equal(org.name, 'Example');
  assert.ok(hasArabic(org.alternateName));
  assert.ok(hasArabic(p.description));
});

test('invalid JSON-LD is flagged, not thrown', () => {
  const p = extractPage('<script type="application/ld+json">{oops</script>', 'https://example.com/');
  assert.equal(p.jsonld[0].__invalid, true);
});

test('URL normalisation decodes Arabic paths and trailing slash', () => {
  assert.equal(
    normalizeUrl('https://Example.com/ar/%D8%AE%D8%AF%D9%85%D8%A7%D8%AA/'),
    normalizeUrl('https://example.com/ar/خدمات'),
  );
});
