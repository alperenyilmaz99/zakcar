import { LegalPage } from "@/components/content/LegalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/lib/constants";
import { loadLegalCopy } from "@/lib/legal-pages-store";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gizlilik Politikası",
  description: `${SITE.shortName} gizlilik politikası — kişisel bilgilerin toplanması, kullanımı ve korunması.`,
};

export default async function Page() {
  const copy = await loadLegalCopy("privacy");
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/gizlilik-politikasi",
          name: "Gizlilik Politikası",
          description: `${SITE.shortName} gizlilik politikası — kişisel bilgilerin toplanması, kullanımı ve korunması.`,
        })}
      />
      <LegalPage titleKey="nav.privacy" copy={copy} />
    </>
  );
}
