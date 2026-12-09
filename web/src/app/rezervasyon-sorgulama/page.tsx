import { Suspense } from "react";
import LookupClient from "./LookupClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata = { title: "Rezervasyon Sorgula" };

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/rezervasyon-sorgulama",
          name: "Rezervasyon Sorgula",
          description: "PNR ile mevcut araç kiralama rezervasyonunu sorgula.",
        })}
      />
      <Suspense fallback={<div className="container-page py-14">Yükleniyor...</div>}>
        <LookupClient />
      </Suspense>
    </>
  );
}
