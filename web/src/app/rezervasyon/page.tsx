import { Suspense } from "react";
import RezervasyonPage from "./RezervasyonClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata = { title: "Rezervasyon" };

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/rezervasyon",
          name: "Rezervasyon",
          description: "Sabiha Gökçen, İstanbul Havalimanı veya merkez ofisten araç rezervasyonu.",
        })}
      />
      <Suspense fallback={<div className="container-page py-14">Yükleniyor...</div>}>
        <RezervasyonPage />
      </Suspense>
    </>
  );
}
