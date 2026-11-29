import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '@/components/PageShell';
import CatalogPage, { ownProductCount } from '@/components/catalog/CatalogPage';
import { CATALOG, nodeByPath } from '@/lib/catalog';
import { metadataFor } from '@/lib/catalog-meta';
import { PAGE_SIZE } from '@/lib/pagination';

/**
 * Page 2 and beyond of every catalogue page, pre-built. The browser still sees /path?page=N: middleware.ts
 * rewrites that URL to /pg/N/path, so the main pages never read the query string and stay fully static
 * (cached at the edge, fast first byte). Only pages that really exist are generated; any other number is a 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  const out: { n: string; path: string[] }[] = [];
  for (const node of CATALOG) {
    const pages = Math.ceil(ownProductCount(node) / PAGE_SIZE);
    for (let n = 2; n <= pages; n++) out.push({ n: String(n), path: node.path.slice(1).split('/') });
  }
  return out;
}

type Props = { params: Promise<{ n: string; path: string[] }> };

async function resolve(params: Props['params']) {
  const { n, path } = await params;
  const page = Number.parseInt(n, 10);
  const node = nodeByPath(`/${path.join('/')}`);
  return { page, node };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page, node } = await resolve(params);
  return node && page >= 2 ? metadataFor(node, page) : {};
}

export default async function PagedCatalogPage({ params }: Props) {
  const { page, node } = await resolve(params);
  if (!node || !(page >= 2)) notFound();
  return (
    <PageShell>
      <CatalogPage node={node} page={page} />
    </PageShell>
  );
}
