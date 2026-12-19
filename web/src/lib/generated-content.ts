import fs from "fs";
import path from "path";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BlogBlock } from "@/lib/blog-types";
import type { HeroLine, SiteReview, StoredPost } from "@/lib/content-types";
import { hydratePostI18n, type PostI18n } from "@/lib/blog-i18n";
import { DEFAULT_FOOTER_SERVICES, isFooterService, type FooterService, type ServiceI18n } from "@/lib/footer-services";
import { loadServiceSlugMap } from "@/lib/service-slugs";
import { normalizeHomeGap, type HomeGapCopy } from "@/lib/home-gap";
import { normalizeExtraPrices, type ExtraPriceMap } from "@/lib/extra-prices";
import { heroSlideOrder } from "@/lib/hero-order";
import { normalizePopularSlugs } from "@/lib/popular-vehicles";
import { createServerSupabase, hasServerSupabase } from "@/lib/supabase/server";

export type { HeroLine, SiteReview, StoredPost };

type Store = {
  posts: StoredPost[];
  reviews: SiteReview[];
  hiddenPostSlugs: string[];
  hiddenReviewIds: string[];
  heroLines: HeroLine[];
  heroOrder: string[];
  popularVehiclesConfigured: boolean;
  popularVehicleSlugs: string[];
  extraPricesConfigured: boolean;
  extraPrices: ExtraPriceMap | null;
  footerServicesConfigured: boolean;
  footerServices: FooterService[];
  homeGapConfigured: boolean;
  homeGap: HomeGapCopy | null;
};

const COVER_IMAGES = [
  "/assets/blog/kredi-kartsiz-arac-kiralama.png",
  "/assets/blog/aileler-icin-en-iyi-araclar.jpeg",
  "/assets/blog/arac-kiralama-sartlari.png",
  "/assets/blog/arac-kiralamada-depozito-ucreti.png",
  "/assets/blog/arac-kiralamanin-faydalari.png",
  "/assets/blog/2026-kopru-ve-otoyol-ucretleri.png",
];

function storePath(): string {
  const candidates = [
    path.join(process.cwd(), "src", "data", "generated-content.json"),
    path.join(process.cwd(), "web", "src", "data", "generated-content.json"),
  ];
  return candidates.find((item) => fs.existsSync(item)) || candidates[0];
}

function emptyStore(): Store {
  return {
    posts: [],
    reviews: [],
    hiddenPostSlugs: [],
    hiddenReviewIds: [],
    heroLines: [],
    heroOrder: [],
    popularVehiclesConfigured: false,
    popularVehicleSlugs: [],
    extraPricesConfigured: false,
    extraPrices: null,
    footerServicesConfigured: false,
    footerServices: [],
    homeGapConfigured: false,
    homeGap: null,
  };
}

export function readContentFile(): Store {
  try {
    const parsed = JSON.parse(fs.readFileSync(storePath(), "utf8")) as Partial<Store>;
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      hiddenPostSlugs: Array.isArray(parsed.hiddenPostSlugs) ? parsed.hiddenPostSlugs.filter((item) => typeof item === "string") : [],
      hiddenReviewIds: Array.isArray(parsed.hiddenReviewIds) ? parsed.hiddenReviewIds.filter((item) => typeof item === "string") : [],
      heroLines: Array.isArray(parsed.heroLines) ? parsed.heroLines.filter(isHeroLine) : [],
      heroOrder: Array.isArray(parsed.heroOrder) ? parsed.heroOrder.filter((item) => typeof item === "string") : [],
      popularVehiclesConfigured: parsed.popularVehiclesConfigured === true,
      popularVehicleSlugs: Array.isArray(parsed.popularVehicleSlugs)
        ? parsed.popularVehicleSlugs.filter((item) => typeof item === "string")
        : [],
      extraPricesConfigured: parsed.extraPricesConfigured === true,
      extraPrices: parsed.extraPrices && typeof parsed.extraPrices === "object" ? normalizeExtraPrices(parsed.extraPrices) : null,
      footerServicesConfigured: parsed.footerServicesConfigured === true,
      footerServices: Array.isArray(parsed.footerServices)
        ? parsed.footerServices.filter(isFooterService).map((item) => ({ ...item, body: item.body || "" }))
        : [],
      homeGapConfigured: parsed.homeGapConfigured === true,
      homeGap: normalizeHomeGap(parsed.homeGap),
    };
  } catch {
    return emptyStore();
  }
}

