# Repeatable Arabic AI answer test

A small, honest way to see which sources AI search tools cite when buyers ask in Arabic, and whether your company is among them. This is the method behind the [Markenity study](https://markenity.com/en/insights/arabic-ai-search-citations-jordan-saudi-uae/).

## 1. Fix the question set

- Write 10 to 20 questions buyers actually ask, in Arabic, per market. Start from `templates/buyer-questions.csv`.
- Use the same topics in every market so the markets can be compared.
- Freeze the wording. Changing a word changes the answer.

## 2. Record the setup with every answer

Date, market, country or location setting, language, provider, tool (for example web search), and the model name the provider returns. Without these, two runs cannot be compared.

## 3. Count citations, not impressions

- Keep only links attached to the answer. Leave out background or "related" sources.
- Lowercase the hostname and drop a leading `www.`. Keep other subdomains separate.
- Count a host once per answer, even if several of its pages appear.

## 4. Separate three outcomes

| Outcome | Meaning |
| --- | --- |
| Mentioned | The answer names your company |
| Recommended | The answer suggests your company for the task |
| Cited | The answer links to your site |

They move independently. A site can be cited for a definition without the company being recommended.

## 5. Read the claim behind each link

For every cited page, write the claim it supports. This tells you what kind of page earns citations for that question: a supplier list, a how-to, a price guide, a regulation page.

## 6. Change one thing, then repeat

Publish or fix one page that answers a question better than the cited sources. Record what changed and when. Rerun the same frozen questions later and compare. Keep referral sessions and qualified enquiries in a separate report: a citation is not a lead.

## Limits to state in any report

- Small samples cannot rank markets or prove a cause.
- API answers differ from what a person sees in a consumer chat app, and from day to day.
- Zero mentions is a baseline, not a diagnosis.
