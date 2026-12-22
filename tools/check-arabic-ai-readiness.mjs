#!/usr/bin/env node
// Arabic and bilingual AI search readiness check.
// Zero dependencies. Node 18 or newer (uses the built-in fetch).
// Usage: node tools/check-arabic-ai-readiness.mjs https://example.com/ar/ [--json]
// Maintained by Markenity (https://markenity.com). MIT licence.

import {pathToFileURL} from 'node:url';

export const AI_AGENTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Googlebot', 'Bingbot',
  'Applebot-Extended', 'CCBot',
];

const UA = 'arabic-ai-readiness-check/1.0 (+https://github.com/markenity/arabic-ai-search-visibility)';
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ORG_TYPES = new Set(['Organization', 'Corporation', 'LocalBusiness', 'ProfessionalService', 'OnlineBusiness', 'NGO', 'EducationalOrganization', 'GovernmentOrganization']);

export function hasArabic(text) {
  return ARABIC.test(String(text || ''));
}

// robots.txt: returns [{agents:[lowercase], rules:[{allow:boolean, path}]}]
export function parseRobots(text) {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (key === 'user-agent') {
      if (!current || !lastWasAgent) {
        current = {agents: [], rules: []};
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if (key === 'allow' || key === 'disallow') {
      if (current) current.rules.push({allow: key === 'allow', path: value});
      lastWasAgent = false;
    } else {
      lastWasAgent = false;
    }
  }
  return groups;
}

function ruleMatches(rulePath, path) {
  if (rulePath === '') return false;
  const anchored = rulePath.endsWith('$');
  const body = anchored ? rulePath.slice(0, -1) : rulePath;
  const pattern = body.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp('^' + pattern + (anchored ? '$' : '')).test(path);
}

// Longest matching rule wins; Allow wins a tie (RFC 9309).
export function isAllowed(groups, agent, path = '/') {
  const name = agent.toLowerCase();
  let group = groups.filter(g => g.agents.includes(name));
  if (!group.length) group = groups.filter(g => g.agents.includes('*'));
  if (!group.length) return {allowed: true, matchedGroup: 'none'};
  const rules = group.flatMap(g => g.rules);
  let best = null;
  for (const r of rules) {
    if (!ruleMatches(r.path, path)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return {allowed: best ? best.allow : true, matchedGroup: group[0].agents.join(',')};
}

function attr(tag, name) {
  const m = tag.match(new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
}

export function extractPage(html, baseUrl) {
  const htmlTag = (html.match(/<html\b[^>]*>/i) || [''])[0];
  const title = ((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
  const links = html.match(/<link\b[^>]*>/gi) || [];
  const alternates = [];
  let canonical = null;
  for (const tag of links) {
    const rel = (attr(tag, 'rel') || '').toLowerCase();
    const href = attr(tag, 'href');
    if (!href) continue;
    let abs;
    try { abs = new URL(href, baseUrl).href; } catch { continue; }
    if (rel.split(/\s+/).includes('canonical')) canonical = abs;
    const hreflang = attr(tag, 'hreflang');
    if (rel.split(/\s+/).includes('alternate') && hreflang) alternates.push({hreflang: hreflang.toLowerCase(), href: abs});
  }
  const metaDesc = (html.match(/<meta\b[^>]*name\s*=\s*["']description["'][^>]*>/i) || [''])[0];
  const jsonld = [];
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { jsonld.push(JSON.parse(m[1])); } catch { jsonld.push({__invalid: true}); }
  }
  return {
    lang: attr(htmlTag, 'lang'),
    dir: attr(htmlTag, 'dir'),
    title,
    description: attr(metaDesc, 'content'),
    canonical,
    alternates,
    jsonld,
  };
}

function flattenNodes(data, out = []) {
  if (Array.isArray(data)) { data.forEach(d => flattenNodes(d, out)); return out; }
  if (data && typeof data === 'object') {
    out.push(data);
    if (data['@graph']) flattenNodes(data['@graph'], out);
  }
  return out;
}

export function findOrganization(jsonld) {
  const nodes = flattenNodes(jsonld);
  return nodes.find(n => [].concat(n['@type'] || []).some(t => ORG_TYPES.has(t))) || null;
}

export function normalizeUrl(u) {
  try {
    const x = new URL(u);
    return (x.protocol + '//' + x.host.toLowerCase() + decodeURI(x.pathname) + x.search).replace(/\/$/, '');
  } catch { return String(u); }
}

async function get(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {headers: {'user-agent': UA, accept: 'text/html,text/plain,*/*'}, redirect: 'follow', signal: ctrl.signal});
    const text = await res.text();
    return {status: res.status, url: res.url, type: res.headers.get('content-type') || '', text};
  } catch (e) {
    return {status: 0, url, type: '', text: '', error: e.name === 'AbortError' ? 'timeout' : e.message};
  } finally { clearTimeout(t); }
}

export async function check(target) {
  const results = [];
  const add = (status, check, detail) => results.push({status, check, detail});
  const page = await get(target);
  if (page.status !== 200) {
    const hint = [401, 403, 429].includes(page.status) ? '. The server refused this checker; it may also refuse AI crawlers. Check your CDN bot rules.' : '';
    add('FAIL', 'Page fetch', `HTTP ${page.status || page.error}${hint}`);
    return {target, results};
  }
  const origin = new URL(page.url).origin;
  const path = new URL(page.url).pathname + new URL(page.url).search;
  const info = extractPage(page.text, page.url);

  // 1. Crawler access
  const robots = await get(origin + '/robots.txt');
  if (robots.status === 200) {
    const groups = parseRobots(robots.text);
    const blocked = AI_AGENTS.filter(a => !isAllowed(groups, a, path).allowed);
    add(blocked.length ? 'WARN' : 'PASS', 'robots.txt AI crawlers', blocked.length ? `Blocked for this URL: ${blocked.join(', ')}` : `All ${AI_AGENTS.length} listed agents allowed for this URL`);
  } else {
    add('INFO', 'robots.txt AI crawlers', `robots.txt returned HTTP ${robots.status || robots.error}; crawlers treat a missing file as allowed`);
  }
  add('INFO', 'CDN or firewall', 'robots.txt does not show bot blocking at the CDN or firewall. Check your CDN bot settings separately.');

  // 2. llms.txt
  const llms = await get(origin + '/llms.txt');
  add(llms.status === 200 && /text\/(plain|markdown)/i.test(llms.type) ? 'PASS' : 'INFO', 'llms.txt', llms.status === 200 ? `Found (${llms.type || 'no content type'})` : `HTTP ${llms.status || llms.error}. Optional: Google Search ignores it; some AI tools read it.`);

  // 3. Language signals
  const arabicPage = (info.lang || '').toLowerCase().startsWith('ar');
  add(info.lang ? 'PASS' : 'FAIL', 'html lang', info.lang ? `lang="${info.lang}"` : 'Missing lang attribute on <html>');
  if (arabicPage) add(info.dir === 'rtl' ? 'PASS' : 'WARN', 'html dir', info.dir ? `dir="${info.dir}"` : 'Arabic page without dir="rtl"');
  if (arabicPage) {
    add(hasArabic(info.title) ? 'PASS' : 'WARN', 'Arabic title', info.title ? info.title : 'Missing <title>');
    add(hasArabic(info.description) ? 'PASS' : 'WARN', 'Arabic meta description', !info.description ? 'Missing' : hasArabic(info.description) ? 'Present in Arabic' : 'Present but not in Arabic');
  }

  // 4. Canonical and hreflang
  if (!info.canonical) add('WARN', 'Canonical', 'No rel="canonical"');
  else add(normalizeUrl(info.canonical) === normalizeUrl(page.url) ? 'PASS' : 'WARN', 'Canonical', info.canonical);

  const langs = [...new Set(info.alternates.map(a => a.hreflang))];
  if (!info.alternates.length) {
    add('WARN', 'hreflang', 'No hreflang alternates. Bilingual sites should link each Arabic and English pair.');
  } else {
    const hasAr = langs.some(l => l.startsWith('ar'));
    const hasEn = langs.some(l => l.startsWith('en'));
    const self = info.alternates.some(a => normalizeUrl(a.href) === normalizeUrl(page.url));
    add(hasAr && hasEn ? 'PASS' : 'WARN', 'hreflang languages', langs.join(', '));
    add(self ? 'PASS' : 'WARN', 'hreflang self reference', self ? 'Page lists itself' : 'Page does not list itself among its alternates');
    add(langs.includes('x-default') ? 'PASS' : 'INFO', 'hreflang x-default', langs.includes('x-default') ? 'Present' : 'Not set (optional)');
    const others = info.alternates.filter(a => a.hreflang !== 'x-default' && normalizeUrl(a.href) !== normalizeUrl(page.url)).slice(0, 4);
    for (const alt of others) {
      const r = await get(alt.href);
      if (r.status !== 200) { add('FAIL', `hreflang return link (${alt.hreflang})`, `${alt.href} returned HTTP ${r.status || r.error}`); continue; }
      const back = extractPage(r.text, r.url).alternates.some(a => normalizeUrl(a.href) === normalizeUrl(page.url));
      add(back ? 'PASS' : 'FAIL', `hreflang return link (${alt.hreflang})`, back ? 'Links back to this page' : `${alt.href} does not link back`);
    }
  }

  // 5. Entity data
  if (info.jsonld.some(j => j.__invalid)) add('FAIL', 'JSON-LD', 'A JSON-LD block does not parse');
  const org = findOrganization(info.jsonld);
  if (!org) {
    add('WARN', 'Organization schema', 'No Organization (or subtype) found on this page');
  } else {
    const names = [].concat(org.name || [], org.alternateName || []).map(String);
    add('PASS', 'Organization schema', `${[].concat(org['@type']).join('/')}: ${names[0] || '(no name)'}`);
    add(names.some(hasArabic) && names.some(n => !hasArabic(n)) ? 'PASS' : 'WARN', 'Arabic and Latin brand names', names.length ? names.join(' | ') : 'No name or alternateName');
    const sameAs = [].concat(org.sameAs || []);
    add(sameAs.length >= 3 ? 'PASS' : 'WARN', 'sameAs profiles', `${sameAs.length} profile link(s)`);
    add(org.address || org.areaServed ? 'PASS' : 'INFO', 'Location or area served', org.address ? 'address present' : org.areaServed ? 'areaServed present' : 'Neither address nor areaServed');
  }
  return {target: page.url, results};
}

function print(report) {
  console.log(`\nArabic AI search readiness: ${report.target}\n`);
  const w = Math.max(...report.results.map(r => r.check.length));
  for (const r of report.results) console.log(`${r.status.padEnd(5)} ${r.check.padEnd(w)}  ${r.detail}`);
  const c = s => report.results.filter(r => r.status === s).length;
  console.log(`\n${c('PASS')} pass, ${c('WARN')} warn, ${c('FAIL')} fail, ${c('INFO')} info`);
  console.log('Readiness is not visibility. Measure real answers with the ledger in templates/answer-ledger.csv.\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2);
  const target = args.find(a => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: node tools/check-arabic-ai-readiness.mjs <url> [--json]');
    process.exitCode = 2;
  } else {
    const report = await check(target);
    if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
    else print(report);
    process.exitCode = report.results.some(r => r.status === 'FAIL') ? 1 : 0;
  }
}
