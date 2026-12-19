const REMOVED_CITIES = new Set(["izmir", "ankara", "antalya", "kayseri", "adana"]);

const KEPT_AIRPORT_PAGES = new Set([
  "havalimani-arac-kiralama",
  "sabiha-gokcen-havalimani-arac-kiralama",
  "istanbul-havalimani-arac-kiralama",
  "sabiha-gokcen-havalimani-kredi-kartsiz-arac-kiralama",
  "istanbul-havalimani-kredi-kartsiz-arac-kiralama",
  "sabiha-gokcen-havalimani-findeks-sorgusuz-arac-kiralama",
  "istanbul-havalimani-findeks-sorgusuz-arac-kiralama",
]);

export function isRemovedCityPage(pathname: string): boolean {
  const slug = pathname.replace(/^\//, "").replace(/\/$/, "");
  if (!slug || slug.includes("/")) return false;
  if (slug.endsWith("-arac-kiralama") || slug.endsWith("-kiralama")) {
    const base = slug.replace(/-arac-kiralama$/, "").replace(/-kiralama$/, "");
    if (REMOVED_CITIES.has(base)) return true;
  }
  return slug.includes("havalimani") && slug.endsWith("arac-kiralama") && !KEPT_AIRPORT_PAGES.has(slug);
}
