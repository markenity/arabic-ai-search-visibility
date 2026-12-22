# Data dictionary

Source: [Which sources appeared in 45 Arabic AI search answers?](https://markenity.com/en/insights/arabic-ai-search-citations-jordan-saudi-uae/) (Markenity, published 19 December 2026). Arabic edition: [دراسة مصادر البحث بالعربية في الذكاء الاصطناعي](https://markenity.com/ar/مقالات/دراسة-مصادر-البحث-بالعربية-في-الذكاء-الاصطناعي/).

These files hold the aggregate figures published in the study. Raw answer text is not included.

## 2026-12-07-arabic-ai-citation-overlap.csv

| Column | Meaning |
| --- | --- |
| market | Market the question was written for |
| run_date | Date all answers were collected |
| language | Question language (`ar` = Arabic) |
| questions | Questions asked in that market (the same 15 topics in each market) |
| answers_with_citations | Answers that included at least one citation |
| cited_hosts | Distinct hostnames cited across the market's answers |
| hosts_in_one_answer | Hosts cited in exactly one answer |
| hosts_in_two_or_more | Hosts cited in two or more answers |
| share_in_two_or_more | hosts_in_two_or_more / cited_hosts, rounded to 3 places |
| provider, tool, model_recorded | What produced the answers |
| country_setting | Approximate user location sent with the request |

## 2026-12-07-notable-repeats.csv

The repeated hosts named in the study, plus the author's own zero baseline.

## Counting rules

- Only links attached to the answer count. Background sources are excluded.
- Hostnames are lowercased and a leading `www.` is removed. Other subdomains stay separate.
- A host counts once per answer, however many of its pages are cited.
- A citation is not a recommendation. Read the sentence the link supports before drawing a conclusion.

## Limits

One provider, one API tool, one day, 15 questions per market. The sample is too small to rank markets by competitiveness. API answers are not the same as what a person sees in a consumer chat app. Traffic and sales were not measured.

## Licence

Data in this folder: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit "Markenity, Arabic AI search study (2026)" with a link to the study.
