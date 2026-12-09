"use client";

import { CampaignsGrid } from "@/components/content/CampaignsGrid";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { JsonLd } from "@/components/seo/JsonLd";
import { webPageJsonLd } from "@/lib/business-jsonld";

export default function KampanyalarPage() {
  const { t } = usePrefs();

  return (
    <>
    <JsonLd
      data={webPageJsonLd({
        path: "/kampanyalar",
        name: "Kampanyalar",
        description: "Güncel araç kiralama fırsatları ve indirimler.",
        type: "CollectionPage",
      })}
    />
    <div className="container-page py-10 lg:py-14">
      <h1 className="section-title">{t("kamp.title")}</h1>
      <p className="section-sub">{t("kamp.sub")}</p>
      <CampaignsGrid />
    </div>
    </>
  );
}
