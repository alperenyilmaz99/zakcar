import { NextResponse } from "next/server";
import { localeFromNotes, stripLocaleNote, withLocaleNote } from "@/lib/reservation-copy";
import { bearerToken, createServerSupabase } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const OFFICES = new Set(["saw", "iga", "merkez"]);

type OfficeRow = { id: string; code: string; name: string };
type ModelRow = { id: string; name: string; slug: string; daily_price_try: number | null };
type FleetRow = {
  id: string;
  plate: string;
  status: string;
  model_id: string;
  home_office_id: string | null;
};
type RentalRow = {
  id: string;
  pnr: string;
  status: string;
  fleet_vehicle_id: string;
  customer_id: string;
  pickup_office_id: string | null;
  dropoff_office_id: string | null;
  start_at: string;
  end_at: string;
  daily_price_try: number | string | null;
  deposit_try: number | string | null;
  total_price_try: number | string | null;
  flight_number: string | null;
  notes: string | null;
};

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
  return { supabase, staffId: data.user.id };
}

function phoneKey(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : null;
}

function money(value: unknown): number | null {
  const raw = String(value ?? "")
    .trim()
    .replace(/\s/g, "")
    .replace(/tl$/i, "");
  if (!raw) return null;
  let normalized = raw;
  if (raw.includes(",") && raw.includes(".")) normalized = raw.replace(/\./g, "").replace(",", ".");
  else if (raw.includes(",")) normalized = raw.replace(",", ".");
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100) / 100;
}

function officeName(name: string | null | undefined) {
  return (name || "").replaceAll("IGA", "IST");
}

