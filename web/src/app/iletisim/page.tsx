import { SITE } from "@/lib/constants";
import { ContactBody } from "./ContactBody";
import { JsonLd } from "@/components/seo/JsonLd";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata = { title: "İletişim" };

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/iletisim",
          name: "İletişim",
          description: `${SITE.name} telefon, WhatsApp, e-posta ve Pendik merkez ofis adresi.`,
          type: "ContactPage",
        })}
      />
      <ContactBody site={SITE} />
    </>
  );
}
