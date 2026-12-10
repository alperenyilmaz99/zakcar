import { LegalPage } from "@/components/content/LegalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/lib/constants";
import { KVKK } from "@/lib/legal/kvkk";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata = {
  title: "Kişisel Verilerin Korunması",
  description: `${SITE.shortName} KVKK aydınlatma metni — kişisel verilerin işlenmesi ve haklarınız.`,
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/kisisel-verilerin-korunmasi",
          name: "Kişisel Verilerin Korunması",
          description: `${SITE.shortName} KVKK aydınlatma metni — kişisel verilerin işlenmesi ve haklarınız.`,
        })}
      />
      <LegalPage titleKey="nav.kvkk" copy={KVKK} />
    </>
  );
}
