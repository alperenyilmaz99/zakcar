import { VehicleCatalog } from "@/components/vehicles/VehicleCatalog";
import { SearchBar } from "@/components/search/SearchBar";
import { PageIntro } from "@/components/content/PageIntro";
import { loadPublicVehicles } from "@/lib/public-vehicles";
import { JsonLd } from "@/components/seo/JsonLd";
import { itemListJsonLd } from "@/lib/business-jsonld";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Araç Modelleri",
};

export default async function AracModelleriPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string; pickup?: string }>;
}) {
  const params = await searchParams;
  const vehicles = await loadPublicVehicles();

  return (
    <>
    <JsonLd
      data={itemListJsonLd({
        path: "/arac-modelleri",
        name: "Araç Modelleri",
        items: vehicles.map((vehicle) => ({
          name: vehicle.name.replace(" Araç Kiralama", ""),
          path: `/arac/${vehicle.slug}`,
        })),
      })}
    />
    <div className="container-page py-10 lg:py-14">
      <PageIntro title="catalog.title" sub="catalog.sub" />
      <div className="my-8">
        <SearchBar
          defaultGroup={params.group}
          defaultPickup={params.pickup}
          compact
        />
      </div>
      <VehicleCatalog vehicles={vehicles} initialGroup={params.group} />
    </div>
    </>
  );
}
