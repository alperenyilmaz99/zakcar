import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getAllBlogPosts } from "@/lib/blog";
import type { BlogBlock } from "@/lib/blog-types";
import {
  coverForSlug,
  deleteManagedPost,
  deleteManagedReview,
  listGeneratedPosts,
  listHiddenKeys,
  deleteHeroLine,
  listFooterServices,
  listHeroLines,
  listHeroOrder,
  listHomeGap,
  listReviews,
  saveGeneratedPost,
  saveGeneratedReview,
  saveFooterServices,
  saveHeroLine,
  saveHeroOrder,
  resetHomeGap,
  saveHomeGap,
  listPopularVehicleSlugs,
  savePopularVehicleSlugs,
} from "@/lib/generated-content";
import { saveVehicleOrder } from "@/lib/vehicle-order-store";
import { isLegalLocale, isLegalPageId } from "@/lib/legal-pages";
import { listLegalOverrides, resetLegalPage, saveLegalPage } from "@/lib/legal-pages-store";
import { deletePanelFaq, listPanelFaqs, savePanelFaq } from "@/lib/faq-store";
import { heroSlideOrder } from "@/lib/hero-order";
import { pickPopularVehicles } from "@/lib/popular-vehicles";
import { loadPublicVehicles } from "@/lib/public-vehicles";
import type { FooterService } from "@/lib/footer-services";
import { builtinHomeGap } from "@/lib/home-gap";
import { HOME_REVIEW_CARDS } from "@/lib/home-reviews";
import { bearerToken, createServerSupabase } from "@/lib/supabase/server";
import { translateAndStorePost } from "@/lib/blog-i18n";
import { serviceNeedsTranslation, translateAndStoreService } from "@/lib/service-i18n";

export const dynamic = "force-dynamic";

const PLACES = ["Sabiha Gökçen", "İstanbul Havalimanı", "Merkez Ofis"] as const;

async function staffClient(req: Request) {
  const token = bearerToken(req);
  if (!token) return null;
  const supabase = createServerSupabase(token);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: staff } = await supabase
    .from("staff_profiles")
    .select("id, is_active")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!staff?.is_active) return null;
  return supabase;
}

