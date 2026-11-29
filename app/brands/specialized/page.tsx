import type { Metadata } from 'next';
import PageShell from '@/components/PageShell';
import CatalogPage from '@/components/catalog/CatalogPage';
import { nodeById } from '@/lib/catalog';
import { metadataFor } from '@/lib/catalog-meta';

const node = nodeById('brand-specialized')!;

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor(node, 1);
}

export default async function SpecializedBrandPage() {
  return (
    <PageShell>
      <CatalogPage node={node} page={1} />
    </PageShell>
  );
}
