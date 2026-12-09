# SEO autopilot: indexing, blog posting, site checks

Owner instruction, 2026-12-09. Goal: high turnover.

## Schedule (Claude desktop app, runs while the app is open)
| Task | When | Job |
|---|---|---|
| `daily-indexing-requests` | daily, about 09:07 | Request priority URLs in Google Search Console and Bing |
| `ebikes-blog-10-posts` | every 2 days, about 13:00 | Publish up to 10 guides, queue them for indexing, check the site |

Paths below are relative to `C:\claude projects\e bikes for sale`.

## Keyword rules
- Source: unused keywords in the bank (`seo-strategy/preview-site`: `node cand-batch2.js json <out file>`).
- Transactional first, then commercial. KD 28 or lower, volume 50 or more, highest turnover value first.
- One keyword = one URL. The locked map is never edited (additions only; verify with `lock-map.js`).
- One post = 1 primary + up to 5 supporting. Set `focusKeyword` and `tags` so the keywords count as used next run.
- Refresh in Semrush when a logged-in Semrush tab is available (owner's Chrome only). If not, use bank values and say "not refreshed" in the report.

## Quality gate (a post that fails is not published)
- Distinct search intent from every existing page and post. A spelling or word-order variant of an existing topic is not a new post: strengthen the existing page instead.
- Stock honesty: never promise a product that is not listed. No competitor-brand, town-shop or non-stocked topics.
- Ten is the target, not a quota. If fewer distinct topics exist, publish fewer and report why. Never pad.
- About 1,500 words of original copy, one H1, useful H2s, 5 FAQs whose answers match their questions, no keyword stuffing.
- Facts (laws, standards, prices, delivery, warranty) checked against the site's own data or an authoritative source. Delivery rates come from `lib/shipping.ts`; there is no minimum order.
- Hero 1200x675 WebP, keyword filename, alt contains the primary, no watermark or seller logo.
- Links: to the matching sales page and products, 2 or more high-authority outbound, and inbound from the category via `lib/guide-links.ts`.

## Publish
1. Start from a clean tree and `git pull`. If there are uncommitted changes, stop and report.
2. Build with the batch 2 pipeline as the template (`plan2.js`, `build-blog-posts-2.js`, `build-blog-images-2.js`, `blog-src-2`).
3. Audit: `bash wave-check.sh "<path|heading>" ...` and a crawl of the new posts. Every check passes, no broken links, locked map verified.
4. Commit and push to `main` (the owner has approved this for these guides). Confirm each new URL returns 200 on the live site.

## Index (both engines, always)
- Add new URLs to the top of Pending in `seo-strategy/indexing/priority-urls.md` and the top of `seo-strategy/indexing/bing-remaining.txt`.
- Priority order: sales and product pages that changed, then new guides, then the rest.

## Site checks and fixes
- Each blog run: sitemap URLs return 200, no broken links, no duplicate titles, no stale claims (minimum order, old delivery fee), Search Console bell, Merchant Center account issues.
- Small safe fixes (broken link, typo, wrong or stale text, missing alt) may be fixed, audited, pushed and then reported.
- Report only, never change without the owner: prices, delivery rates, legal or business details, payment or checkout, root and config files, removing content, anything needing sign-in or verification.

## Open items (2026-12-09)
- Merchant Center: business details not verified, products hidden. Owner only.
- Confirm the legal name and address shown on the site are the registered ones.
