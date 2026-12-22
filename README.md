# Arabic AI Search Visibility

**Open data, a repeatable test and a free checker for how AI search tools cite sources in Arabic, for Jordan, Saudi Arabia and the UAE.**

[العربية](README.ar.md) · [Read the study](https://markenity.com/en/insights/arabic-ai-search-citations-jordan-saudi-uae/) · Maintained by [Markenity](https://markenity.com/en/)

Most GEO (generative engine optimization) and AEO (answer engine optimization) tools are built for English sites. Arabic and bilingual sites have extra failure points: missing `dir="rtl"`, Arabic pages with English titles, broken Arabic and English `hreflang` pairs, and brand names that exist in only one script. This repository covers those gaps.

## What is inside

| Folder | Contents |
| --- | --- |
| [`data/`](data/) | Citation overlap figures from 45 Arabic AI search answers (15 per market), collected 7 December 2026 |
| [`methodology/`](methodology/repeatable-test.md) | The counting rules and a step by step test you can repeat for your own brand |
| [`templates/`](templates/) | 12 bilingual buyer question templates and an answer ledger CSV |
| [`checklist/`](checklist/arabic-bilingual-readiness.md) | Arabic and bilingual readiness checklist for AI crawlers and answer engines |
| [`tools/`](tools/check-arabic-ai-readiness.mjs) | Zero-dependency Node.js checker for one URL |

## Key findings

On 7 December 2026 we asked the same 15 Arabic questions in each market through the OpenAI API with web search and an approximate country setting.

| Market | Cited hosts | In one answer | In two or more | Share repeated |
| --- | ---: | ---: | ---: | ---: |
| Jordan | 53 | 42 | 11 | 21% |
| Saudi Arabia | 64 | 58 | 6 | 9% |
| UAE | 66 | 59 | 7 | 11% |

- **Citations are scattered.** In the Saudi sample, 58 of 64 cited sites appeared in only one answer. Watching a single question misses most of the sources buyers see.
- **A few sources repeat.** qodra.ai appeared in 5 of 15 Jordan answers; stc.com.sa in 3 of 15 Saudi answers.
- **Our own baseline was zero.** Markenity was not mentioned or cited in any of the 45 answers. We publish that so later runs can be compared honestly.

Limits: one provider, one day, 15 questions per market. API answers are not identical to consumer chat apps. Details in [`data/README.md`](data/README.md).

## Check a page in 10 seconds

Requires Node.js 18 or newer. No install, no dependencies.

```bash
git clone https://github.com/markenity/arabic-ai-search-visibility.git
cd arabic-ai-search-visibility
node tools/check-arabic-ai-readiness.mjs https://example.com/ar/
```

Add `--json` for machine-readable output. The exit code is 1 when any check fails, so it can run in CI.

It checks:

- `robots.txt` rules for 13 AI and search crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Googlebot, Bingbot, Applebot-Extended, CCBot), using RFC 9309 longest-match rules
- `/llms.txt` presence (optional; Google Search ignores it)
- `lang` and `dir="rtl"`, Arabic title and meta description on Arabic pages
- canonical, `hreflang` languages, self reference, `x-default`, and that each alternate links back
- Organization schema: brand name in both Arabic and Latin script, `sameAs` profiles, address or area served

Sample output for an Arabic home page:

```text
PASS  robots.txt AI crawlers        All 13 listed agents allowed for this URL
PASS  html dir                      dir="rtl"
PASS  hreflang return link (en)     Links back to this page
PASS  Arabic and Latin brand names  Markenity | ماركنيتي
```

Readiness is not visibility. To measure whether AI answers actually mention you, use the [repeatable test](methodology/repeatable-test.md) and the [answer ledger](templates/answer-ledger.csv).

Run the tests with `npm test`.

## Related open source

For broad, language-neutral audits, these MIT-licensed projects go further than this checker:

- [GEO Optimizer](https://github.com/Auriti-Labs/geo-optimizer-skill): full GEO audit CLI, can generate `robots.txt` and `llms.txt`
- [LLMScout](https://github.com/RudrenduPaul/LLMScout): zero-dependency GEO and AEO checks

Curated lists: [awesome-geo](https://github.com/deeflect/awesome-geo), [awesome-generative-engine-optimization](https://github.com/amplifying-ai/awesome-generative-engine-optimization), [awesome-open-geo](https://github.com/cloudapp-dev/awesome-open-geo).

## About Markenity

[Markenity](https://markenity.com/en/) is an Amman-based company, founded in 2021, that helps B2B companies in Jordan, Saudi Arabia and the UAE with marketing, websites, custom software and AI automation.

- [SEO and AI search visibility](https://markenity.com/en/services/seo-ai-search-visibility/)
- [Arabic and English website SEO checklist](https://markenity.com/en/insights/arabic-english-website-seo-checklist/)
- [AI search visibility reporting](https://markenity.com/en/insights/ai-search-visibility-reporting-roi/)
- [AI visibility tools for Arabic markets](https://markenity.com/en/insights/ai-visibility-tools-arabic-markets-api/)
- [Web design and development](https://markenity.com/en/services/web-design-development/)
- [AI solutions and automation](https://markenity.com/en/services/ai-solutions-automation/)

## Licence and citation

Code: [MIT](LICENSE). Data, method, checklist and templates: [CC BY 4.0](LICENSE-DATA.md). To cite, use [`CITATION.cff`](CITATION.cff) or: *Markenity (2026). Which sources appeared in 45 Arabic AI search answers? markenity.com.*

Issues and pull requests are welcome, especially results from your own repeat of the test.
