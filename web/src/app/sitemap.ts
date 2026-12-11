import type { MetadataRoute } from "next";
import { getPublishedBlogPosts } from "@/lib/blog";
import { getAllSeoSlugs } from "@/lib/data";
import { loadPublicVehicles } from "@/lib/public-vehicles";
import { loadDistricts } from "@/lib/district-store";
import { SITE_ORIGIN } from "@/lib/business-jsonld";

const BASE = SITE_ORIGIN;

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    "",
    "arac-modelleri",
    "arac-gruplari",
    "arac-markalari",
    "rezervasyon",
    "rezervasyon-sorgulama",
    "giris",
    "hakkimizda",
    "iletisim",
    "ofisler",
    "blog",
    "sik-sorulan-sorular",
    "kiralama-kosullari",
    "kiralama-sozlesmesi",
    "gizlilik-politikasi",
    "kisisel-verilerin-korunmasi",
  ];

  const entries: MetadataRoute.Sitemap = staticPages.map((p) => ({
    url: `${BASE}/${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" ? "daily" : "weekly",
    priority: p === "" ? 1 : 0.7,
  }));

  for (const vehicle of await loadPublicVehicles()) {
    const slug = vehicle.slug;
    entries.push({
      url: `${BASE}/arac/${slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const post of await getPublishedBlogPosts()) {
    const slug = post.slug;
    entries.push({
      url: `${BASE}/blog/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  const districtSlugs = (await loadDistricts()).items.map((item) => item.slug);
  for (const slug of new Set([...getAllSeoSlugs(), ...districtSlugs])) {
    entries.push({
      url: `${BASE}/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return entries;
}
