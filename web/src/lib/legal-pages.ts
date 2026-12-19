import type { LegalBlock } from "@/components/content/LegalPage";
import type { Locale } from "@/lib/i18n";
import { CONTRACT } from "@/lib/legal/contract";
import { KVKK } from "@/lib/legal/kvkk";
import { PRIVACY } from "@/lib/legal/privacy";
import { TERMS } from "@/lib/legal/terms";

export const LEGAL_PAGE_IDS = ["terms", "contract", "privacy", "kvkk"] as const;
export type LegalPageId = (typeof LEGAL_PAGE_IDS)[number];

export const LEGAL_PAGE_LABELS: Record<LegalPageId, string> = {
  terms: "Kiralama Koşulları",
  contract: "Kiralama Sözleşmesi",
  privacy: "Gizlilik Politikası",
  kvkk: "Kişisel Verilerin Korunması",
};

const LOCALES: Locale[] = ["tr", "en", "de", "ar", "ru"];

const DEFAULTS: Record<LegalPageId, Record<Locale, LegalBlock[]>> = {
  terms: TERMS,
  contract: CONTRACT,
  privacy: PRIVACY,
  kvkk: KVKK,
};

export function isLegalPageId(value: string): value is LegalPageId {
  return (LEGAL_PAGE_IDS as readonly string[]).includes(value);
}

export function isLegalLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function defaultLegalCopy(id: LegalPageId): Record<Locale, LegalBlock[]> {
  return DEFAULTS[id];
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim().slice(0, max) : "";
}

export function normalizeLegalBlocks(value: unknown): LegalBlock[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 250) return null;
  const blocks: LegalBlock[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const row = item as { h2?: unknown; p?: unknown; ul?: unknown; ol?: unknown };
    if (typeof row.h2 === "string") {
      const h2 = cleanText(row.h2, 180);
      if (!h2) return null;
      blocks.push({ h2 });
      continue;
    }
    if (typeof row.p === "string") {
      const p = cleanText(row.p, 4000);
      if (!p) return null;
      blocks.push({ p });
      continue;
    }
    const list = Array.isArray(row.ul) ? row.ul : Array.isArray(row.ol) ? row.ol : null;
    if (!list) return null;
    const items = list.map((entry) => cleanText(entry, 1000)).filter(Boolean).slice(0, 40);
    if (items.length === 0) return null;
    blocks.push(Array.isArray(row.ul) ? { ul: items } : { ol: items });
  }
  return blocks;
}

