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

## Run log
- 2026-12-09 run 1: 0 posts published. Of 746 unused bank rows (T/C, KD<=29, vol>=50), nearly all are spelling or word-order variants of the 45 existing guides (folding, fat tyre, used, cheap, mountain, kits, cost, cargo), which the gate rejects. Three distinct topics remain: `e bike lighting` (110/KD6), `ebike screen` (110/KD8), `charger for e bike` (210/KD6, plus `48v ebike charger`, `battery charger ebike`). They are not written yet because the product pages for lights and the DiroDi charger have no specs (a guide would have to invent facts), and the Yakima LightMate is a car-rack light, not a bike light. Fill in specs first (or add products), then write them. The batch 3 queue in `batch3-keywords.js` (n 41-52) is all variants of existing posts: do not build it.
- Site check: sitemap 475 URLs, 83 sampled (all blog + 40 random) returned 200; no stale minimum-order or old delivery text in app, lib or components.
- 2026-12-13 run 2: 0 posts published. Bank re-pulled (730 rows, 715 T/C KD<=28 vol>=50): all spelling or word-order variants of the 75 existing guides (folding, fat tyre, mountain, kits, used, cheap, cargo, trike, step-through, cruiser, bike computer). `e bike lighting` overlaps the rear-light guide and only rear lights are stocked. `ebike screen` (110/KD8) maps to the three Bosch displays (Kiox 300, Kiox 500, Intuvia 100): Bosch pages confirm Kiox 300/500 are Smart System only, but the Intuvia 100 compatibility and the BHU3700 number are only on retailer listings, and compatibility is the buyer's main risk, so it is not written yet. Needs a Bosch compatibility source or owner OK to attribute retailer specs. Semrush not refreshed (no logged-in Semrush tab).
- 2026-12-15 run 3: 0 posts published. Bank re-pulled (730 rows). After removing spelling/word-order variants of the existing guides, 148 T/C rows (KD<=28, vol>=50) remain, almost all brand/navigational, misspellings, or terms already mapped (`ebike tyres`/`e bike tyres` sit in `lib/transactional-keywords.ts` and the parts page copy; `e bike accessories` in `lib/product-seo.ts`; `charger for e bike` covered by the charger guide). Unused but not written: `ebike pedals` (90/KD10), `controller e-bike` (90/KD7), `e bike parts` (210/KD6), `e bike brakes` (50): the listed parts are generic pedals/brakes, no e-bike controllers are stocked, so a guide would imply stock we do not hold or pad. `ebike screen` and `e bike lighting` blockers from run 2 unchanged. Semrush not refreshed (no logged-in Semrush tab).
- 2026-12-17 run 4: 0 posts published. Bank re-pulled (730 rows, unchanged) and the repo has no new commits since run 3 (no new products, no specs added), so the run 3 result stands: every remaining T/C row is a variant of an existing guide, brand/navigational, or needs stock or specs the site does not have (`ebike screen`, `e bike lighting`, `controller e-bike`, `ebike pedals`, `e bike parts`). Unblock by adding product specs or new stocked products (e-bike lights, Bosch display compatibility source, pedals/controllers), or by approving a fresh Semrush pull for new topic areas. Site check: sitemap 490 URLs, 41 sampled returned 200. Semrush not refreshed (no logged-in Semrush tab).
- 2026-12-19 run 5: 0 posts published. Bank re-pulled (730 rows, unchanged), repo clean with no new commits or products since run 4, so the run 4 result stands (every remaining T/C row is a variant of an existing guide, brand/navigational, or needs stock/specs the site lacks). Site check: sitemap 490 URLs, 40 sampled returned 200. Semrush not refreshed (no logged-in Semrush tab). Still needs the owner: a fresh Semrush pull for new topic areas, or new stocked products/specs (lights, Bosch display compatibility source, pedals, controllers).
- 2026-12-21 run 6: 0 posts published. Bank re-pulled (730 rows, unchanged), repo clean with no new commits, products or specs since run 5, so the run 5 result stands (every remaining T/C row is a variant of an existing guide, brand/navigational, or needs stock/specs the site lacks). Site check: sitemap 490 URLs, 40 sampled returned 200. Semrush not refreshed (no logged-in Semrush tab). Still needs the owner: a fresh Semrush pull for new topic areas, or new stocked products/specs (lights, Bosch display compatibility source, pedals, controllers).
- 2026-12-25 run 7: 0 posts published. Repo clean, no commits, products or specs since run 6 (only the run 6 log), so the run 6 result stands (every remaining T/C row is a variant of an existing guide, brand/navigational, or needs stock/specs the site lacks). Site check: sitemap 490 URLs, 40 sampled returned 200. Semrush not refreshed (no logged-in Semrush tab). Still needs the owner: a fresh Semrush pull for new topic areas, or new stocked products/specs (lights, Bosch display compatibility source, pedals, controllers).
