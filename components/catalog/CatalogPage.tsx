import React from 'react';
import Link from 'next/link';
import ProductImage from '@/components/ProductImage';
import BrandLogo from '@/components/BrandLogo';
import { brandLogoFor } from '@/lib/brand-logos';
import { ChevronRight, HelpCircle } from 'lucide-react';
import { CATALOG_IMAGES } from '@/lib/catalog-images';
import { RELATED_SEARCHES } from '@/lib/related-searches';
import { WAVE_COPY, type WaveSection } from '@/lib/wave-copy';
import { PRODUCTS } from '@/lib/data';
import type { Product } from '@/lib/types';
import {
  CATALOG,
  EBIKE_CATEGORY_IDS,
  LANDING_PATHS,
  SECTION_MATCH,
  SITE_URL,
  childrenOf,
  nodeById,
  siblingsOf,
  type CatalogNode,
} from '@/lib/catalog';
import ProductGrid from './ProductGrid';
import Pagination from './Pagination';
import { notFound } from 'next/navigation';
import { paginate, pageHref, PAGE_SIZE } from '@/lib/pagination';
import { guideLinksFor } from '@/lib/guide-links';

const W = 'https://en.wikipedia.org/wiki/';
// High-authority outbound references per e-bike category (key = category id; sub-styles inherit their parent's).
const FURTHER_READING: Record<string, { href: string; label: string }[]> = {
  hub: [{ href: `${W}Electric_bicycle`, label: 'Electric bicycle (Wikipedia)' }, { href: `${W}Pedelec`, label: 'Pedelec pedal assist explained (Wikipedia)' }],
  emtb: [{ href: `${W}Mountain_bike`, label: 'Mountain biking (Wikipedia)' }, { href: `${W}Electric_bicycle`, label: 'Electric bicycle (Wikipedia)' }],
  'fat-tyre': [{ href: `${W}Fatbike`, label: 'Fat bike (Wikipedia)' }, { href: `${W}Electric_bicycle`, label: 'Electric bicycle (Wikipedia)' }],
  folding: [{ href: `${W}Folding_bicycle`, label: 'Folding bicycle (Wikipedia)' }, { href: `${W}Electric_bicycle`, label: 'Electric bicycle (Wikipedia)' }],
  cargo: [{ href: `${W}Cargo_bike`, label: 'Cargo bike (Wikipedia)' }, { href: `${W}Electric_bicycle`, label: 'Electric bicycle (Wikipedia)' }],
  cruiser: [{ href: `${W}Electric_bicycle`, label: 'Electric bicycle (Wikipedia)' }, { href: `${W}Pedelec`, label: 'Pedelec (Wikipedia)' }],
  road: [{ href: `${W}Electric_bicycle`, label: 'Electric bicycle (Wikipedia)' }, { href: `${W}Pedelec`, label: 'Pedelec (Wikipedia)' }],
  commuter: [{ href: `${W}Electric_bicycle`, label: 'Electric bicycle (Wikipedia)' }, { href: `${W}Pedelec`, label: 'Pedelec (Wikipedia)' }],
};
const money = (n: number) => `$${n.toLocaleString('en-AU')}`;
// Every matching product is listed; the 9-per-page pagination replaces the old per-page product cap.
const productsFor = (n: CatalogNode): Product[] => PRODUCTS.filter(n.matches);
const fromPrice = (ps: Product[]) => (ps.length ? Math.min(...ps.map((p) => p.price)) : null);

function crumbs(n: CatalogNode): { name: string; path: string }[] {
  const home = { name: 'Home', path: '/' };
  if (n.id === 'sc-electric') return [home, { name: 'Scooters', path: '/scooters' }];
  if (n.id === 'sc-adults') return [home, { name: 'Scooters', path: '/scooters' }, { name: n.name, path: n.path }];
  if (n.id === 'hub') return [home, { name: 'E-Bikes', path: '/ebikes' }];
  if (n.path.startsWith('/brands/')) return [home, { name: 'Brands', path: '/brands' }, { name: n.name, path: n.path }];
  if (n.kind === 'landing') return [home, { name: n.name, path: n.path }];
  const out = [home, { name: 'E-Bikes', path: '/ebikes' }];
  if (n.kind === 'sub' && n.parent) {
    const p = nodeById(n.parent)!;
    out.push({ name: p.name, path: p.path });
  }
  out.push({ name: n.name, path: n.path });
  return out;
}

