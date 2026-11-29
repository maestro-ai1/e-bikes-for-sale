import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '@/components/PageShell';
import CatalogPage from '@/components/catalog/CatalogPage';
import { CATALOG, nodeByPath } from '@/lib/catalog';
import { metadataFor } from '@/lib/catalog-meta';

export const dynamicParams = false;

export function generateStaticParams() {
  return CATALOG.filter((n) => n.path.startsWith('/e-bike-helmets/')).map((n) => ({ sub: n.path.split('/')[2] }));
}

type Props = { params: Promise<{ sub: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sub } = await params;
  const node = nodeByPath(`/e-bike-helmets/${sub}`);
  return node ? metadataFor(node, 1) : {};
}

export default async function HelmetTypePage({ params }: Props) {
  const { sub } = await params;
  const node = nodeByPath(`/e-bike-helmets/${sub}`);
  if (!node) notFound();
  return (
    <PageShell>
      <CatalogPage node={node} page={1} />
    </PageShell>
  );
}
