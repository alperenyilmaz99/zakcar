import type { SupabaseClient } from "@supabase/supabase-js";
import { SERVICE_LOCALES, type FooterService, type ServiceI18n, type ServiceLocale } from "@/lib/footer-services";
import { rememberServiceI18n } from "@/lib/service-slugs";

type OpenAiResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string };
};

function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/\r\n/g, "\n")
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
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 8000,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const payload = (await response.json()) as OpenAiResponse;
  if (!response.ok) throw new Error(payload.error?.message || "OpenAI yanıt vermedi.");
  const text = payload.choices?.[0]?.message?.content || "";
  if (!text.trim()) throw new Error("OpenAI metin döndürmedi.");
  return extractJson(text);
}

function asCopy(value: unknown, service: FooterService, locale: ServiceLocale): ServiceI18n[ServiceLocale] {
  const row = (value && typeof value === "object" ? value : {}) as { label?: string; body?: string; slug?: string };
  const canonical = service.href.replace(/^\//, "");
  return {
    label: clean(row.label, 80) || service.label,
    body: clean(row.body, 5000) || service.body,
    slug: slugify(clean(row.slug, 90)) || canonical,
  };
}

const STATIC_SERVICE_HREFS = new Set(["/yilbasi-arac-kiralama", "/gecici-kimlik-belgesi-ile-arac-kiralama"]);

export function serviceNeedsTranslation(service: FooterService): boolean {
  if (service.labelKey || !service.href.startsWith("/") || STATIC_SERVICE_HREFS.has(service.href)) return false;
  return SERVICE_LOCALES.some((locale) => !service.i18n?.[locale]?.label);
}

export async function translateService(service: FooterService): Promise<ServiceI18n> {
  const prompt = `Translate this ZakCar car-rental service page from Turkish into English, German, Arabic and Russian.
Keep the same meaning. Do not add prices, offices or promises that are not in the source.
Also write a short URL slug for each language. English and German slugs use latin letters and hyphens. Arabic and Russian slugs may use their own letters and hyphens. No spaces, no slash.

Return only this JSON:
{"en":{"label":"","body":"","slug":""},"de":{"label":"","body":"","slug":""},"ar":{"label":"","body":"","slug":""},"ru":{"label":"","body":"","slug":""}}

Label: ${service.label}
Body:
${service.body || service.label}`;

  const data = (await ask(prompt)) as Partial<Record<ServiceLocale, unknown>>;
  const i18n: ServiceI18n = {};
  const used = new Set<string>([service.href.replace(/^\//, "")]);
  for (const locale of SERVICE_LOCALES) {
    const copy = asCopy(data[locale], service, locale);
    if (!copy) continue;
    let slug = copy.slug;
    let n = 2;
    while (used.has(slug)) {
      slug = `${copy.slug.slice(0, 74)}-${n}`;
      n += 1;
    }
    used.add(slug);
    i18n[locale] = { ...copy, slug };
  }
  rememberServiceI18n(service.href, i18n);
  return i18n;
}

export async function translateAndStoreService(
  service: FooterService,
  staff: SupabaseClient,
): Promise<ServiceI18n> {
  const i18n = await translateService(service);
  const { error } = await staff.from("site_footer_services").update({ i18n }).eq("id", service.id);
  if (error && !/i18n|schema cache|PGRST204|42703|could not find/i.test(error.message || "")) {
    throw new Error(error.message);
  }
  if (error) throw new Error("Çeviri için site_footer_services tablosuna i18n sütunu gerekli.");
  return i18n;
}