function buildJsonLd(n: CatalogNode, listed: Product[], offset = 0, total = listed.length, url = `${SITE_URL}${n.path}`) {
  const trail = crumbs(n);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}${n.path}#page`,
        url: `${SITE_URL}${n.path}`,
        name: n.h1,
        description: n.description,
        inLanguage: 'en-AU',
        isPartOf: { '@type': 'WebSite', name: 'e bikes for sale', url: SITE_URL },
        ...(listed.length ? { mainEntity: { '@id': `${SITE_URL}${n.path}#list` } } : {}),
      },
      ...(listed.length
        ? [
            {
              '@type': 'ItemList',
              '@id': `${SITE_URL}${n.path}#list`,
              numberOfItems: total,
              itemListElement: listed.map((p, i) => ({
                '@type': 'ListItem',
                position: offset + i + 1,
                url: `${SITE_URL}/product/${p.slug}`,
                name: p.name,
              })),
            },
          ]
        : []),
      {
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.name,
          item: `${SITE_URL}${c.path === '/' ? '/' : c.path}`,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: n.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };
}

/** How many products a catalogue page lists (the ebike hub lists every category's bikes). Used to pre-build ?page=N pages. */
export function ownProductCount(node: CatalogNode): number {
  return node.id === 'hub' ? EBIKE_CATEGORY_IDS.reduce((t, id) => t + productsFor(nodeById(id)!).length, 0) : productsFor(node).length;
}

