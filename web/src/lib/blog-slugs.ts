import storedSlugs from "@/data/blog-slug-map.json";

export const BLOG_LOCALES = ["en", "de", "ar", "ru"] as const;
export type BlogLocale = (typeof BLOG_LOCALES)[number];

export type BlogSlugMap = Partial<Record<BlogLocale, string>>;

const forward = new Map<string, BlogSlugMap>();
const back = new Map<string, { locale: BlogLocale; canonical: string }>();

export function rememberBlogSlugs(canonical: string, slugs: BlogSlugMap) {
  const next = { ...forward.get(canonical), ...slugs };
  forward.set(canonical, next);
  for (const locale of BLOG_LOCALES) {
    const slug = next[locale];
    if (!slug || slug === canonical) continue;
    back.set(`${locale}:${slug}`, { locale, canonical });
  }
}

export function loadBlogSlugMap(data: Record<string, BlogSlugMap>) {
  for (const [canonical, slugs] of Object.entries(data)) rememberBlogSlugs(canonical, slugs || {});
}

export function blogSlugSnapshot(): Record<string, BlogSlugMap> {
  return Object.fromEntries(forward);
}

export function blogSlugFor(canonical: string, locale: string): string | null {
  if (!BLOG_LOCALES.includes(locale as BlogLocale)) return null;
  return forward.get(canonical)?.[locale as BlogLocale] || null;
}

export function canonicalBlogSlug(slug: string): string | null {
  if (forward.has(slug)) return slug;
  for (const locale of BLOG_LOCALES) {
    const hit = back.get(`${locale}:${slug}`);
    if (hit) return hit.canonical;
  }
  return null;
}

export function localeOfBlogSlug(slug: string): BlogLocale | null {
  for (const locale of BLOG_LOCALES) {
    const hit = back.get(`${locale}:${slug}`);
    if (hit) return hit.locale;
  }
  return null;
}

loadBlogSlugMap(storedSlugs as Record<string, BlogSlugMap>);