function writeContentFile(store: Store): boolean {
  try {
    const file = storePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(store, null, 2) + "\n", "utf8");
    return true;
  } catch {
    return false;
  }
}

function isHeroLine(value: unknown): value is HeroLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Partial<HeroLine>;
  return typeof line.id === "string" && typeof line.before === "string" && typeof line.sub === "string";
}

function missingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const message = error.message || "";
  return error.code === "42P01" || error.code === "PGRST205" || /schema cache|does not exist|could not find the table/i.test(message);
}

function mapPost(row: {
  slug: string;
  title: string;
  excerpt: string | null;
  image: string | null;
  blocks: BlogBlock[];
  created_at: string;
  i18n?: PostI18n | null;
}): StoredPost {
  hydratePostI18n(row.slug, row.i18n);
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || "",
    image: row.image || "",
    blocks: Array.isArray(row.blocks) ? row.blocks : [],
    createdAt: row.created_at,
  };
}

function mapReview(row: {
  id: string;
  author: string;
  location: string;
  rating: number;
  body: string;
  created_at: string;
}): SiteReview {
  return {
    id: row.id,
    author: row.author,
    location: row.location,
    rating: Number(row.rating) || 5,
    body: row.body,
    createdAt: row.created_at,
  };
}

async function remotePosts(): Promise<StoredPost[]> {
  if (!hasServerSupabase()) return [];
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_posts").select("*").order("created_at", { ascending: false });
  if (error) {
    if (missingTable(error)) return [];
    throw new Error(error.message);
  }
  return ((data || []) as Parameters<typeof mapPost>[0][]).map(mapPost);
}

async function remoteReviews(): Promise<SiteReview[]> {
  if (!hasServerSupabase()) return [];
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_reviews").select("*").order("created_at", { ascending: false });
  if (error) {
    if (missingTable(error)) return [];
    throw new Error(error.message);
  }
  return ((data || []) as Parameters<typeof mapReview>[0][]).map(mapReview);
}

export async function listGeneratedPosts(): Promise<StoredPost[]> {
  const file = readContentFile().posts;
  const remote = await remotePosts();
  const seen = new Set<string>();
  const merged: StoredPost[] = [];
  for (const post of [...remote, ...file].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    if (seen.has(post.slug)) continue;
    seen.add(post.slug);
    merged.push(post);
  }
  return merged;
}

export async function listReviews(): Promise<SiteReview[]> {
  const file = readContentFile().reviews;
  const remote = await remoteReviews();
  const seen = new Set<string>();
  const merged: SiteReview[] = [];
  for (const review of [...remote, ...file].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    if (seen.has(review.id)) continue;
    seen.add(review.id);
    merged.push(review);
  }
  return merged;
}

export function coverForSlug(slug: string): string {
  let hash = 0;
  for (const char of slug) hash = (hash + char.charCodeAt(0)) % COVER_IMAGES.length;
  return COVER_IMAGES[hash] || COVER_IMAGES[0];
}

export async function saveGeneratedPost(
  post: StoredPost,
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const store = readContentFile();
  store.posts = [post, ...store.posts.filter((item) => item.slug !== post.slug)];
  store.hiddenPostSlugs = store.hiddenPostSlugs.filter((item) => item !== post.slug);
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_posts").upsert({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      image: post.image,
      blocks: post.blocks,
      created_at: post.createdAt,
    });
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
    const unhide = await staff.from("site_hidden_content").delete().eq("kind", "post").eq("key", post.slug);
    if (unhide.error && !missingTable(unhide.error)) throw new Error(unhide.error.message);
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Yazı kaydedilemedi. supabase/content.sql dosyasını SQL Editor’da çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

