import { NextResponse } from "next/server";
import { parseExtraPriceInput } from "@/lib/extra-prices";
import { listExtraPrices, saveExtraPrices } from "@/lib/generated-content";
import { bearerToken, createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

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

export async function GET(req: Request) {
  const staff = await staffClient(req);
  if (!staff) return NextResponse.json({ error: "Personel oturumu gerekli." }, { status: 401 });
  try {
    const prices = await listExtraPrices();
    return NextResponse.json({ prices });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Paket fiyatları okunamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const staff = await staffClient(req);
  if (!staff) return NextResponse.json({ error: "Personel oturumu gerekli." }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  const parsed = parseExtraPriceInput(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    const stored = await saveExtraPrices(parsed.prices, staff);
    return NextResponse.json({ stored, prices: parsed.prices });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Paket fiyatları kaydedilemedi.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
