import { SERVICE_LOCALES, type ServiceI18n, type ServiceLocale } from "@/lib/footer-services";

export type ServiceSlug =
  | "kredi-kartsiz-arac-kiralama"
  | "uzun-donem-arac-kiralama"
  | "kurumsal-arac-kiralama"
  | "findeks-sorgusuz-arac-kiralama";

const SERVICE_ARTICLES = new Set<string>([
  "kredi-kartsiz-arac-kiralama",
  "uzun-donem-arac-kiralama",
  "kurumsal-arac-kiralama",
  "findeks-sorgusuz-arac-kiralama",
]);

export function isServiceArticle(slug: string): slug is ServiceSlug {
  return SERVICE_ARTICLES.has(slug);
}

const forward = new Map<string, Partial<Record<ServiceLocale, string>>>();
const back = new Map<string, { locale: ServiceLocale; canonical: string }>();

function canonicalSlug(href: string): string {
  return href.split("?")[0].replace(/^\//, "").replace(/\/$/, "");
}

export function rememberServiceI18n(href: string, i18n: ServiceI18n | null | undefined) {
  const canonical = canonicalSlug(href);
  if (!canonical || !i18n) return;
  const slugs: Partial<Record<ServiceLocale, string>> = { ...forward.get(canonical) };
  for (const locale of SERVICE_LOCALES) {
    const slug = i18n[locale]?.slug?.trim();
    if (!slug || slug === canonical) continue;
    slugs[locale] = slug;
    back.set(slug, { locale, canonical });
  }
  forward.set(canonical, slugs);
}

export function loadServiceSlugMap(items: Array<{ href: string; i18n?: ServiceI18n }>) {
  for (const item of items) rememberServiceI18n(item.href, item.i18n);
}

export function serviceSlugFor(href: string, locale: string): string | null {
  if (!SERVICE_LOCALES.includes(locale as ServiceLocale)) return null;
  return forward.get(canonicalSlug(href))?.[locale as ServiceLocale] || null;
}

export function canonicalServiceSlug(slug: string): string | null {
  if (forward.has(slug)) return slug;
  return back.get(slug)?.canonical || null;
}

export function localeOfServiceSlug(slug: string): ServiceLocale | null {
  return back.get(slug)?.locale || null;
}