function normalizeServiceHref(value: string): string {
  const href = value.trim();
  if (/^https:\/\/[^\s]+$/i.test(href)) return href.slice(0, 240);
  if (/^\/[A-Za-z0-9\-._~/?#=&%]+$/.test(href)) return href.slice(0, 240);
  return "";
}

function slugify(title: string): string {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", i̇: "i", ö: "o", ş: "s", ü: "u" };
  return title
    .toLocaleLowerCase("tr")
    .split("")
    .map((char) => map[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
}

function coverUrl(value: string | undefined): string | null {
  const image = (value || "").trim();
  if (!image || image.length > 500 || image.includes("..")) return null;
  if (image.startsWith("/assets/")) return image;
  try {
    const url = new URL(image);
    if (url.protocol !== "https:") return null;
    if (!url.pathname.includes("/storage/v1/object/public/promo-covers/")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function blocksFromBody(body: string): BlogBlock[] {
  const parts = body
    .split(/\n{2,}/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return parts.map((text) => ({ type: "paragraph", text: text.slice(0, 2000) }));
}

export async function GET(req: Request) {
  const staff = await staffClient(req);
  if (!staff) return NextResponse.json({ error: "Personel oturumu gerekli." }, { status: 401 });
  try {
    const [generated, reviews, hiddenPosts, hiddenReviews] = await Promise.all([
      listGeneratedPosts(),
      listReviews(),
      listHiddenKeys("post"),
      listHiddenKeys("review"),
    ]);
    const hiddenPostSet = new Set(hiddenPosts);
    const hiddenReviewSet = new Set(hiddenReviews);
    const generatedSlugs = new Set(generated.map((post) => post.slug));
    const posts = [
      ...generated
        .filter((post) => !hiddenPostSet.has(post.slug))
        .map((post) => ({ slug: post.slug, title: post.title, excerpt: post.excerpt, image: post.image, source: "panel" as const })),
      ...getAllBlogPosts()
        .filter((post) => !generatedSlugs.has(post.slug) && !hiddenPostSet.has(post.slug))
        .map((post) => ({ slug: post.slug, title: post.title, excerpt: post.excerpt, image: post.image, source: "site" as const })),
    ];
    const reviewRows = [
      ...reviews.map((review) => ({ ...review, source: "panel" as const })),
      ...HOME_REVIEW_CARDS.filter((card) => !hiddenReviewSet.has(card.id)).map((card) => ({
        id: card.id,
        author: card.author,
        location: card.copy.tr.place,
        rating: 5,
        body: card.copy.tr.body,
        createdAt: "",
        source: "site" as const,
      })),
    ];
    const heroLines = await listHeroLines();
    const heroOrder = heroSlideOrder(
      heroLines.map((line) => line.id),
      await listHeroOrder(),
    );
    const footerServices = await listFooterServices();
    for (const service of footerServices.items) {
      if (!serviceNeedsTranslation(service)) continue;
      try {
        service.i18n = await translateAndStoreService(service, staff);
      } catch {
        /* çeviri sonraki açılışta yeniden denenir */
      }
    }
    const catalog = await loadPublicVehicles();
    const storedPopular = await listPopularVehicleSlugs();
    const homeGap = await listHomeGap();
    const legalPages = await listLegalOverrides();
    const faqs = await listPanelFaqs();
    const popular = pickPopularVehicles(catalog, storedPopular);
    const vehicleChoices = catalog.map((vehicle) => ({
      slug: vehicle.slug,
      name: vehicle.name.replace(/ araç kiralama$/i, ""),
    }));
    return NextResponse.json({
      posts,
      reviews: reviewRows,
      heroLines,
      heroOrder,
      footerServices: footerServices.items,
      popularVehicles: { configured: storedPopular.configured, slugs: popular.map((vehicle) => vehicle.slug) },
      vehicleChoices,
      homeGap: { configured: Boolean(homeGap), copy: homeGap || builtinHomeGap() },
      legalPages,
      faqs,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "İçerik okunamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const staff = await staffClient(req);
  if (!staff) return NextResponse.json({ error: "Personel oturumu gerekli." }, { status: 401 });

  let body: {
    kind?: string;
    title?: string;
    excerpt?: string;
    body?: string;
    image?: string;
    slug?: string;
    author?: string;
    location?: string;
    rating?: number;
    id?: string;
    ids?: string[];
    slugs?: string[];
    before?: string;
    accent?: string;
    after?: string;
    sub?: string;
    tag?: string;
    pill?: boolean;
    href?: string;
    copy?: unknown;
    locale?: string;
    blocks?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  try {
    if (body.kind === "blog") {
      const title = (body.title || "").replace(/\s+/g, " ").trim();
      const excerpt = (body.excerpt || "").replace(/\s+/g, " ").trim();
      const blocks = blocksFromBody(body.body || "");
      if (title.length < 8) return NextResponse.json({ error: "Başlık en az 8 karakter olmalı." }, { status: 400 });
      if (excerpt.length < 20) return NextResponse.json({ error: "Özet en az 20 karakter olmalı." }, { status: 400 });
      if (!blocks.length || blocks.reduce((sum, block) => sum + block.text.length, 0) < 40) {
        return NextResponse.json({ error: "Yazı metni çok kısa." }, { status: 400 });
      }
      const used = new Set([...getAllBlogPosts().map((post) => post.slug), ...(await listGeneratedPosts()).map((post) => post.slug)]);
      let slug = slugify(title);
      if (!slug) return NextResponse.json({ error: "Yazı adresi üretilemedi." }, { status: 400 });
      let n = 2;
      while (used.has(slug)) {
        slug = `${slugify(title).slice(0, 68)}-${n}`;
        n += 1;
      }
      const uploaded = coverUrl(body.image);
      if (body.image?.trim() && !uploaded) {
        return NextResponse.json({ error: "Kapak görseli kaydedilemedi." }, { status: 400 });
      }
      const post = {
        slug,
        title: title.slice(0, 120),
        excerpt: excerpt.slice(0, 220),
        image: uploaded || coverForSlug(slug),
        blocks,
        createdAt: new Date().toISOString(),
      };
      const stored = await saveGeneratedPost(post, staff);
      let translated = false;
      let translationError = "";
      try {
        await translateAndStorePost(post, staff);
        translated = true;
      } catch (error) {
        translationError = error instanceof Error ? error.message : "Çeviri yapılamadı.";
      }
      return NextResponse.json({ stored, translated, translationError });
    }

    if (body.kind === "blog-cover") {
      const slug = (body.slug || "").trim();
      const image = coverUrl(body.image);
      if (!/^[a-z0-9-]{2,80}$/.test(slug)) return NextResponse.json({ error: "Yazı bulunamadı." }, { status: 400 });
      if (!image) return NextResponse.json({ error: "Kapak görseli gerekli." }, { status: 400 });
      const post = (await listGeneratedPosts()).find((item) => item.slug === slug);
      if (!post) return NextResponse.json({ error: "Yalnızca panelden eklenen yazıların kapağı değişir." }, { status: 404 });
      const stored = await saveGeneratedPost({ ...post, image }, staff);
      return NextResponse.json({ stored });
    }

    if (body.kind === "review") {
      const author = (body.author || "").replace(/\s+/g, " ").trim();
      const text = (body.body || "").replace(/\s+/g, " ").trim();
      const location = PLACES.find((place) => place === (body.location || "").trim()) || "";
      const rating = Number(body.rating);
      if (!/^[A-Za-zÇĞİÖŞÜçğıöşü][A-Za-zÇĞİÖŞÜçğıöşü.'\- ]{1,40}$/.test(author)) {
        return NextResponse.json({ error: "Yazar adı geçersiz." }, { status: 400 });
      }
      if (!location) return NextResponse.json({ error: "Ofis seçin." }, { status: 400 });
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return NextResponse.json({ error: "Yıldız 1 ile 5 arasında olmalı." }, { status: 400 });
      }
      if (text.length < 20) return NextResponse.json({ error: "Yorum en az 20 karakter olmalı." }, { status: 400 });
      const stored = await saveGeneratedReview(
        {
          id: randomUUID(),
          author: author.slice(0, 40),
          location,
          rating,
          body: text.slice(0, 800),
          createdAt: new Date().toISOString(),
        },
        staff,
      );
      return NextResponse.json({ stored });
    }

    if (body.kind === "hero") {
      const before = (body.before || "").replace(/\s+/g, " ").trim();
      const accent = (body.accent || "").replace(/\s+/g, " ").trim();
      const after = (body.after || "").replace(/\s+/g, " ").trim();
      const sub = (body.sub || "").replace(/\s+/g, " ").trim();
      if (before.length < 2) return NextResponse.json({ error: "Başlık en az 2 karakter olmalı." }, { status: 400 });
      if (sub.length < 8) return NextResponse.json({ error: "Alt cümle en az 8 karakter olmalı." }, { status: 400 });
      const id = (body.id || "").trim() || randomUUID();
      const existing = (await listHeroLines()).find((line) => line.id === id);
      const stored = await saveHeroLine(
        {
          id,
          before: before.slice(0, 80),
          accent: accent.slice(0, 40),
          after: after.slice(0, 40),
          sub: sub.slice(0, 180),
          tag: "",
          pill: false,
          createdAt: existing?.createdAt || new Date().toISOString(),
        },
        staff,
      );
      const order = await listHeroOrder();
      if (order.length && !order.includes(id)) await saveHeroOrder([...order, id], staff);
      return NextResponse.json({ stored });
    }

    if (body.kind === "hero-order") {
      const ids = Array.isArray(body.ids)
        ? body.ids.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
        : [];
      if (!ids.length) return NextResponse.json({ error: "Sıra boş olamaz." }, { status: 400 });
      const stored = await saveHeroOrder(ids, staff);
      return NextResponse.json({ stored });
    }

    if (body.kind === "popular-vehicles") {
      const slugs = Array.isArray(body.slugs) ? body.slugs.filter((item): item is string => typeof item === "string") : [];
      const catalog = (await loadPublicVehicles()).map((vehicle) => vehicle.slug);
      const stored = await savePopularVehicleSlugs(slugs, catalog, staff);
      return NextResponse.json({ stored });
    }

    if (body.kind === "vehicle-order") {
      const slugs = Array.isArray(body.slugs) ? body.slugs.filter((item): item is string => typeof item === "string") : [];
      const catalog = (await loadPublicVehicles()).map((vehicle) => vehicle.slug);
      const stored = await saveVehicleOrder(slugs, catalog, staff);
      return NextResponse.json({ stored });
    }

    if (body.kind === "home-gap") {
      const stored = await saveHomeGap(body.copy, staff);
      return NextResponse.json({ stored });
    }

    if (body.kind === "home-gap-reset") {
      const stored = await resetHomeGap(staff);
      return NextResponse.json({ stored });
    }

    if (body.kind === "legal-page") {
      const id = (body.id || "").trim();
      const locale = (body.locale || "").trim();
      if (!isLegalPageId(id) || !isLegalLocale(locale)) {
        return NextResponse.json({ error: "Sayfa veya dil geçersiz." }, { status: 400 });
      }
      await saveLegalPage(id, locale, body.blocks, staff);
      return NextResponse.json({ stored: "supabase" });
    }

    if (body.kind === "faq") {
      await savePanelFaq(body.title || "", body.body || "", staff);
      return NextResponse.json({ stored: "supabase" });
    }

    if (body.kind === "footer-service") {
      const label = (body.title || "").replace(/\s+/g, " ").trim();
      const href = normalizeServiceHref(body.href || "");
      const text = (body.excerpt || "").replace(/\r\n/g, "\n").trim();
      if (label.length < 2) return NextResponse.json({ error: "Hizmet adı en az 2 karakter olmalı." }, { status: 400 });
      if (!href) return NextResponse.json({ error: "Bağlantı / ile ya da https:// ile başlamalı." }, { status: 400 });
      if (text && text.length < 8) return NextResponse.json({ error: "Sayfa metni en az 8 karakter olmalı." }, { status: 400 });
      if (text && !/^\/[a-z0-9-]{2,80}$/.test(href)) {
        return NextResponse.json({ error: "Metin yazdıysanız bağlantı yeni bir sayfa adresi olmalı. Örnek: /havaalani-transfer" }, { status: 400 });
      }
      const current = await listFooterServices();
      if (current.items.some((item) => item.href === href)) {
        return NextResponse.json({ error: "Bu bağlantı footer’da zaten var." }, { status: 400 });
      }
      const next: FooterService = { id: randomUUID(), href, label: label.slice(0, 60), body: text.slice(0, 5000), labelKey: "" };
      const stored = await saveFooterServices([...current.items, next], staff);
      let translated = false;
      let translationError = "";
      if (serviceNeedsTranslation(next)) {
        try {
          next.i18n = await translateAndStoreService(next, staff);
          translated = true;
        } catch (error) {
          translationError = error instanceof Error ? error.message : "Çeviri yapılamadı.";
        }
      }
      return NextResponse.json({ stored, translated, translationError });
    }

    return NextResponse.json({ error: "Kayıt türü geçersiz." }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kaydedilemedi.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const staff = await staffClient(req);
  if (!staff) return NextResponse.json({ error: "Personel oturumu gerekli." }, { status: 401 });

  let body: { kind?: string; slug?: string; id?: string; locale?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  try {
    if (body.kind === "legal-page") {
      const id = (body.id || "").trim();
      const locale = (body.locale || "").trim();
      if (!isLegalPageId(id) || !isLegalLocale(locale)) {
        return NextResponse.json({ error: "Sayfa veya dil geçersiz." }, { status: 400 });
      }
      await resetLegalPage(id, locale, staff);
      return NextResponse.json({ ok: true });
    }

    if (body.kind === "faq") {
      const id = (body.id || "").trim();
      if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Soru bulunamadı." }, { status: 400 });
      await deletePanelFaq(id, staff);
      return NextResponse.json({ ok: true });
    }

    if (body.kind === "blog") {
      const slug = (body.slug || "").trim();
      if (!/^[a-z0-9-]{2,80}$/.test(slug)) return NextResponse.json({ error: "Yazı bulunamadı." }, { status: 400 });
      const onSite = getAllBlogPosts().some((post) => post.slug === slug);
      await deleteManagedPost(slug, staff, onSite);
      return NextResponse.json({ ok: true });
    }
    if (body.kind === "review") {
      const id = (body.id || "").trim();
      if (!id) return NextResponse.json({ error: "Yorum bulunamadı." }, { status: 400 });
      await deleteManagedReview(id, staff, id.startsWith("builtin-"));
      return NextResponse.json({ ok: true });
    }
    if (body.kind === "hero") {
      const id = (body.id || "").trim();
      if (!id) return NextResponse.json({ error: "Cümle bulunamadı." }, { status: 400 });
      await deleteHeroLine(id, staff);
      return NextResponse.json({ ok: true });
    }
    if (body.kind === "footer-service") {
      const id = (body.id || "").trim();
      if (!id) return NextResponse.json({ error: "Hizmet bulunamadı." }, { status: 400 });
      const current = await listFooterServices();
      if (!current.items.some((item) => item.id === id)) {
        return NextResponse.json({ error: "Hizmet bulunamadı." }, { status: 404 });
      }
      await saveFooterServices(
        current.items.filter((item) => item.id !== id),
        staff,
      );
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Kayıt türü geçersiz." }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Silinemedi.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