export default function CatalogPage({ node, page = 1 }: { node: CatalogNode; page?: number }) {
  const isEbikeHub = node.id === 'hub';
  const kids = childrenOf(node);
  const siblings = siblingsOf(node);
  const categories = isEbikeHub ? EBIKE_CATEGORY_IDS.map((id) => nodeById(id)!) : [];

  // Products listed on this page (for ItemList + grid)
  const ownProducts = isEbikeHub ? categories.flatMap((c) => productsFor(c)) : productsFor(node);
  const sections = (node.sections || []).map((s) => ({ ...s, products: PRODUCTS.filter(SECTION_MATCH[s.id]) }));
  const listed = [...ownProducts, ...sections.flatMap((s) => s.products)];
  // 9 products per page; a page beyond the last one is a real 404
  const paged = paginate(ownProducts, page);
  if (ownProducts.length && page > paged.totalPages) notFound();
  const trail = crumbs(node);
  const jsonLd = buildJsonLd(node, paged.items, paged.from ? paged.from - 1 : 0, ownProducts.length);
  const startingPrice = fromPrice(listed);
  const banner = CATALOG_IMAGES[node.id];
  const isBrand = node.path.startsWith('/brands/');
  const reading = FURTHER_READING[node.id] ?? (node.parent ? FURTHER_READING[node.parent] : undefined);
  const relatedLinks = [...(node.links ?? []), ...guideLinksFor(node.path).filter((g) => !(node.links ?? []).some((l) => l.href === g.href))];

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mx-auto max-w-6xl px-4 pt-5 text-xs text-gray-500 sm:px-6">
        <ol className="flex flex-wrap items-center gap-1">
          {trail.map((c, i) => (
            <li key={c.path} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3" aria-hidden="true" />}
              {i < trail.length - 1 ? (
                <Link href={c.path} className="hover:text-[#2E6B4D] hover:underline">{c.name}</Link>
              ) : (
                <span aria-current="page" className="font-semibold text-gray-800">{c.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Hero */}
      <header className="mt-4 bg-gradient-to-br from-[#1E4733] via-[#2E6B4D] to-[#1E4733] text-white">
        <div className={`mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 ${banner || isBrand ? 'grid items-center gap-8 md:grid-cols-[1.4fr_1fr]' : ''}`}>
          <div>
            {isBrand && brandLogoFor(node.id) && (
              <div className="mb-4 inline-flex rounded-xl bg-white px-4 py-2.5 shadow-sm">
                <BrandLogo brand={node.id} height={40} priority />
              </div>
            )}
            <h1 className="max-w-4xl text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">{node.h1}</h1>
            <div className="mt-5 max-w-3xl space-y-3 text-base leading-relaxed text-emerald-50/95">
              {node.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {startingPrice !== null && (
              <p className="mt-5 text-sm font-bold text-emerald-100">
                {listed.length} {listed.length === 1 ? 'model' : 'models'} · from {money(startingPrice)}{listed.every((p) => ['emtb', 'folding', 'cruiser', 'fat-tyre', 'cargo', 'road', 'commuter'].includes(p.category)) ? ' · 250W · EN 15194' : ''}
              </p>
            )}
          </div>
          {(banner || isBrand) && (
            <div className="mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-3xl border border-white/20 bg-[#f8fafc] shadow-xl">
              <ProductImage
                src={banner?.src}
                focusKeyword={banner?.alt ?? node.keywords.primary}
                name={node.name}
                loading="eager"
                sizes="(min-width: 768px) 420px, 100vw"
                withContainer={false}
              />
            </div>
          )}
        </div>
      </header>

      {/* Category tiles (hub) / child + sibling links */}
      {isEbikeHub && (
        <section aria-labelledby="shop-by-category" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h2 id="shop-by-category" className="text-2xl font-black tracking-tight text-gray-900">Shop e-bikes by category</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {categories.map((c) => {
              const ps = productsFor(c);
              const fp = fromPrice(ps);
              return (
                <li key={c.id}>
                  <Link
                    href={c.path}
                    className="flex h-full min-h-24 flex-col justify-between rounded-2xl border border-gray-200 p-4 transition-colors hover:border-[#2E6B4D] hover:bg-emerald-50/40"
                  >
                    <span className="text-sm font-black text-gray-900">{c.name}</span>
                    <span className="mt-2 text-xs text-gray-500">
                      {ps.length} {ps.length === 1 ? 'model' : 'models'}{fp !== null ? ` · from ${money(fp)}` : ''}
                    </span>
                  </Link>
                  {ps.length > PAGE_SIZE && (
                    <Link href={pageHref(c.path, 2)} className="mt-1 inline-block px-1 text-xs font-bold text-[#2E6B4D] hover:underline">
                      More {c.name.toLowerCase()} models (page 2)
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {isEbikeHub && (
        <nav aria-label="More ways to shop" className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-500">More ways to shop</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {CATALOG.filter((c) => LANDING_PATHS.includes(c.path) || c.id === 'kids-ebikes').map((c) => (
              <li key={c.id}>
                <Link href={c.path} className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-white px-4 text-sm font-bold text-gray-800 hover:border-[#2E6B4D] hover:text-[#2E6B4D]">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {!isEbikeHub && kids.length > 0 && (
        <nav aria-label={`${node.name} subcategories`} className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-500">Shop by style</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {kids.map((k) => (
              <li key={k.id}>
                <Link href={k.path} className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-white px-4 text-sm font-bold text-gray-800 hover:border-[#2E6B4D] hover:text-[#2E6B4D]">
                  {k.name}
                </Link>
              </li>
            ))}
            {kids.filter((k) => productsFor(k).length > PAGE_SIZE).map((k) => (
              <li key={`more-${k.id}`}>
                <Link href={pageHref(k.path, 2)} className="inline-flex min-h-11 items-center rounded-full border border-emerald-300 bg-emerald-50 px-4 text-sm font-bold text-[#2E6B4D] hover:bg-emerald-100">
                  More {k.name.toLowerCase()} models
                </Link>
              </li>
            ))}
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.anchor}`} className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-white px-4 text-sm font-bold text-gray-800 hover:border-[#2E6B4D] hover:text-[#2E6B4D]">
                  {s.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Products */}
      {(
        <section aria-labelledby="products-heading" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <h2 id="products-heading" className="text-2xl font-black tracking-tight text-gray-900">
            {isEbikeHub ? 'All e-bikes for sale' : node.productsHeading || 'Shop the range'}
          </h2>
          {paged.totalPages > 1 && (
            <p className="mt-1 text-sm text-gray-600">Showing {paged.from} to {paged.to} of {paged.total} products (page {paged.page} of {paged.totalPages})</p>
          )}
          <div className="mt-5">
            {ownProducts.length ? (
              <>
                <ProductGrid products={paged.items} />
                <Pagination path={node.path} page={paged.page} totalPages={paged.totalPages} />
              </>
            ) : (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
                <h3 className="text-lg font-black text-gray-900">Ask about availability</h3>
                <p className="mt-1 max-w-2xl text-gray-700">Stock for this category changes, so there is no fixed list yet. Tell us what you need and we will come back to you.</p>
                <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#2E6B4D] px-5 text-sm font-black text-white hover:bg-[#1E4733]">Contact us</Link>
              </div>
            )}
          </div>
        </section>
      )}

      {node.enquiry && (
        <section aria-labelledby="enquiry-heading" className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
            <h2 id="enquiry-heading" className="text-xl font-black tracking-tight text-gray-900">Ask about availability</h2>
            <p className="mt-2 max-w-3xl leading-relaxed text-gray-700">{node.enquiry}</p>
            <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#2E6B4D] px-5 text-sm font-black text-white hover:bg-[#1E4733]">Contact us</Link>
          </div>
        </section>
      )}

      {/* In-page sections (subcategories without their own URL) */}
      {sections.map((s) => (
        <section key={s.id} id={s.anchor} aria-labelledby={`h-${s.id}`} className="mx-auto max-w-6xl scroll-mt-24 px-4 py-8 sm:px-6">
          <h2 id={`h-${s.id}`} className="text-2xl font-black tracking-tight text-gray-900">{s.heading}</h2>
          <p className="mt-2 max-w-3xl text-gray-600">{s.blurb}</p>
          <div className="mt-5"><ProductGrid products={s.products} /></div>
        </section>
      ))}

      {/* Buyer-intent line: transactional ("for sale") terms from the keyword bank, in natural wording */}
      {node.keywords.commerce && node.keywords.commerce.length > 0 && ownProducts.length > 0 && (
        <section aria-labelledby="buy-heading" className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
            <h2 id="buy-heading" className="text-xl font-black tracking-tight text-gray-900">Order online with delivery across Australia</h2>
            <p className="mt-2 max-w-3xl leading-relaxed text-gray-700">
              Searching for {node.keywords.commerce.slice(0, 3).join(' or ')}? Every model above can be ordered online with delivery across Australia, so you can compare specs, add to cart and check out in minutes.
            </p>
          </div>
        </section>
      )}

      {/* Electric vs non-electric bridge + buying guides (unique per page) */}
      <section aria-labelledby="guide-heading" className="border-y border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <h2 id="guide-heading" className="text-2xl font-black tracking-tight text-gray-900">{node.bridge.heading}</h2>
          <p className="mt-3 leading-relaxed text-gray-700">{node.bridge.body}</p>
          {node.guides.map((g) => (
            <div key={g.heading} className="mt-8">
              <h2 className="text-xl font-black tracking-tight text-gray-900">{g.heading}</h2>
              <p className="mt-2 leading-relaxed text-gray-700">{g.body}</p>
            </div>
          ))}
          {(WAVE_COPY[node.id] ?? []).map((w) => (
            <div key={w.h2} className="mt-8">
              <h2 className="text-xl font-black tracking-tight text-gray-900">{w.h2}</h2>
              <p className="mt-2 leading-relaxed text-gray-700">{linkText(w)}</p>
              {w.source && (
                <p className="mt-2 text-sm text-gray-600">
                  Source: <a href={w.source.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2E6B4D] underline">{w.source.label}</a>
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {relatedLinks.length > 0 && (
        <nav aria-label="Related guides" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <h2 className="text-xl font-black tracking-tight text-gray-900">Related guides and pages</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {relatedLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center rounded-full border border-gray-300 px-4 text-sm font-bold text-gray-800 hover:border-[#2E6B4D] hover:text-[#2E6B4D]">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {reading && (
        <nav aria-label="Further reading" className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-500">Further reading</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {reading.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-gray-300 px-4 text-sm font-bold text-gray-800 hover:border-[#2E6B4D] hover:text-[#2E6B4D]">{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Related categories (hub & spoke) */}
      {(siblings.length > 0 || node.kind === 'sub') && (
        <nav aria-label="Related categories" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h2 className="text-xl font-black tracking-tight text-gray-900">
            {node.kind === 'sub' ? 'More styles' : 'More electric bikes'}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {node.kind === 'sub' && node.parent && (
              <li>
                <Link href={nodeById(node.parent)!.path} className="inline-flex min-h-11 items-center rounded-full bg-[#2E6B4D] px-4 text-sm font-bold text-white hover:bg-[#1E4733]">
                  All {nodeById(node.parent)!.name}
                </Link>
              </li>
            )}
            {(node.kind === 'sub' ? CATALOG.filter((c) => c.parent === node.parent && c.id !== node.id) : siblings).map((s) => (
              <li key={s.id}>
                <Link href={s.path} className="inline-flex min-h-11 items-center rounded-full border border-gray-300 px-4 text-sm font-bold text-gray-800 hover:border-[#2E6B4D] hover:text-[#2E6B4D]">
                  {s.name}
                </Link>
              </li>
            ))}
            {node.kind !== 'sub' && (
              <li>
                <Link href="/ebikes" className="inline-flex min-h-11 items-center rounded-full border border-gray-300 px-4 text-sm font-bold text-gray-800 hover:border-[#2E6B4D] hover:text-[#2E6B4D]">
                  All e-bikes
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}

      {/* Also shop (hub-and-spoke links to the rest of the store) */}
      <nav aria-label="Also shop" className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <h2 className="text-sm font-black uppercase tracking-wider text-gray-500">Also shop</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {[
            { href: node.path.startsWith('/scooters') ? '/ebikes' : '/scooters', label: node.path.startsWith('/scooters') ? 'Electric bikes' : 'Electric scooters' },
            ...(node.path.startsWith('/scooters') ? [{ href: '/brands/segway-ninebot', label: 'Segway-Ninebot guide' }] : []),
            { href: '/brands', label: 'Brand guides' },
            { href: '/e-bike-accessories', label: 'Accessories & locks' },
            { href: '/e-bike-parts', label: 'Parts & tyres' },
            { href: '/used-electric-bikes', label: 'Used electric bikes' },
            { href: '/contact', label: 'Ask a question' },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-11 items-center rounded-full border border-gray-300 px-4 text-sm font-bold text-gray-800 hover:border-[#2E6B4D] hover:text-[#2E6B4D]">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl px-4 pb-14 sm:px-6">
        <div className="flex items-center gap-2 text-[#2E6B4D]">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-black uppercase tracking-wider">FAQs</span>
        </div>
        <h2 id="faq-heading" className="mt-1 text-2xl font-black tracking-tight text-gray-900">
          Questions and answers
        </h2>
        <div className="mt-5 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white">
          {node.faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-black text-gray-900 marker:hidden">
                <h3 className="text-base">{f.q}</h3>
                <span aria-hidden="true" className="text-xl text-gray-400 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2 leading-relaxed text-gray-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Related searches: up to 8 unassigned same-topic terms from the keyword bank */}
      {(RELATED_SEARCHES[node.id] ?? []).length > 0 && (
        <section aria-label="Related searches" className="border-t border-gray-200 bg-white py-8">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="mb-3 text-xs font-black uppercase tracking-wider text-gray-500">Related searches</h2>
            <ul className="flex flex-wrap gap-2">
              {(RELATED_SEARCHES[node.id] ?? []).map((t) => (
                <li key={t} className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">{t}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}

/** Turns the first occurrence of each link phrase in a guide section into a real link. */
function linkText(w: WaveSection): React.ReactNode {
  let parts: React.ReactNode[] = [w.p];
  for (const l of w.links) {
    const next: React.ReactNode[] = [];
    let done = false;
    for (const part of parts) {
      if (done || typeof part !== 'string' || !part.includes(l.t)) { next.push(part); continue; }
      const i = part.indexOf(l.t);
      next.push(part.slice(0, i), <Link key={l.t} href={l.h} className="font-semibold text-[#2E6B4D] underline">{l.t}</Link>, part.slice(i + l.t.length));
      done = true;
    }
    parts = next;
  }
  return <>{parts.map((p, i) => <React.Fragment key={i}>{p}</React.Fragment>)}</>;
}
