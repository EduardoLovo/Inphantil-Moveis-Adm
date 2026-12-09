import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { LencolComposer } from "@/components/lencol/lencol-composer";
import { collectionBySlug } from "@/lib/catalog";
import { listPublicCollection } from "@/lib/catalog-server";

export const metadata: Metadata = { title: "Lençol" };
export const dynamic = "force-dynamic";

export default async function LencolPage() {
  const [tecidos, apliques] = await Promise.all([
    listPublicCollection(collectionBySlug("tecidos")!),
    listPublicCollection(collectionBySlug("apliques")!),
  ]);

  return (
    <div>
      <PageHeader
        title="Composição de lençol"
        description="Escolha o tecido e o aplique para ver como as cores combinam."
      />
      <LencolComposer
        tecidos={tecidos.map(({ id, code, color, imageUrl }) => ({ id, code, color, imageUrl }))}
        apliques={apliques.map(({ id, code, color, imageUrl }) => ({ id, code, color, imageUrl }))}
      />
    </div>
  );
}
