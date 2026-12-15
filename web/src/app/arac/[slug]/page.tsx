import Image from "next/image";
import { permanentRedirect } from "next/navigation";
import { SearchBar } from "@/components/search/SearchBar";
import { vehicleImagePath } from "@/lib/data";
import { findPublicVehicle, loadPublicVehicles } from "@/lib/public-vehicles";
import { VehicleDetailInfo } from "@/components/vehicles/VehicleDetailInfo";
import { JsonLd } from "@/components/seo/JsonLd";
import { vehicleJsonLd } from "@/lib/business-jsonld";

export async function generateStaticParams() {
  const { getAllVehicleSlugs } = await import("@/lib/data");
  return getAllVehicleSlugs().map((slug) => ({ slug }));
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vehicle = findPublicVehicle(await loadPublicVehicles(), slug);
  if (!vehicle) return { title: "Araç Bulunamadı" };
  return { title: vehicle.name.replace(" Araç Kiralama", ""), description: vehicle.summary };
}

export default async function VehicleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vehicle = findPublicVehicle(await loadPublicVehicles(), slug);
  if (!vehicle) permanentRedirect("/");

  return (
    <>
    <JsonLd data={vehicleJsonLd(vehicle)} />
    <div className="container-page py-10 lg:py-14">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="card overflow-hidden p-6">
          <div className="relative aspect-[4/3] w-full">
            <Image
              src={vehicleImagePath(vehicle.image)}
              alt={vehicle.name}
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>

        <div>
          <VehicleDetailInfo vehicle={vehicle} />
        </div>
      </div>

      <div className="mt-12">
        <SearchBar compact />
      </div>
    </div>
    </>
  );
}
