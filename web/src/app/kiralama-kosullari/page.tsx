import { LegalPage } from "@/components/content/LegalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/lib/constants";
import { TERMS } from "@/lib/legal/terms";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata = {
  title: "Kiralama Koşulları",
  description: `${SITE.shortName} araç kiralama koşulları — sürücü, teslimat, sigorta, ödeme ve iptal kuralları.`,
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/kiralama-kosullari",
          name: "Kiralama Koşulları",
          description: `${SITE.shortName} araç kiralama koşulları — sürücü, teslimat, sigorta, ödeme ve iptal kuralları.`,
        })}
      />
      <LegalPage titleKey="nav.terms" copy={TERMS} />
    </>
  );
}
