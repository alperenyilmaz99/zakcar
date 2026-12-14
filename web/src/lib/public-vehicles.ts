import { getVehicles } from "@/lib/data";
import { formatTryAmount } from "@/lib/format";
import { createServerSupabase, hasServerSupabase } from "@/lib/supabase/server";
import { listVehicleOrder } from "@/lib/vehicle-order-store";
import { orderVehicles } from "@/lib/vehicle-order";
import type { Vehicle } from "@/lib/types";

type ModelRow = {
  slug: string;
  name: string | null;
  brand: string | null;
  brand_slug: string | null;
  vehicle_group: string | null;
  fuel: string | null;
  transmission: string | null;
  capacity: string | null;
  daily_price_try: number | null;
  deposit_try: number | null;
  image_url: string | null;
  banner_url: string | null;
  summary: string | null;
};

function toVehicle(row: ModelRow, stock?: Vehicle): Vehicle {
  const rawName = (row.name || "").trim() || stock?.name || row.slug;
  const name = /araç kiralama/i.test(rawName) ? rawName : `${rawName} Araç Kiralama`;
  return {
    slug: row.slug,
    name,
    summary: (row.summary || "").trim() || stock?.summary || "",
    route: stock?.route || `${row.slug}-arac-kiralama.html`,
    brand: (row.brand || "").trim() || stock?.brand || "",
    brandSlug: (row.brand_slug || "").trim() || stock?.brandSlug || "",
    fuel: (row.fuel || "").trim() || stock?.fuel || "Benzin",
    transmission: (row.transmission || "").trim() || stock?.transmission || "Manuel",
    capacity: (row.capacity || "").trim() || stock?.capacity || "5",
    group: (row.vehicle_group || "").trim() || stock?.group || "Ekonomik",
    price: formatTryAmount(Number(row.daily_price_try ?? 0)),
    image: (row.image_url || "").trim() || stock?.image || "",
    banner: (row.banner_url || "").trim() || stock?.banner || "",
    deposit: formatTryAmount(Number(row.deposit_try ?? 0)),
  };
}

export async function loadPublicVehicles(): Promise<Vehicle[]> {
  const stock = new Map(getVehicles().map((vehicle) => [vehicle.slug, vehicle]));
  let list = getVehicles();
  if (hasServerSupabase()) {
    try {
      const supabase = createServerSupabase();
      const { data, error } = await supabase
        .from("vehicle_models")
        .select("slug,name,brand,brand_slug,vehicle_group,fuel,transmission,capacity,daily_price_try,deposit_try,image_url,banner_url,summary")
        .eq("is_active", true);
      if (!error && data) {
        list = (data as ModelRow[]).filter((row) => row.slug).map((row) => toVehicle(row, stock.get(row.slug)));
      }
    } catch {
      list = getVehicles();
    }
  }
  const order = await listVehicleOrder();
  return orderVehicles(list, order.configured ? order.slugs : null);
}

export function findPublicVehicle(vehicles: Vehicle[], slug: string): Vehicle | undefined {
  const normalized = slug.replace(/-arac-kiralama$/, "");
  return vehicles.find((vehicle) => vehicle.slug === normalized || vehicle.slug === slug);
}

export function filterPublicVehicles(
  vehicles: Vehicle[],
  opts: { group?: string; brand?: string; brandSlug?: string },
): Vehicle[] {
  return vehicles.filter((vehicle) => {
    if (opts.group && vehicle.group !== opts.group) return false;
    if (opts.brand && vehicle.brand !== opts.brand) return false;
    if (opts.brandSlug && vehicle.brandSlug !== opts.brandSlug) return false;
    return true;
  });
}