export async function saveGeneratedReview(
  review: SiteReview,
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const store = readContentFile();
  store.reviews = [review, ...store.reviews.filter((item) => item.id !== review.id)];
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_reviews").insert({
      id: review.id,
      author: review.author,
      location: review.location,
      rating: review.rating,
      body: review.body,
      created_at: review.createdAt,
    });
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Yorum kaydedilemedi. supabase/content.sql dosyasını SQL Editor’da çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

async function remoteHidden(kind: "post" | "review"): Promise<string[]> {
  if (!hasServerSupabase()) return [];
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_hidden_content").select("key").eq("kind", kind);
  if (error) {
    if (missingTable(error)) return [];
    throw new Error(error.message);
  }
  return ((data || []) as { key: string }[]).map((row) => row.key).filter(Boolean);
}

export async function listHiddenKeys(kind: "post" | "review"): Promise<string[]> {
  const file = readContentFile();
  const local = kind === "post" ? file.hiddenPostSlugs : file.hiddenReviewIds;
  const remote = await remoteHidden(kind);
  return [...new Set([...local, ...remote])];
}

async function hideKey(kind: "post" | "review", key: string, staff?: SupabaseClient | null): Promise<void> {
  const store = readContentFile();
  const list = kind === "post" ? store.hiddenPostSlugs : store.hiddenReviewIds;
  if (!list.includes(key)) list.push(key);
  const wroteFile = writeContentFile(store);
  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_hidden_content").upsert({ kind, key });
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
  }
  if (!wroteFile && !wroteRemote) {
    throw new Error("Silinemedi. Supabase SQL Editor’da web/supabase/content.sql dosyasını bir kez çalıştırın.");
  }
}

export async function deleteManagedPost(slug: string, staff: SupabaseClient | null, mustHide: boolean): Promise<void> {
  const store = readContentFile();
  store.posts = store.posts.filter((item) => item.slug !== slug);
  if (mustHide && !store.hiddenPostSlugs.includes(slug)) store.hiddenPostSlugs.push(slug);
  const wroteFile = writeContentFile(store);

  let removedRemote = false;
  let hidRemote = false;
  if (staff) {
    const removed = await staff.from("site_posts").delete().eq("slug", slug);
    if (removed.error && !missingTable(removed.error)) throw new Error(removed.error.message);
    removedRemote = !removed.error;
    if (mustHide) {
      const hidden = await staff.from("site_hidden_content").upsert({ kind: "post", key: slug });
      if (hidden.error && !missingTable(hidden.error)) throw new Error(hidden.error.message);
      hidRemote = !hidden.error;
    }
  }

  if (mustHide && !wroteFile && !hidRemote) {
    throw new Error("Yazı siteden kaldırılamadı. Supabase SQL Editor’da web/supabase/content.sql dosyasını bir kez çalıştırın.");
  }
  if (!mustHide && !wroteFile && !removedRemote) {
    throw new Error("Yazı silinemedi. Supabase SQL Editor’da web/supabase/content.sql dosyasını bir kez çalıştırın.");
  }
}

export async function deleteManagedReview(id: string, staff: SupabaseClient | null, builtin: boolean): Promise<void> {
  if (builtin) {
    await hideKey("review", id, staff);
    return;
  }

  const store = readContentFile();
  store.reviews = store.reviews.filter((item) => item.id !== id);
  const wroteFile = writeContentFile(store);
  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_reviews").delete().eq("id", id);
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
  }
  if (!wroteFile && !wroteRemote) {
    throw new Error("Yorum silinemedi. Supabase SQL Editor’da web/supabase/content.sql dosyasını bir kez çalıştırın.");
  }
}

function mapHeroLine(row: {
  id: string;
  before: string;
  accent: string | null;
  after: string | null;
  sub: string | null;
  tag: string | null;
  pill: boolean | null;
  created_at: string;
}): HeroLine {
  return {
    id: row.id,
    before: row.before,
    accent: row.accent || "",
    after: row.after || "",
    sub: row.sub || "",
    tag: row.tag || "",
    pill: Boolean(row.pill && row.tag),
    createdAt: row.created_at,
  };
}

