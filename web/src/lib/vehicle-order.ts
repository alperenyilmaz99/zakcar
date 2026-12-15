import { ELITCAR_ORDER } from "@/lib/sort-order";
import { VEHICLE_GROUPS } from "@/lib/vehicle-groups";

type OrderedVehicle = { slug: string; group: string; name: string };

export function orderVehicles<T extends OrderedVehicle>(list: T[], saved?: string[] | null): T[] {
  const rank = new Map((saved?.length ? saved : ELITCAR_ORDER).map((slug, index) => [slug, index]));
  const groupIndex = new Map<string, number>(VEHICLE_GROUPS.map((group, index) => [group, index]));
  return [...list].sort((a, b) => {
    const ga = groupIndex.get(a.group) ?? 50;
    const gb = groupIndex.get(b.group) ?? 50;
    if (ga !== gb) return ga - gb;
    if (a.group !== b.group) return a.group.localeCompare(b.group, "tr");
    const oa = rank.get(a.slug) ?? 100_000;
    const ob = rank.get(b.slug) ?? 100_000;
    if (oa !== ob) return oa - ob;
    return a.name.localeCompare(b.name, "tr");
  });
}

/** 1 tabanlı sıra. 7. araç için 3 yazılırsa 3. araçla yer değiştirir. */
export function swapVehicleInGroup<T extends OrderedVehicle>(list: T[], slug: string, position: number): T[] | null {
  const current = list.find((item) => item.slug === slug);
  if (!current || !Number.isInteger(position)) return null;
  const same = list.filter((item) => item.group === current.group);
  const index = same.findIndex((item) => item.slug === slug);
  const target = position - 1;
  if (index < 0 || target < 0 || target >= same.length || target === index) return null;
  const nextSame = [...same];
  const parked = nextSame[target];
  nextSame[target] = nextSame[index];
  nextSame[index] = parked;
  let cursor = 0;
  return list.map((item) => (item.group === current.group ? nextSame[cursor++] : item));
}
