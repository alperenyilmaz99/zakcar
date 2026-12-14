import fs from "fs";
import path from "path";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { StoredPost } from "@/lib/content-types";
import { rememberPostTranslation } from "@/lib/blog-translate";
import { BLOG_LOCALES, loadBlogSlugMap, rememberBlogSlugs, type BlogLocale, type BlogSlugMap } from "@/lib/blog-slugs";

type LocaleCopy = {
  title: string;
  excerpt: string;
  slug: string;
  blocks: { text: string }[];
};

export type PostI18n = Partial<Record<BlogLocale, LocaleCopy>>;

type OpenAiResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string };
};

function panelPath(): string {
  const candidates = [
    path.join(process.cwd(), "src", "data", "blog-translations", "panel.json"),
    path.join(process.cwd(), "web", "src", "data", "blog-translations", "panel.json"),
  ];
  const dir = candidates.find((item) => fs.existsSync(path.dirname(item))) || candidates[0];
  return dir;
}

function readPanel(): { posts: Record<string, PostI18n> } {
  try {
    const parsed = JSON.parse(fs.readFileSync(panelPath(), "utf8")) as { posts?: Record<string, PostI18n> };
    return { posts: parsed.posts || {} };
  } catch {
    return { posts: {} };
  }
}

function writePanel(posts: Record<string, PostI18n>) {
  const file = panelPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ posts }, null, 2) + "\n", "utf8");
}

function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function slugify(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced?.[1] ?? text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Model geçerli JSON döndürmedi.");
  return JSON.parse(raw.slice(start, end + 1)) as unknown;
}

async function ask(prompt: string): Promise<unknown> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error("OPENAI_API_KEY tanımlı değil.");
  const model = process.env.OPENAI_CHAT_MODEL?.trim() || "gpt-4.1-mini";
  const call = (tokenField: "max_completion_tokens" | "max_tokens") =>
    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        [tokenField]: 6000,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    });
  let response = await call("max_completion_tokens");
  if (response.status === 400) {
    const peek = (await response.clone().json().catch(() => null)) as OpenAiResponse | null;
    if (/max_completion_tokens|max_tokens|unsupported_parameter|temperature/i.test(peek?.error?.message || "")) {
      response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          max_tokens: 6000,
          response_format: { type: "json_object" },
          messages: [{ role: "user", content: prompt }],
        }),
      });
    }
  }
  const payload = (await response.json()) as OpenAiResponse;
  if (!response.ok) throw new Error(payload.error?.message || "OpenAI yanıt vermedi.");
  const text = payload.choices?.[0]?.message?.content || "";
  if (!text.trim()) throw new Error("OpenAI metin döndürmedi.");
  return extractJson(text);
}

function takenSlugs(canonical: string): Set<string> {
  const panel = readPanel().posts;
  const used = new Set<string>([canonical]);
  for (const [slug, copy] of Object.entries(panel)) {
    used.add(slug);
    for (const locale of BLOG_LOCALES) {
      const item = copy?.[locale]?.slug;
      if (item) used.add(item);
    }
  }
  return used;
}

function uniqueSlug(wanted: string, canonical: string, used: Set<string>): string {
  const base = slugify(wanted) || canonical;
  let slug = base;
  let n = 2;
  while (used.has(slug) && slug !== canonical) {
    slug = `${base.slice(0, 74)}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

function asCopy(value: unknown, source: StoredPost, locale: BlogLocale, used: Set<string>): LocaleCopy {
  const row = (value && typeof value === "object" ? value : {}) as {
    title?: string;
    excerpt?: string;
    slug?: string;
    blocks?: unknown;
  };
  const texts = Array.isArray(row.blocks) ? row.blocks.map((item) => clean(item, 700)) : [];
  const blocks = source.blocks.map((block, index) => ({ text: texts[index] || block.text }));
  const title = clean(row.title, 140) || source.title;
  const excerpt = clean(row.excerpt, 240) || source.excerpt;
  return {
    title,
    excerpt,
    slug: uniqueSlug(clean(row.slug, 90) || title, source.slug, used),
    blocks,
  };
}

export function loadStoredBlogI18n() {
  const panel = readPanel();
  for (const [slug, i18n] of Object.entries(panel.posts)) hydratePostI18n(slug, i18n);
}

export function hydratePostI18n(slug: string, i18n: PostI18n | null | undefined) {
  if (!i18n) return;
  const slugs: BlogSlugMap = {};
  for (const locale of BLOG_LOCALES) {
    const copy = i18n[locale];
    if (!copy?.title) continue;
    rememberPostTranslation(locale, slug, { title: copy.title, excerpt: copy.excerpt, blocks: copy.blocks });
    if (copy.slug) slugs[locale] = copy.slug;
  }
  if (Object.keys(slugs).length) rememberBlogSlugs(slug, slugs);
}

export async function translateAndStorePost(post: StoredPost, staff?: SupabaseClient | null): Promise<void> {
  const source = post.blocks.map((block) => block.text);
  const prompt = `Translate this ZakCar blog post from Turkish into English, German, Arabic and Russian.
Keep the same meaning and the same number of blocks, in the same order. Do not add cities, prices, offices or services that are not in the source.
Also write a short URL slug for each language. English and German slugs use latin letters and hyphens. Arabic and Russian slugs may use their own letters and hyphens. No spaces, no slash.

Return only this JSON:
{"en":{"title":"","excerpt":"","slug":"","blocks":[""]},"de":{"title":"","excerpt":"","slug":"","blocks":[""]},"ar":{"title":"","excerpt":"","slug":"","blocks":[""]},"ru":{"title":"","excerpt":"","slug":"","blocks":[""]}}

Title: ${post.title}
Excerpt: ${post.excerpt}
Blocks:
${JSON.stringify(source)}`;

  const data = (await ask(prompt)) as Partial<Record<BlogLocale, unknown>>;
  const used = takenSlugs(post.slug);
  const i18n: PostI18n = {};
  for (const locale of BLOG_LOCALES) {
    i18n[locale] = asCopy(data[locale], post, locale, used);
  }
  const panel = readPanel();
  panel.posts[post.slug] = i18n;
  try {
    writePanel(panel.posts);
  } catch {
    /* canlı ortam dosyaya yazamayabilir */
  }
  hydratePostI18n(post.slug, i18n);
  const slugs = slugMap(i18n);
  loadBlogSlugMap({ [post.slug]: slugs });
  writeSlugMap(post.slug, slugs);

  if (!staff) return;
  const { error } = await staff.from("site_posts").update({ i18n }).eq("slug", post.slug);
  if (error && !/i18n|schema cache|PGRST204|42703|could not find/i.test(error.message || "")) {
    throw new Error(error.message);
  }
}

function writeSlugMap(canonical: string, slugs: BlogSlugMap) {
  const candidates = [
    path.join(process.cwd(), "src", "data", "blog-slug-map.json"),
    path.join(process.cwd(), "web", "src", "data", "blog-slug-map.json"),
  ];
  const file = candidates.find((item) => fs.existsSync(item));
  if (!file) return;
  try {
    const current = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, BlogSlugMap>;
    current[canonical] = { ...current[canonical], ...slugs };
    fs.writeFileSync(file, JSON.stringify(current, null, 2) + "\n", "utf8");
  } catch {
    /* canlı ortam dosyaya yazamayabilir */
  }
}

function slugMap(i18n: PostI18n): BlogSlugMap {
  const slugs: BlogSlugMap = {};
  for (const locale of BLOG_LOCALES) {
    const slug = i18n[locale]?.slug;
    if (slug) slugs[locale] = slug;
  }
  return slugs;
}
