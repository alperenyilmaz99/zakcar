import { LegalPage } from "@/components/content/LegalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/lib/constants";
import { loadLegalCopy } from "@/lib/legal-pages-store";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kiralama Koşulları",
  description: `${SITE.shortName} araç kiralama koşulları — sürücü, teslimat, sigorta, ödeme ve iptal kuralları.`,
};

export default async function Page() {
  const copy = await loadLegalCopy("terms");
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/kiralama-kosullari",
          name: "Kiralama Koşulları",
          description: `${SITE.shortName} araç kiralama koşulları — sürücü, teslimat, sigorta, ödeme ve iptal kuralları.`,
        })}
      />
      <LegalPage titleKey="nav.terms" copy={copy} />
    </>
  );
}
