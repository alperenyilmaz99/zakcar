import { NextResponse } from "next/server";
import { listExtraPrices } from "@/lib/generated-content";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const prices = await listExtraPrices();
    return NextResponse.json({ prices });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Paket fiyatları okunamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
