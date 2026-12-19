import type { SupabaseClient } from "@supabase/supabase-js";
import { createServerSupabase, hasServerSupabase } from "@/lib/supabase/server";

export type PanelFaq = {
  id: string;
  question: string;
  answer: string;
  createdAt: string;
};

function missingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const message = error.message || "";
  return error.code === "42P01" || error.code === "PGRST205" || /schema cache|does not exist|could not find the table/i.test(message);
}

export async function listPanelFaqs(): Promise<PanelFaq[]> {
  if (!hasServerSupabase()) return [];
  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase
      .from("site_faq_items")
      .select("id, question, answer, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      if (missingTable(error)) return [];
      return [];
    }
    return ((data || []) as Array<{ id: string; question: string; answer: string; created_at: string }>).map((row) => ({
      id: row.id,
      question: row.question,
      answer: row.answer,
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function savePanelFaq(question: string, answer: string, staff: SupabaseClient): Promise<void> {
  const q = question.replace(/\s+/g, " ").trim();
  const a = answer.replace(/\r\n/g, "\n").trim();
  if (q.length < 8) throw new Error("Soru en az 8 karakter olmalı.");
  if (a.length < 12) throw new Error("Cevap en az 12 karakter olmalı.");
  const { error } = await staff.from("site_faq_items").insert({
    question: q.slice(0, 220),
    answer: a.slice(0, 4000),
  });
  if (error) {
    if (missingTable(error)) {
      throw new Error("Kayıt için Supabase SQL Editor’da web/supabase/faq-items.sql dosyasını bir kez çalıştırın.");
    }
    throw new Error(error.message);
  }
}

export async function deletePanelFaq(id: string, staff: SupabaseClient): Promise<void> {
  const { error } = await staff.from("site_faq_items").delete().eq("id", id);
  if (error) {
    if (missingTable(error)) {
      throw new Error("Kayıt için Supabase SQL Editor’da web/supabase/faq-items.sql dosyasını bir kez çalıştırın.");
    }
    throw new Error(error.message);
  }
}
