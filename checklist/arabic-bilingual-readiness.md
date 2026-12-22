# Arabic and bilingual site readiness for AI search

Technical basics that help AI crawlers and search engines read, attribute and cite an Arabic or Arabic and English site. Passing them does not guarantee citations. The checker in `tools/` tests the items marked (auto).

## Access

- [ ] (auto) `robots.txt` allows the AI crawlers you want: GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Bingbot and others.
- [ ] CDN or firewall bot rules do not silently block those crawlers. `robots.txt` cannot show this; check your CDN settings.
- [ ] Main content is in the HTML, not only rendered by JavaScript after load.
- [ ] (auto) Optional: `/llms.txt` lists your key pages in plain text.

## Language

- [ ] (auto) `<html lang="ar" dir="rtl">` on Arabic pages and `lang="en"` on English pages.
- [ ] (auto) Arabic pages have an Arabic `<title>` and meta description, not English copies.
- [ ] Arabic URLs are readable (Arabic slugs or clear transliteration), and the same page is not served at several URLs.
- [ ] Arabic text is real text, not text inside images.

## Pairs

- [ ] (auto) Each Arabic page and its English equivalent link to each other with `hreflang`, and each lists itself.
- [ ] (auto) Every `hreflang` target returns 200 and links back.
- [ ] (auto) One canonical URL per page, pointing to itself on each language edition.

## Entity

- [ ] (auto) Organization schema carries the brand name in Latin and Arabic script (`name` plus `alternateName`).
- [ ] (auto) `sameAs` lists the company's real profiles (LinkedIn, directories, GitHub).
- [ ] (auto) `address` or `areaServed` states where the company works.
- [ ] The Arabic brand spelling is identical on the site, directories and social profiles.

## Content that gets cited

- [ ] Each important buyer question has one page that answers it directly in the first paragraph, in Arabic.
- [ ] Figures carry a date, a source and a sample size.
- [ ] Local specifics (country rules, currency, Arabic language support) are stated, not implied.