async function remoteHeroLines(): Promise<HeroLine[]> {
  if (!hasServerSupabase()) return [];
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_hero_lines").select("*").order("created_at", { ascending: true });
  if (error) {
    if (missingTable(error)) return [];
    throw new Error(error.message);
  }
  return ((data || []) as Parameters<typeof mapHeroLine>[0][]).map(mapHeroLine);
}

export async function listHeroLines(): Promise<HeroLine[]> {
  const file = readContentFile().heroLines;
  const remote = await remoteHeroLines();
  const seen = new Set<string>();
  const merged: HeroLine[] = [];
  for (const line of [...remote, ...file].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    if (seen.has(line.id)) continue;
    seen.add(line.id);
    merged.push(line);
  }
  return merged;
}

export async function saveHeroLine(
  line: HeroLine,
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const store = readContentFile();
  store.heroLines = [...store.heroLines.filter((item) => item.id !== line.id), line];
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_hero_lines").upsert({
      id: line.id,
      before: line.before,
      accent: line.accent,
      after: line.after,
      sub: line.sub,
      tag: line.tag,
      pill: line.pill,
      created_at: line.createdAt,
    });
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Cümle kaydedilemedi. Supabase SQL Editor’da web/supabase/hero-lines.sql dosyasını bir kez çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

export async function deleteHeroLine(id: string, staff?: SupabaseClient | null): Promise<void> {
  const store = readContentFile();
  store.heroLines = store.heroLines.filter((item) => item.id !== id);
  const wroteFile = writeContentFile(store);
  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_hero_lines").delete().eq("id", id);
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
  }
  if (!wroteFile && !wroteRemote) {
    throw new Error("Cümle silinemedi. Supabase SQL Editor’da web/supabase/hero-lines.sql dosyasını bir kez çalıştırın.");
  }
  const order = await listHeroOrder();
  if (order.includes(id)) await saveHeroOrder(order.filter((item) => item !== id), staff);
}

async function remoteHeroOrder(): Promise<string[] | null> {
  if (!hasServerSupabase()) return null;
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_hero_order").select("line_id, sort_order").order("sort_order", { ascending: true });
  if (error) {
    if (missingTable(error)) return null;
    throw new Error(error.message);
  }
  return ((data || []) as { line_id: string }[]).map((row) => row.line_id).filter((id) => typeof id === "string" && id);
}

export async function listHeroOrder(): Promise<string[]> {
  const remote = await remoteHeroOrder();
  if (remote && remote.length) return remote;
  return readContentFile().heroOrder;
}

