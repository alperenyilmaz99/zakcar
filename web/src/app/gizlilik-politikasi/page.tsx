import { LegalPage } from "@/components/content/LegalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/lib/constants";
import { PRIVACY } from "@/lib/legal/privacy";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata = {
  title: "Gizlilik Politikası",
  description: `${SITE.shortName} gizlilik politikası — kişisel bilgilerin toplanması, kullanımı ve korunması.`,
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/gizlilik-politikasi",
          name: "Gizlilik Politikası",
          description: `${SITE.shortName} gizlilik politikası — kişisel bilgilerin toplanması, kullanımı ve korunması.`,
        })}
      />
      <LegalPage titleKey="nav.privacy" copy={PRIVACY} />
    </>
  );
}
