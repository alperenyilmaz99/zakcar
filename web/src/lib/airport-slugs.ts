const SAW_SLUGS = new Set([
  "sabiha-gokcen-havalimani-arac-kiralama",
  "sabiha-gokcen-havalimani-kredi-kartsiz-arac-kiralama",
  "sabiha-gokcen-havalimani-findeks-sorgusuz-arac-kiralama",
]);
const IST_SLUGS = new Set([
  "istanbul-havalimani-arac-kiralama",
  "istanbul-havalimani-kredi-kartsiz-arac-kiralama",
  "istanbul-havalimani-findeks-sorgusuz-arac-kiralama",
]);

export type AirportId = "saw" | "iga";

export function airportArticleId(slug: string): AirportId | null {
  if (SAW_SLUGS.has(slug)) return "saw";
  if (IST_SLUGS.has(slug)) return "iga";
  return null;
}

/** Turkish title for search engines. The visible heading follows the selected language. */
export function airportArticleTitle(slug: string): string | null {
  if (slug === "sabiha-gokcen-havalimani-kredi-kartsiz-arac-kiralama") {
    return "Sabiha Gökçen Havalimanı Kredi Kartsız Araç Kiralama";
  }
  if (slug === "istanbul-havalimani-kredi-kartsiz-arac-kiralama") {
    return "İstanbul Havalimanı Kredi Kartsız Araç Kiralama";
  }
  if (slug === "sabiha-gokcen-havalimani-findeks-sorgusuz-arac-kiralama") {
    return "Sabiha Gökçen SAW Findeks Sorgusuz Araç Kiralama";
  }
  if (slug === "istanbul-havalimani-findeks-sorgusuz-arac-kiralama") {
    return "İstanbul Havalimanı Findeks Sorgusuz Araç Kiralama";
  }
  if (SAW_SLUGS.has(slug)) return "Sabiha Gökçen'de Kredi Kartsız Araç Kiralama";
  if (IST_SLUGS.has(slug)) return "İstanbul Havalimanı'nda Kredi Kartsız Araç Kiralama";
  return null;
}
