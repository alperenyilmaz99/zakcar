import { LegalPage } from "@/components/content/LegalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/lib/constants";
import { loadLegalCopy } from "@/lib/legal-pages-store";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kişisel Verilerin Korunması",
  description: `${SITE.shortName} KVKK aydınlatma metni — kişisel verilerin işlenmesi ve haklarınız.`,
};

export default async function Page() {
  const copy = await loadLegalCopy("kvkk");
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/kisisel-verilerin-korunmasi",
          name: "Kişisel Verilerin Korunması",
          description: `${SITE.shortName} KVKK aydınlatma metni — kişisel verilerin işlenmesi ve haklarınız.`,
        })}
      />
      <LegalPage titleKey="nav.kvkk" copy={copy} />
    </>
  );
}