async function loadOptions(supabase: SupabaseClient, currentVehicleId: string) {
  const [{ data: fleet, error: fleetError }, { data: models, error: modelError }, { data: offices, error: officeError }] =
    await Promise.all([
      supabase.from("fleet_vehicles").select("id, plate, status, model_id, home_office_id"),
      supabase.from("vehicle_models").select("id, name, slug, daily_price_try"),
      supabase.from("offices").select("id, code, name").in("code", ["saw", "iga", "merkez"]),
    ]);
  if (fleetError) throw new Error(fleetError.message);
  if (modelError) throw new Error(modelError.message);
  if (officeError) throw new Error(officeError.message);

  const modelById = new Map(((models || []) as ModelRow[]).map((model) => [model.id, model]));
  const officeById = new Map(((offices || []) as OfficeRow[]).map((office) => [office.id, office]));
  const vehicles = ((fleet || []) as FleetRow[])
    .filter((row) => row.status !== "bakimda" || row.id === currentVehicleId)
    .map((row) => {
      const model = modelById.get(row.model_id);
      const office = row.home_office_id ? officeById.get(row.home_office_id) : undefined;
      return {
        id: row.id,
        name: model?.name || "Araç",
        plate: row.plate,
        status: row.status,
        officeName: officeName(office?.name),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));

  return {
    vehicles,
    offices: ((offices || []) as OfficeRow[])
      .filter((office) => OFFICES.has(office.code))
      .map((office) => ({ code: office.code, name: officeName(office.name) })),
  };
}

export async function GET(req: Request) {
  const staff = await staffClient(req);
  if (!staff) return NextResponse.json({ error: "Personel oturumu gerekli." }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id")?.trim() || "";
  if (!id) return NextResponse.json({ error: "Rezervasyon gerekli." }, { status: 400 });

  const { data, error } = await staff.supabase
    .from("rentals")
    .select(
      "id, pnr, status, fleet_vehicle_id, customer_id, pickup_office_id, dropoff_office_id, start_at, end_at, daily_price_try, deposit_try, total_price_try, flight_number, notes",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Rezervasyon bulunamadı." }, { status: 404 });
  const rental = data as RentalRow;

  const [{ data: customer, error: customerError }, { data: officeRows, error: officeError }] = await Promise.all([
    staff.supabase
      .from("customers")
      .select("id, full_name, phone, email, license_no")
      .eq("id", rental.customer_id)
      .maybeSingle(),
    staff.supabase.from("offices").select("id, code, name"),
  ]);
  if (customerError) return NextResponse.json({ error: customerError.message }, { status: 400 });
  if (officeError) return NextResponse.json({ error: officeError.message }, { status: 400 });
  if (!customer) return NextResponse.json({ error: "Müşteri kaydı bulunamadı." }, { status: 404 });

  try {
    const options = await loadOptions(staff.supabase, rental.fleet_vehicle_id);
    const offices = (officeRows || []) as OfficeRow[];
    const pickup = offices.find((office) => office.id === rental.pickup_office_id);
    const dropoff = offices.find((office) => office.id === rental.dropoff_office_id);
    return NextResponse.json({
      id: rental.id,
      pnr: rental.pnr,
      status: rental.status,
      fullName: customer.full_name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      licenseNo: customer.license_no || "",
      fleetVehicleId: rental.fleet_vehicle_id,
      pickupCode: pickup?.code || "saw",
      dropoffCode: dropoff?.code || "saw",
      startAt: rental.start_at,
      endAt: rental.end_at,
      dailyPrice: Number(rental.daily_price_try ?? 0),
      totalPrice: Number(rental.total_price_try ?? 0),
      deposit: Number(rental.deposit_try ?? 0),
      flightNumber: rental.flight_number || "",
      notes: stripLocaleNote(rental.notes),
      ...options,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Kayıt okunamadı." }, { status: 400 });
  }
}

type EditBody = {
  id?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  licenseNo?: string;
  fleetVehicleId?: string;
  pickupCode?: string;
  dropoffCode?: string;
  startAt?: string;
  endAt?: string;
  dailyPrice?: number | string;
  totalPrice?: number | string;
  deposit?: number | string;
  flightNumber?: string;
  notes?: string;
};

export async function PATCH(req: Request) {
  const staff = await staffClient(req);
  if (!staff) return NextResponse.json({ error: "Personel oturumu gerekli." }, { status: 401 });

  let body: EditBody;
  try {
    body = (await req.json()) as EditBody;
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const id = (body.id || "").trim();
  const fullName = (body.fullName || "").trim().replace(/\s+/g, " ");
  const phone = (body.phone || "").trim();
  const email = (body.email || "").trim();
  const licenseNo = (body.licenseNo || "").trim();
  const pickupCode = (body.pickupCode || "").trim();
  const dropoffCode = (body.dropoffCode || "").trim();
  const start = new Date(body.startAt || "");
  const end = new Date(body.endAt || "");
  const daily = money(body.dailyPrice);
  const total = money(body.totalPrice);
  const deposit = money(body.deposit);
  const flightNumber = (body.flightNumber || "").trim();
  const notesInput = (body.notes || "").trim();
  const key = phoneKey(phone);

  if (!id) return NextResponse.json({ error: "Rezervasyon gerekli." }, { status: 400 });
  if (fullName.length < 2) return NextResponse.json({ error: "Ad soyad gerekli." }, { status: 400 });
  if (!key) return NextResponse.json({ error: "Geçerli bir telefon girin." }, { status: 400 });
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Geçerli bir e-posta girin." }, { status: 400 });
  }
  if (!OFFICES.has(pickupCode) || !OFFICES.has(dropoffCode)) {
    return NextResponse.json({ error: "Alış ve bırakış ofisini seçin." }, { status: 400 });
  }
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return NextResponse.json({ error: "Bırakış, alıştan sonra olmalı." }, { status: 400 });
  }
  if (end.getTime() - start.getTime() > 365 * 86_400_000) {
    return NextResponse.json({ error: "Süre en fazla 365 gün olabilir." }, { status: 400 });
  }
  if (daily == null || total == null || deposit == null) {
    return NextResponse.json({ error: "Günlük, toplam ve depozito tutarı gerekli." }, { status: 400 });
  }
  if (flightNumber.length > 400) return NextResponse.json({ error: "Uçuş bilgisi en fazla 400 karakter olabilir." }, { status: 400 });
  if (notesInput.length > 1000) return NextResponse.json({ error: "Not en fazla 1000 karakter olabilir." }, { status: 400 });
  if (licenseNo.length > 40) return NextResponse.json({ error: "Ehliyet no en fazla 40 karakter olabilir." }, { status: 400 });

  const { data, error } = await staff.supabase
    .from("rentals")
    .select("id, status, fleet_vehicle_id, customer_id, notes")
    .eq("id", id)
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Rezervasyon bulunamadı." }, { status: 404 });
  const rental = data as Pick<RentalRow, "id" | "status" | "fleet_vehicle_id" | "customer_id" | "notes">;

  const { data: fleet, error: fleetError } = await staff.supabase
    .from("fleet_vehicles")
    .select("id, status")
    .eq("id", body.fleetVehicleId || "")
    .maybeSingle();
  if (fleetError) return NextResponse.json({ error: fleetError.message }, { status: 400 });
  if (!fleet) return NextResponse.json({ error: "Aracı listeden seçin." }, { status: 400 });
  if (fleet.status === "bakimda" && fleet.id !== rental.fleet_vehicle_id) {
    return NextResponse.json({ error: "Bu araç bakımdadır." }, { status: 400 });
  }

  if (rental.status === "aktif" || rental.status === "bekliyor") {
    const { data: clash, error: clashError } = await staff.supabase
      .from("rentals")
      .select("id")
      .eq("fleet_vehicle_id", fleet.id)
      .in("status", ["aktif", "bekliyor"])
      .neq("id", rental.id)
      .lt("start_at", end.toISOString())
      .gt("end_at", start.toISOString())
      .limit(1);
    if (clashError) return NextResponse.json({ error: clashError.message }, { status: 400 });
    if (clash && clash.length > 0) {
      return NextResponse.json({ error: "Bu araç seçilen tarihte başka bir kiralamada." }, { status: 400 });
    }
  }

  const { data: officeRows, error: officeError } = await staff.supabase
    .from("offices")
    .select("id, code")
    .in("code", [pickupCode, dropoffCode]);
  if (officeError) return NextResponse.json({ error: officeError.message }, { status: 400 });
  const pickup = ((officeRows || []) as { id: string; code: string }[]).find((office) => office.code === pickupCode);
  const dropoff = ((officeRows || []) as { id: string; code: string }[]).find((office) => office.code === dropoffCode);
  if (!pickup || !dropoff) return NextResponse.json({ error: "Ofis kaydı bulunamadı." }, { status: 400 });

  const { data: customerData, error: customerError } = await staff.supabase
    .from("customers")
    .select("id")
    .eq("id", rental.customer_id)
    .maybeSingle();
  if (customerError) return NextResponse.json({ error: customerError.message }, { status: 400 });
  if (!customerData) return NextResponse.json({ error: "Müşteri kaydı bulunamadı." }, { status: 404 });
  const customer = customerData as { id: string };

  const { data: phoneOwner, error: phoneError } = await staff.supabase
    .from("customers")
    .select("id")
    .eq("phone_key", key)
    .neq("id", customer.id)
    .limit(1);
  if (phoneError) return NextResponse.json({ error: phoneError.message }, { status: 400 });
  if (phoneOwner && phoneOwner.length > 0) {
    return NextResponse.json({ error: "Bu telefon başka bir müşteri kaydında." }, { status: 400 });
  }

  const { error: updateCustomerError } = await staff.supabase
    .from("customers")
    .update({
      full_name: fullName,
      phone,
      phone_key: key,
      email: email || null,
      license_no: licenseNo || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", customer.id);
  if (updateCustomerError) return NextResponse.json({ error: updateCustomerError.message }, { status: 400 });

  const locale = localeFromNotes(rental.notes);
  const notes = withLocaleNote(notesInput, locale);
  const { error: rentalError } = await staff.supabase
    .from("rentals")
    .update({
      customer_id: customer.id,
      fleet_vehicle_id: fleet.id,
      pickup_office_id: pickup.id,
      dropoff_office_id: dropoff.id,
      start_at: start.toISOString(),
      end_at: end.toISOString(),
      daily_price_try: daily,
      total_price_try: total,
      deposit_try: deposit,
      flight_number: flightNumber || null,
      notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", rental.id);
  if (rentalError) return NextResponse.json({ error: rentalError.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
