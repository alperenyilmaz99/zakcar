import { LegalPage } from "@/components/content/LegalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/lib/constants";
import { CONTRACT } from "@/lib/legal/contract";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata = {
  title: "Kiralama Sözleşmesi",
  description: `${SITE.shortName} motorlu kara taşıtı kiralama sözleşmesi — taraflar, kullanım, ödeme, sigorta ve iade.`,
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/kiralama-sozlesmesi",
          name: "Kiralama Sözleşmesi",
          description: `${SITE.shortName} motorlu kara taşıtı kiralama sözleşmesi — taraflar, kullanım, ödeme, sigorta ve iade.`,
        })}
      />
      <LegalPage titleKey="nav.contract" copy={CONTRACT} />
    </>
  );
}