export async function saveHeroOrder(
  ids: string[],
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const lines = await listHeroLines();
  const next = heroSlideOrder(lines.map((line) => line.id), ids);
  const store = readContentFile();
  store.heroOrder = next;
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const removed = await staff.from("site_hero_order").delete().neq("line_id", "");
    if (removed.error && !missingTable(removed.error)) throw new Error(removed.error.message);
    if (!removed.error) {
      const { error } = await staff.from("site_hero_order").insert(
        next.map((lineId, index) => ({ line_id: lineId, sort_order: index })),
      );
      if (error && !missingTable(error)) throw new Error(error.message);
      wroteRemote = !error;
    }
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Sıra kaydedilemedi. Supabase SQL Editor’da web/supabase/hero-order.sql dosyasını bir kez çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

const POPULAR_READY = "__ready";

async function remotePopularVehicles(): Promise<{ configured: boolean; slugs: string[] } | null> {
  if (!hasServerSupabase()) return null;
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_popular_vehicles").select("slug, sort_order").order("sort_order", { ascending: true });
  if (error) {
    if (missingTable(error)) return null;
    throw new Error(error.message);
  }
  const rows = (data || []) as { slug: string }[];
  return {
    configured: rows.some((row) => row.slug === POPULAR_READY),
    slugs: rows.map((row) => row.slug).filter((slug) => slug && slug !== POPULAR_READY),
  };
}

export async function listPopularVehicleSlugs(): Promise<{ configured: boolean; slugs: string[] }> {
  const file = readContentFile();
  const remote = await remotePopularVehicles();
  if (remote?.configured) return { configured: true, slugs: remote.slugs };
  if (file.popularVehiclesConfigured) return { configured: true, slugs: file.popularVehicleSlugs };
  return { configured: false, slugs: [] };
}

export async function savePopularVehicleSlugs(
  slugs: string[],
  catalog: string[],
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const next = normalizePopularSlugs(slugs, catalog);
  if (next.tooMany) throw new Error("En fazla 24 araç eklenebilir.");
  if (next.unknown) throw new Error("Listede olmayan bir araç var.");
  const store = readContentFile();
  store.popularVehiclesConfigured = true;
  store.popularVehicleSlugs = next.slugs;
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const removed = await staff.from("site_popular_vehicles").delete().neq("slug", "");
    if (removed.error && !missingTable(removed.error)) throw new Error(removed.error.message);
    if (!removed.error) {
      const { error } = await staff.from("site_popular_vehicles").insert([
        { slug: POPULAR_READY, sort_order: -1 },
        ...next.slugs.map((slug, index) => ({ slug, sort_order: index })),
      ]);
      if (error && !missingTable(error)) throw new Error(error.message);
      wroteRemote = !error;
    }
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Popüler araçlar kaydedilemedi. Supabase SQL Editor’da web/supabase/popular-vehicles.sql dosyasını bir kez çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

async function remoteExtraPrices(): Promise<ExtraPriceMap | null> {
  if (!hasServerSupabase()) return null;
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_extra_prices").select("id, daily_try");
  if (error) {
    if (missingTable(error)) return null;
    throw new Error(error.message);
  }
  const rows = (data || []) as { id: string; daily_try: number | string | null }[];
  if (!rows.length) return null;
  const input: Record<string, unknown> = {};
  for (const row of rows) input[row.id] = row.daily_try;
  return normalizeExtraPrices(input);
}

export async function listExtraPrices(): Promise<ExtraPriceMap> {
  const remote = await remoteExtraPrices();
  if (remote) return remote;
  const file = readContentFile();
  if (file.extraPricesConfigured && file.extraPrices) return file.extraPrices;
  return normalizeExtraPrices(null);
}

export async function saveExtraPrices(
  prices: ExtraPriceMap,
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const next = normalizeExtraPrices(prices);
  const store = readContentFile();
  store.extraPricesConfigured = true;
  store.extraPrices = next;
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_extra_prices").upsert(
      (Object.keys(next) as (keyof ExtraPriceMap)[]).map((id) => ({ id, daily_try: next[id] })),
    );
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Paket fiyatları kaydedilemedi. Supabase SQL Editor’da web/supabase/extra-prices.sql dosyasını bir kez çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

const FOOTER_READY = "__ready";

function mapFooterRow(row: {
  id: string;
  href: string;
  label: string | null;
  label_key: string | null;
  body?: string | null;
  i18n?: ServiceI18n | null;
}): FooterService {
  const key = row.label_key || "";
  return {
    id: row.id,
    href: row.href,
    label: row.label || "",
    body: row.body || "",
    labelKey: key === "nav.noCard" || key === "nav.findeks" || key === "nav.longTerm" || key === "nav.corporate" ? key : "",
    i18n: row.i18n && typeof row.i18n === "object" ? row.i18n : {},
  };
}

async function remoteFooterServices(): Promise<{ configured: boolean; items: FooterService[] } | null> {
  if (!hasServerSupabase()) return null;
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_footer_services").select("*").order("sort_order", { ascending: true });
  if (error) {
    if (missingTable(error)) return null;
    throw new Error(error.message);
  }
  const rows = (data || []) as {
    id: string;
    href: string;
    label: string | null;
    label_key: string | null;
    body?: string | null;
    i18n?: ServiceI18n | null;
  }[];
  const items = rows.filter((row) => row.id !== FOOTER_READY).map(mapFooterRow);
  loadServiceSlugMap(items);
  return {
    configured: rows.some((row) => row.id === FOOTER_READY),
    items,
  };
}

export async function listFooterServices(): Promise<{ configured: boolean; items: FooterService[] }> {
  const file = readContentFile();
  const remote = await remoteFooterServices();
  if (remote?.configured) return { configured: true, items: remote.items };
  if (file.footerServicesConfigured) {
    loadServiceSlugMap(file.footerServices);
    return { configured: true, items: file.footerServices };
  }
  return { configured: false, items: DEFAULT_FOOTER_SERVICES };
}

export async function saveFooterServices(
  items: FooterService[],
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const store = readContentFile();
  store.footerServicesConfigured = true;
  store.footerServices = items;
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const removed = await staff.from("site_footer_services").delete().neq("id", "");
    if (removed.error && !missingTable(removed.error)) throw new Error(removed.error.message);
    if (!removed.error) {
      const rows = [
        { id: FOOTER_READY, href: "/", label: "", body: "", label_key: "", sort_order: -1 },
        ...items.map((item, index) => ({
          id: item.id,
          href: item.href,
          label: item.label,
          body: item.body || "",
          label_key: item.labelKey,
          i18n: item.i18n || {},
          sort_order: index,
        })),
      ];
      const inserted = await staff.from("site_footer_services").insert(rows);
      if (inserted.error && !missingTable(inserted.error)) throw new Error(inserted.error.message);
      wroteRemote = !inserted.error;
    }
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Hizmet kaydedilemedi. Supabase SQL Editor’da web/supabase/footer-services.sql dosyasını bir kez çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

const HOME_GAP_ID = "tr";

function mapHomeGapRow(row: {
  title?: string | null;
  p1?: string | null;
  p2?: string | null;
  lead?: string | null;
  close?: string | null;
  items?: unknown;
}): HomeGapCopy | null {
  return normalizeHomeGap({
    title: row.title || "",
    p1: row.p1 || "",
    p2: row.p2 || "",
    lead: row.lead || "",
    close: row.close || "",
    items: row.items,
  });
}

async function remoteHomeGap(): Promise<HomeGapCopy | null | undefined> {
  if (!hasServerSupabase()) return undefined;
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_home_gap").select("*").eq("id", HOME_GAP_ID).maybeSingle();
  if (error) {
    if (missingTable(error)) return undefined;
    throw new Error(error.message);
  }
  if (!data) return null;
  return mapHomeGapRow(data as { title?: string | null; p1?: string | null; p2?: string | null; lead?: string | null; close?: string | null; items?: unknown });
}

export async function listHomeGap(): Promise<HomeGapCopy | null> {
  const remote = await remoteHomeGap();
  if (remote) return remote;
  const file = readContentFile();
  if (file.homeGapConfigured && file.homeGap) return file.homeGap;
  return null;
}

export async function saveHomeGap(
  input: unknown,
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const next = normalizeHomeGap(input);
  if (!next) throw new Error("Başlık en az 8, ilk paragraf en az 20 karakter olmalı.");
  const store = readContentFile();
  store.homeGapConfigured = true;
  store.homeGap = next;
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_home_gap").upsert({
      id: HOME_GAP_ID,
      title: next.title,
      p1: next.p1,
      p2: next.p2,
      lead: next.lead,
      close: next.close,
      items: next.items,
    });
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Metin kaydedilemedi. Supabase SQL Editor’da web/supabase/home-gap.sql dosyasını bir kez çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

export async function resetHomeGap(staff?: SupabaseClient | null): Promise<"both" | "file" | "supabase"> {
  const store = readContentFile();
  store.homeGapConfigured = false;
  store.homeGap = null;
  const wroteFile = writeContentFile(store);

  let wroteRemote = false;
  if (staff) {
    const { error } = await staff.from("site_home_gap").delete().eq("id", HOME_GAP_ID);
    if (error && !missingTable(error)) throw new Error(error.message);
    wroteRemote = !error;
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Metin sıfırlanamadı. Supabase SQL Editor’da web/supabase/home-gap.sql dosyasını bir kez çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

export async function footerServicePage(slug: string): Promise<FooterService | null> {
  if (!slug || slug.includes("/") || slug.length > 80) return null;
  const { items } = await listFooterServices();
  const found = items.find((item) => {
    if (!item.body.trim()) return false;
    const href = item.href.split("?")[0].replace(/\/$/, "");
    if (href === `/${slug}`) return true;
    return Object.values(item.i18n || {}).some((copy) => copy?.slug === slug);
  });
  return found ?? null;
}
