import type { SupabaseClient } from "@supabase/supabase-js";
import type { LegalBlock } from "@/components/content/LegalPage";
import type { Locale } from "@/lib/i18n";
import {
  defaultLegalCopy,
  isLegalLocale,
  isLegalPageId,
  normalizeLegalBlocks,
  type LegalPageId,
} from "@/lib/legal-pages";
import { createServerSupabase, hasServerSupabase } from "@/lib/supabase/server";

function missingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const message = error.message || "";
  return error.code === "42P01" || error.code === "PGRST205" || /schema cache|does not exist|could not find the table/i.test(message);
}

export async function loadLegalCopy(id: LegalPageId): Promise<Record<Locale, LegalBlock[]>> {
  const copy = { ...defaultLegalCopy(id) };
  if (!hasServerSupabase()) return copy;
  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase.from("site_legal_pages").select("locale, blocks").eq("id", id);
    if (error || !data) return copy;
    for (const row of data as Array<{ locale: string; blocks: unknown }>) {
      if (!isLegalLocale(row.locale)) continue;
      const blocks = normalizeLegalBlocks(row.blocks);
      if (blocks) copy[row.locale] = blocks;
    }
  } catch {
    return copy;
  }
  return copy;
}

export async function listLegalOverrides(): Promise<Array<{ id: LegalPageId; locale: Locale; blocks: LegalBlock[] }>> {
  if (!hasServerSupabase()) return [];
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_legal_pages").select("id, locale, blocks");
  if (error) {
    if (missingTable(error)) return [];
    throw new Error(error.message);
  }
  const rows: Array<{ id: LegalPageId; locale: Locale; blocks: LegalBlock[] }> = [];
  for (const row of (data || []) as Array<{ id: string; locale: string; blocks: unknown }>) {
    if (!isLegalPageId(row.id) || !isLegalLocale(row.locale)) continue;
    const blocks = normalizeLegalBlocks(row.blocks);
    if (blocks) rows.push({ id: row.id, locale: row.locale, blocks });
  }
  return rows;
}

export async function saveLegalPage(
  id: LegalPageId,
  locale: Locale,
  blocks: unknown,
  staff: SupabaseClient,
): Promise<void> {
  const next = normalizeLegalBlocks(blocks);
  if (!next) throw new Error("Metin boş olamaz. Başlık, paragraf veya liste gerekli.");
  const { error } = await staff.from("site_legal_pages").upsert({
    id,
    locale,
    blocks: next,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    if (missingTable(error)) {
      throw new Error("Kayıt için Supabase SQL Editor’da web/supabase/legal-pages.sql dosyasını bir kez çalıştırın.");
    }
    throw new Error(error.message);
  }
}

export async function resetLegalPage(id: LegalPageId, locale: Locale, staff: SupabaseClient): Promise<void> {
  const { error } = await staff.from("site_legal_pages").delete().eq("id", id).eq("locale", locale);
  if (error) {
    if (missingTable(error)) {
      throw new Error("Kayıt için Supabase SQL Editor’da web/supabase/legal-pages.sql dosyasını bir kez çalıştırın.");
    }
    throw new Error(error.message);
  }
}
