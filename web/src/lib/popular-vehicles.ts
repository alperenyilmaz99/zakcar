export const POPULAR_VEHICLE_LIMIT = 24;
export const POPULAR_VEHICLE_FALLBACK = 12;

export function normalizePopularSlugs(
  input: string[],
  catalog: string[],
): { slugs: string[]; unknown: boolean; tooMany: boolean } {
  const raw = input.map((item) => item.trim()).filter(Boolean);
  if (raw.length > POPULAR_VEHICLE_LIMIT) return { slugs: [], unknown: false, tooMany: true };
  const byKey = new Map(catalog.map((slug) => [slug.toLowerCase(), slug]));
  const slugs: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const slug = byKey.get(item.toLowerCase());
    if (!slug) return { slugs: [], unknown: true, tooMany: false };
    if (seen.has(slug)) continue;
    seen.add(slug);
    slugs.push(slug);
  }
  return { slugs, unknown: false, tooMany: false };
}

export function pickPopularVehicles<T extends { slug: string }>(
  catalog: T[],
  stored: { configured: boolean; slugs: string[] },
): T[] {
  if (!stored.configured) return catalog.slice(0, POPULAR_VEHICLE_FALLBACK);
  const bySlug = new Map(catalog.map((item) => [item.slug, item]));
  return stored.slugs.flatMap((slug) => {
    const item = bySlug.get(slug);
    return item ? [item] : [];
  });
}
