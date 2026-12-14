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

export function moveVehicleInGroup<T extends OrderedVehicle>(list: T[], slug: string, delta: number): T[] | null {
  const current = list.find((item) => item.slug === slug);
  if (!current) return null;
  const same = list.filter((item) => item.group === current.group);
  const index = same.findIndex((item) => item.slug === slug);
  const target = index + delta;
  if (target < 0 || target >= same.length) return null;
  const nextSame = [...same];
  const [picked] = nextSame.splice(index, 1);
  nextSame.splice(target, 0, picked);
  let cursor = 0;
  return list.map((item) => (item.group === current.group ? nextSame[cursor++] : item));
}
