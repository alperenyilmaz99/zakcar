import { NextResponse } from "next/server";
import { localeFromNotes } from "@/lib/reservation-copy";
import { sendReservationDecisionMail } from "@/lib/reservation-mail";
import { bearerToken, createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type NameRow = { name: string | null };
type CustomerRow = { full_name: string | null; phone: string | null; email: string | null };
type ModelRow = { name: string | null };
type FleetRow = { vehicle_models: ModelRow | ModelRow[] | null };
type DecisionRow = {
  id: string;
  pnr: string;
  status: string;
  approved_at: string | null;
  start_at: string;
  end_at: string;
  notes: string | null;
  customers: CustomerRow | CustomerRow[] | null;
  pickup: NameRow | NameRow[] | null;
  dropoff: NameRow | NameRow[] | null;
  fleet_vehicles: FleetRow | FleetRow[] | null;
};

function one<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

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

export async function POST(req: Request) {
  const supabase = await staffClient(req);
  if (!supabase) return NextResponse.json({ error: "Personel oturumu gerekli." }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { id?: string; action?: string } | null;
  const id = body?.id?.trim() || "";
  const action = body?.action;
  if (!id || (action !== "approve" && action !== "cancel")) {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("rentals")
    .select(
      `id, pnr, status, approved_at, start_at, end_at, notes,
       customers (full_name, phone, email),
       pickup:offices!pickup_office_id (name),
       dropoff:offices!dropoff_office_id (name),
       fleet_vehicles (vehicle_models (name))`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Rezervasyon bulunamadı." }, { status: 404 });

  const row = data as DecisionRow;
  if (action === "approve") {
    if (row.status !== "bekliyor") {
      return NextResponse.json({ error: "Yalnızca bekleyen rezervasyon onaylanabilir." }, { status: 400 });
    }
    if (row.approved_at) return NextResponse.json({ mailSent: false, already: true });
    const { data: updated, error: updateError } = await supabase
      .from("rentals")
      .update({ approved_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", "bekliyor")
      .is("approved_at", null)
      .select("id")
      .maybeSingle();
    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });
    if (!updated) return NextResponse.json({ mailSent: false, already: true });
  } else {
    if (row.status === "iptal") return NextResponse.json({ mailSent: false, already: true });
    const { data: updated, error: updateError } = await supabase
      .from("rentals")
      .update({ status: "iptal" })
      .eq("id", id)
      .neq("status", "iptal")
      .select("id")
      .maybeSingle();
    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });
    if (!updated) return NextResponse.json({ mailSent: false, already: true });
  }

  const customer = one(row.customers);
  const fleet = one(row.fleet_vehicles);
  const model = one(fleet?.vehicle_models);
  const email = customer?.email?.trim() || "";
  const mailSent = email
    ? await sendReservationDecisionMail({
        kind: action === "approve" ? "approved" : "cancelled",
        email,
        name: customer?.full_name?.trim() || "Müşteri",
        pnr: row.pnr,
        vehicle: model?.name || "Araç",
        pickup: one(row.pickup)?.name || "—",
        dropoff: one(row.dropoff)?.name || "—",
        startAt: row.start_at,
        endAt: row.end_at,
        phone: customer?.phone || "",
        locale: localeFromNotes(row.notes),
      })
    : false;

  return NextResponse.json({ mailSent, hasEmail: Boolean(email) });
}
