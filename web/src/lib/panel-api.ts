import { stripLocaleNote } from "@/lib/reservation-copy";
import { createClient } from "@/lib/supabase/client";
import type { FleetStatus, FleetVehicle, PanelStats, Rental, RentalDocument, RentalDocumentKind, RentalStatus } from "@/lib/panel-types";
import {
  DEFAULT_PROMOS,
  isMissingPromoTable,
  mapPromoRow,
  type PromoCover,
  type PromoRow,
  type PromoSlot,
} from "@/lib/promo";

type FleetRow = {
  id: string;
  fleet_code: string;
  plate: string;
  status: FleetStatus;
  fuel_level: number;
  odometer_km: number;
  last_status_at: string;
  model_slug: string;
  model_name: string;
  brand: string;
  vehicle_group: string;
  image_url: string | null;
  office_name: string | null;
  lat: number | null;
  lng: number | null;
  location_label: string | null;
  location_updated_at: string | null;
};

type RentalRow = {
  id: string;
  pnr: string;
  status: RentalStatus;
  start_at: string;
  end_at: string;
  daily_price_try: number | null;
  total_price_try: number | null;
  deposit_try: number | null;
  flight_number: string | null;
  notes: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_license_no: string | null;
  plate: string;
  fleet_code: string;
  vehicle_name: string;
  pickup_office: string | null;
  dropoff_office: string | null;
  approved_at?: string | null;
};

type StatsRow = {
  total: number;
  musait: number;
  kirada: number;
  rezerveli: number;
  bakimda: number;
  aktif_kiralama: number;
  bugun_teslim: number;
  bugun_iade: number;
};

function money(n: number | null | undefined): string {
  if (n == null) return "—";
  return `${Number(n).toLocaleString("tr-TR")} TL`;
}

function mapFleet(row: FleetRow): FleetVehicle {
  return {
    id: row.fleet_code || row.id,
    recordId: row.id,
    plate: row.plate,
    vehicleSlug: row.model_slug,
    name: row.model_name,
    brand: row.brand,
    group: row.vehicle_group,
    image: row.image_url || "",
    status: row.status,
    office: row.office_name || "—",
    lat: row.lat ?? 40.8986,
    lng: row.lng ?? 29.3092,
    locationLabel: row.location_label || row.office_name || "Konum yok",
    fuelLevel: row.fuel_level ?? 0,
    km: row.odometer_km ?? 0,
    lastUpdated: row.location_updated_at || row.last_status_at,
  };
}

function mapRental(row: RentalRow, approvedAt: string | null, documents: RentalDocument[]): Rental {
  return {
    id: row.id,
    pnr: row.pnr,
    vehicleId: row.fleet_code,
    vehicleName: row.vehicle_name,
    plate: row.plate,
    customer: {
      name: row.customer_name,
      phone: row.customer_phone,
      email: row.customer_email || "",
      licenseNo: row.customer_license_no || "",
    },
    pickup: row.pickup_office || "—",
    dropoff: row.dropoff_office || "—",
    startAt: row.start_at,
    endAt: row.end_at,
    status: row.status,
    approvedAt,
    documents,
    dailyPrice: money(row.daily_price_try),
    totalPrice: money(row.total_price_try),
    deposit: money(row.deposit_try),
    flightNumber: row.flight_number || "",
    notes: stripLocaleNote(row.notes) || undefined,
  };
}

export type FleetModelOption = {
  id: string;
  name: string;
  brand: string;
  slug: string;
  fuel: string | null;
  transmission: string | null;
  capacity: string;
  group: string;
};

export async function fetchFleetFormOptions(): Promise<{ models: FleetModelOption[] }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("vehicle_models")
    .select("id,name,brand,slug,fuel,transmission,capacity,vehicle_group")
    .eq("is_active", true)
    .order("name");
  if (error) throw error;
  return {
    models: ((data || []) as Array<{
      id: string;
      name: string;
      brand: string;
      slug: string;
      fuel: string | null;
      transmission: string | null;
      capacity: string | null;
      vehicle_group: string;
    }>).map((row) => ({
      id: row.id,
      name: row.name,
      brand: row.brand,
      slug: row.slug,
      fuel: row.fuel,
      transmission: row.transmission,
      capacity: (row.capacity || "5").trim() || "5",
      group: row.vehicle_group,
    })),
  };
}

function nextFleetCode(codes: string[]): string {
  let max = 0;
  for (const code of codes) {
    const match = /^FLT-(\d+)$/.exec(code);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `FLT-${String(max + 1).padStart(3, "0")}`;
}

export async function uploadVehicleImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Yalnızca görsel yükleyin.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Görsel 5 MB'dan küçük olmalı.");
  const supabase = createClient();
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `vehicles/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("promo-covers").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type || "image/jpeg",
  });
  if (error) throw error;
  const { data } = supabase.storage.from("promo-covers").getPublicUrl(path);
  return data.publicUrl;
}

function slugify(value: string): string {
  return value
    .trim()
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLocaleLowerCase("tr")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function modelLabel(brand: string, name: string): string {
  const cleanBrand = brand.trim();
  const cleanName = name.trim();
  if (!cleanBrand) return cleanName;
  if (cleanName.toLocaleLowerCase("tr").startsWith(cleanBrand.toLocaleLowerCase("tr"))) return cleanName;
  return `${cleanBrand} ${cleanName}`;
}

function nextFreeSlug(taken: Set<string>, base: string): string {
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

function moneyOrZero(value: unknown): number {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

async function ensureModel(input: {
  modelId?: string;
  name: string;
  brand: string;
  imageUrl?: string;
  fuel: string;
  transmission: string;
  group: string;
  capacity: string;
}): Promise<string> {
  const brand = input.brand.trim();
  const typed = input.name.trim();
  if (!brand || !typed) throw new Error("Marka ve araç adını yazın.");
  const name = modelLabel(brand, typed);
  const base = slugify(name);
  if (!base) throw new Error("Araç adından bir adres üretilemedi.");

  const supabase = createClient();
  const [{ data: slugs, error: slugError }, source] = await Promise.all([
    supabase.from("vehicle_models").select("slug"),
    input.modelId
      ? supabase
          .from("vehicle_models")
          .select("capacity, daily_price_try, deposit_try, image_url, banner_url, summary")
          .eq("id", input.modelId)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);
  if (slugError) throw slugError;
  if (source.error) throw source.error;

  const taken = new Set((slugs || []).map((row) => row.slug as string));
  const row = modelRow(input, name, brand);
  const copied = source.data;
  if (!row.image_url && copied?.image_url) row.image_url = copied.image_url as string;

  const { data: created, error: insertError } = await supabase
    .from("vehicle_models")
    .insert({
      slug: nextFreeSlug(taken, base),
      daily_price_try: moneyOrZero(copied?.daily_price_try),
      deposit_try: moneyOrZero(copied?.deposit_try),
      banner_url: (copied?.banner_url as string) || null,
      summary: (copied?.summary as string) || null,
      ...row,
    })
    .select("id")
    .single();
  if (insertError) throw insertError;
  return created.id as string;
}

function modelRow(
  input: { imageUrl?: string; fuel: string; transmission: string; group: string; capacity: string },
  name: string,
  brand: string,
) {
  const row: {
    name: string;
    brand: string;
    brand_slug: string;
    vehicle_group: string;
    fuel: string;
    transmission: string;
    capacity: string;
    is_active: boolean;
    image_url?: string;
  } = {
    name,
    brand,
    brand_slug: slugify(brand),
    vehicle_group: input.group,
    fuel: input.fuel,
    transmission: input.transmission,
    capacity: input.capacity.trim() || "5",
    is_active: true,
  };
  if (input.imageUrl) row.image_url = input.imageUrl;
  return row;
}

export async function createFleetVehicle(input: {
  modelId?: string;
  name: string;
  brand: string;
  km: number;
  imageUrl?: string;
  fuel: string;
  transmission: string;
  group: string;
  capacity: string;
}): Promise<void> {
  const modelId = await ensureModel(input);
  const km = Math.max(0, Math.round(input.km));

  const supabase = createClient();
  const { data: existing, error: listError } = await supabase.from("fleet_vehicles").select("fleet_code");
  if (listError) throw listError;
  const fleetCode = nextFleetCode((existing || []).map((row) => row.fleet_code as string));

  const { error } = await supabase.from("fleet_vehicles").insert({
    fleet_code: fleetCode,
    plate: fleetCode,
    model_id: modelId,
    status: "musait",
    fuel_level: 100,
    odometer_km: km,
  });
  if (error) throw error;
  await syncModelActive(modelId);
}

async function updateModelDetails(
  modelId: string,
  input: { imageUrl?: string; fuel: string; transmission: string; group: string; brand: string; name: string; capacity: string },
): Promise<void> {
  const brand = input.brand.trim();
  const typed = input.name.trim();
  if (!brand || !typed) throw new Error("Marka ve araç adını yazın.");
  const name = modelLabel(brand, typed);
  const base = slugify(name);
  if (!base) throw new Error("Araç adından bir adres üretilemedi.");

  const supabase = createClient();
  const [{ data: current, error: readError }, { data: slugs, error: slugError }] = await Promise.all([
    supabase.from("vehicle_models").select("slug").eq("id", modelId).maybeSingle(),
    supabase.from("vehicle_models").select("id, slug"),
  ]);
  if (readError) throw readError;
  if (slugError) throw slugError;
  const previous = (current?.slug as string) || base;
  const taken = new Set((slugs || []).filter((row) => row.id !== modelId).map((row) => row.slug as string));
  const slug = taken.has(base) ? previous : base;

  const row: {
    name: string;
    brand: string;
    brand_slug: string;
    slug: string;
    fuel: string;
    transmission: string;
    vehicle_group: string;
    capacity: string;
    image_url?: string;
    is_active: boolean;
  } = {
    name,
    brand,
    brand_slug: slugify(brand),
    slug,
    fuel: input.fuel,
    transmission: input.transmission,
    vehicle_group: input.group,
    capacity: input.capacity.trim() || "5",
    is_active: true,
  };
  if (input.imageUrl) row.image_url = input.imageUrl;
  const { error } = await supabase.from("vehicle_models").update(row).eq("id", modelId);
  if (error) throw error;

  if (slug !== previous) {
    await supabase.from("site_popular_vehicles").update({ slug }).eq("slug", previous);
    await supabase.from("site_vehicle_order").update({ slug }).eq("slug", previous);
  }
}

export async function updateFleetVehicle(input: {
  recordId: string;
  modelId: string;
  brand: string;
  name: string;
  km: number;
  imageUrl?: string;
  fuel: string;
  transmission: string;
  group: string;
  capacity: string;
}): Promise<void> {
  if (!input.modelId) throw new Error("Araç modeli seçin.");
  const supabase = createClient();
  const { data: current, error: readError } = await supabase
    .from("fleet_vehicles")
    .select("model_id")
    .eq("id", input.recordId)
    .maybeSingle();
  if (readError) throw readError;
  const { error } = await supabase
    .from("fleet_vehicles")
    .update({
      model_id: input.modelId,
      odometer_km: Math.max(0, Math.round(input.km)),
    })
    .eq("id", input.recordId);
  if (error) throw error;
  await updateModelDetails(input.modelId, input);
  await syncModelActive(input.modelId);
  const previous = current?.model_id as string | undefined;
  if (previous && previous !== input.modelId) await syncModelActive(previous);
}

async function syncModelActive(modelId: string): Promise<void> {
  const supabase = createClient();
  const { count, error } = await supabase
    .from("fleet_vehicles")
    .select("id", { count: "exact", head: true })
    .eq("model_id", modelId);
  if (error) throw error;
  const { error: updateError } = await supabase
    .from("vehicle_models")
    .update({ is_active: (count ?? 0) > 0 })
    .eq("id", modelId);
  if (updateError) throw updateError;
}

export async function deleteFleetVehicle(recordId: string): Promise<void> {
  const supabase = createClient();
  const { data: current, error: readError } = await supabase
    .from("fleet_vehicles")
    .select("model_id")
    .eq("id", recordId)
    .maybeSingle();
  if (readError) throw readError;
  const { count: openCount, error: openError } = await supabase
    .from("rentals")
    .select("id", { count: "exact", head: true })
    .eq("fleet_vehicle_id", recordId)
    .in("status", ["aktif", "bekliyor"]);
  if (openError) throw openError;
  if ((openCount ?? 0) > 0) {
    throw new Error("Açık kiralaması veya rezervasyonu olan araç silinemez.");
  }

  const { error: rentalError } = await supabase.from("rentals").delete().eq("fleet_vehicle_id", recordId);
  if (rentalError) throw rentalError;

  const { error } = await supabase.from("fleet_vehicles").delete().eq("id", recordId);
  if (error) throw error;
  const modelId = current?.model_id as string | undefined;
  if (modelId) await syncModelActive(modelId);
}

async function separateDuplicateUnits(): Promise<void> {
  const supabase = createClient();
  const [{ data: fleet, error: fleetError }, { data: models, error: modelError }] = await Promise.all([
    supabase.from("fleet_vehicles").select("id, model_id, fleet_code").order("fleet_code"),
    supabase
      .from("vehicle_models")
      .select("id, slug, name, brand, brand_slug, vehicle_group, fuel, transmission, capacity, daily_price_try, deposit_try, image_url, banner_url, summary"),
  ]);
  if (fleetError || modelError || !fleet || !models) return;

  const byModel = new Map<string, { id: string; fleet_code: string }[]>();
  for (const row of fleet) {
    const modelId = row.model_id as string;
    const list = byModel.get(modelId) || [];
    list.push({ id: row.id as string, fleet_code: String(row.fleet_code || "") });
    byModel.set(modelId, list);
  }
  const taken = new Set(models.map((model) => model.slug as string));
  const modelById = new Map(models.map((model) => [model.id as string, model]));

  for (const [modelId, units] of byModel) {
    if (units.length < 2) continue;
    const source = modelById.get(modelId);
    if (!source) continue;
    const extras = [...units].sort((a, b) => a.fleet_code.localeCompare(b.fleet_code, "tr")).slice(1);
    for (const extra of extras) {
      const slug = nextFreeSlug(taken, String(source.slug || "arac"));
      taken.add(slug);
      const { data: created, error } = await supabase
        .from("vehicle_models")
        .insert({
          slug,
          name: source.name,
          brand: source.brand,
          brand_slug: source.brand_slug,
          vehicle_group: source.vehicle_group,
          fuel: source.fuel,
          transmission: source.transmission,
          capacity: source.capacity || "5",
          daily_price_try: moneyOrZero(source.daily_price_try),
          deposit_try: moneyOrZero(source.deposit_try),
          image_url: source.image_url,
          banner_url: source.banner_url,
          summary: source.summary,
          is_active: true,
        })
        .select("id")
        .single();
      if (error || !created) throw error || new Error("Kopya araç kartı açılamadı.");
      const { error: linkError } = await supabase.from("fleet_vehicles").update({ model_id: created.id }).eq("id", extra.id);
      if (linkError) throw linkError;
    }
  }
}

export async function fetchFleet(): Promise<FleetVehicle[]> {
  const supabase = createClient();
  await separateDuplicateUnits();
  await alignModelsWithFleet();
  const { data, error } = await supabase.from("v_fleet_board").select("*").order("fleet_code");
  if (error) throw error;
  return ((data as FleetRow[]) || []).map(mapFleet);
}

async function alignModelsWithFleet(): Promise<void> {
  const supabase = createClient();
  const [{ data: models, error: modelError }, { data: fleet, error: fleetError }] = await Promise.all([
    supabase.from("vehicle_models").select("id,is_active"),
    supabase.from("fleet_vehicles").select("model_id"),
  ]);
  if (modelError || fleetError) return;
  const used = new Set((fleet || []).map((row) => row.model_id as string));
  await Promise.all(
    ((models || []) as { id: string; is_active: boolean }[])
      .filter((model) => model.is_active !== used.has(model.id))
      .map((model) => supabase.from("vehicle_models").update({ is_active: used.has(model.id) }).eq("id", model.id)),
  );
}

const DOCUMENT_BUCKET = "rental-documents";
const DOCUMENT_KINDS: RentalDocumentKind[] = ["identity", "license", "ticket"];

function missingApprovalSchema(error: { code?: string; message?: string }) {
  const message = error.message || "";
  return (
    error.code === "42P01" ||
    error.code === "42703" ||
    error.code === "PGRST204" ||
    error.code === "PGRST205" ||
    message.includes("approved_at") ||
    message.includes("rental_documents") ||
    message.includes("rental-documents")
  );
}

function approvalSchemaError(error: { message?: string }) {
  if (missingApprovalSchema(error)) {
    return new Error("Onay için Supabase SQL editöründe web/supabase/rental-approval.sql dosyasını bir kez çalıştırın.");
  }
  return new Error(error.message || "Rezervasyon onaylanamadı.");
}

export async function fetchRentals(): Promise<Rental[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("v_rentals_board")
    .select("*")
    .order("start_at", { ascending: false });
  if (error) throw error;
  const rows = (data as RentalRow[]) || [];
  const ids = rows.map((row) => row.id);
  const approvals = new Map<string, string | null>();
  const documents = new Map<string, RentalDocument[]>();
  if (ids.length > 0) {
    const approvalQuery = await supabase.from("rentals").select("id, approved_at").in("id", ids);
    if (!approvalQuery.error) {
      for (const row of (approvalQuery.data || []) as { id: string; approved_at: string | null }[]) {
        approvals.set(row.id, row.approved_at);
      }
    } else if (!missingApprovalSchema(approvalQuery.error)) {
      throw approvalQuery.error;
    }
    const documentQuery = await supabase
      .from("rental_documents")
      .select("rental_id, kind, storage_path")
      .in("rental_id", ids);
    if (!documentQuery.error) {
      for (const row of (documentQuery.data || []) as { rental_id: string; kind: RentalDocumentKind; storage_path: string }[]) {
        const list = documents.get(row.rental_id) || [];
        list.push({ kind: row.kind, path: row.storage_path });
        documents.set(row.rental_id, list);
      }
    } else if (!missingApprovalSchema(documentQuery.error)) {
      throw documentQuery.error;
    }
  }
  return rows.map((row) =>
    mapRental(row, approvals.get(row.id) ?? row.approved_at ?? null, documents.get(row.id) || []),
  );
}

export async function approveRental(id: string, files: Partial<Record<RentalDocumentKind, File>>): Promise<RentalDecisionResult> {
  const supabase = createClient();
  for (const kind of DOCUMENT_KINDS) {
    const file = files[kind];
    if (!file) continue;
    if (file.size > 8 * 1024 * 1024) throw new Error("Her belge en fazla 8 MB olabilir.");
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${id}/${kind}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from(DOCUMENT_BUCKET).upload(path, file, {
      contentType: file.type || undefined,
      upsert: false,
    });
    if (uploadError) throw approvalSchemaError(uploadError);
    const { error: rowError } = await supabase.from("rental_documents").upsert(
      { rental_id: id, kind, storage_path: path },
      { onConflict: "rental_id,kind" },
    );
    if (rowError) throw approvalSchemaError(rowError);
  }
  return postRentalDecision(id, "approve");
}

export type RentalDecisionResult = { mailSent: boolean; hasEmail: boolean };

async function postRentalDecision(id: string, action: "approve" | "cancel"): Promise<RentalDecisionResult> {
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Oturum bulunamadı. Tekrar giriş yapın.");
  const res = await fetch("/api/panel/reservations/decision", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id, action }),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string; mailSent?: boolean; hasEmail?: boolean };
  if (!res.ok) throw new Error(json.error || "Rezervasyon güncellenemedi.");
  return { mailSent: Boolean(json.mailSent), hasEmail: Boolean(json.hasEmail) };
}

export function rentalMailWarning(result: RentalDecisionResult): string {
  if (result.mailSent) return "";
  if (!result.hasEmail) return "İşlem kaydedildi. Müşteri e-postası olmadığı için mail gönderilmedi.";
  return "İşlem kaydedildi ancak müşteriye e-posta gönderilemedi.";
}

export async function rentalDocumentUrl(path: string): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.storage.from(DOCUMENT_BUCKET).createSignedUrl(path, 60 * 10);
  if (error || !data?.signedUrl) throw new Error(error?.message || "Belge açılamadı.");
  return data.signedUrl;
}

export async function fetchPanelStats(): Promise<PanelStats> {
  const supabase = createClient();
  const { data, error } = await supabase.from("v_panel_stats").select("*").maybeSingle();
  if (error) throw error;
  const row = data as StatsRow | null;
  return {
    total: Number(row?.total ?? 0),
    musait: Number(row?.musait ?? 0),
    kirada: Number(row?.kirada ?? 0),
    rezerveli: Number(row?.rezerveli ?? 0),
    bakimda: Number(row?.bakimda ?? 0),
    aktifKiralama: Number(row?.aktif_kiralama ?? 0),
    bugunTeslim: Number(row?.bugun_teslim ?? 0),
    bugunIade: Number(row?.bugun_iade ?? 0),
  };
}

export async function ensureStaffSession(): Promise<{ ok: boolean; reason?: string }> {
  const supabase = createClient();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return { ok: false, reason: "Oturum yok" };

  const { data: staff, error } = await supabase
    .from("staff_profiles")
    .select("id, is_active, role, full_name")
    .eq("id", sessionData.session.user.id)
    .maybeSingle();

  if (error) return { ok: false, reason: error.message };
  if (!staff) return { ok: false, reason: "Bu hesap personel listesinde değil (staff_profiles)." };
  if (!staff.is_active) return { ok: false, reason: "Personel hesabı pasif." };
  return { ok: true };
}

export async function signInStaff(email: string, password: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const check = await ensureStaffSession();
  if (!check.ok) {
    await supabase.auth.signOut();
    throw new Error(check.reason || "Personel yetkisi yok");
  }
}

export async function signOutStaff(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
}

const PROMO_BUCKET = "promo-covers";
const SORT_MAX = 2_147_483_647;

function nextSortOrder(current: number[]) {
  const max = current.reduce((highest, value) => (Number.isFinite(value) && value > highest ? value : highest), -1);
  return Math.min(max + 1, SORT_MAX);
}

export async function fetchPromoCovers(): Promise<{ items: PromoCover[]; source: "supabase" | "file" }> {
  const supabase = createClient();
  const { data, error } = await supabase.from("promo_covers").select("*").order("sort_order");
  if (!error) {
    return { items: ((data as PromoRow[]) || []).map(mapPromoRow), source: "supabase" };
  }
  if (!isMissingPromoTable(error)) throw error;

  const res = await fetch("/api/promos?all=1", { cache: "no-store" });
  const items = (await res.json()) as PromoCover[];
  return { items: Array.isArray(items) ? items : DEFAULT_PROMOS, source: "file" };
}

async function uploadPromoFile(file: File, source: "supabase" | "file"): Promise<string> {
  if (source === "file") {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/promos/upload", { method: "POST", body });
    const json = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !json.url) throw new Error(json.error || "Görsel yüklenemedi");
    return json.url;
  }

  const supabase = createClient();
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(PROMO_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type || "image/jpeg",
  });
  if (error) throw error;
  const { data } = supabase.storage.from(PROMO_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

function storagePathFromUrl(url: string): string | null {
  const marker = `/object/public/${PROMO_BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

export async function savePromoCover(
  cover: PromoCover,
  file: File | null,
  source: "supabase" | "file",
): Promise<PromoCover> {
  const imageUrl = file ? await uploadPromoFile(file, source) : cover.imageUrl;
  if (!imageUrl) throw new Error("Kapak görseli gerekli");

  const next: PromoCover = { ...cover, imageUrl };

  if (source === "file") {
    const res = await fetch("/api/promos?all=1", { cache: "no-store" });
    const items = ((await res.json()) as PromoCover[]) || [];
    const idx = items.findIndex((p) => p.id === next.id);
    const list = idx === -1 ? [...items, next] : items.map((p) => (p.id === next.id ? next : p));
    const put = await fetch("/api/promos", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(list),
    });
    if (!put.ok) {
      const err = (await put.json()) as { error?: string };
      throw new Error(err.error || "Kaydedilemedi");
    }
    return next;
  }

  const supabase = createClient();
  const row = {
    image_url: next.imageUrl,
    href: next.href,
    title: next.title,
    highlight: next.highlight,
    subtitle: next.sub,
    badge: next.badge,
    sort_order: Math.max(0, Math.min(Math.round(Number(next.sortOrder)) || 0, SORT_MAX)),
    is_active: next.isActive,
    slot: next.slot || "hero",
    updated_at: new Date().toISOString(),
  };

  const persisted = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(next.id);
  if (!persisted) {
    const { data, error } = await supabase.from("promo_covers").insert(row).select("*").single();
    if (error) throw slotColumnError(error);
    return mapPromoRow(data as PromoRow);
  }

  const { data, error } = await supabase.from("promo_covers").update(row).eq("id", next.id).select("*").single();
  if (error) throw slotColumnError(error);
  return mapPromoRow(data as PromoRow);
}

function slotColumnError(error: { message: string }): Error {
  if (/slot/i.test(error.message)) {
    return new Error("Arka plan görselini kaydetmek için Supabase SQL Editor’da promo-covers.sql dosyasını yeniden çalıştırın.");
  }
  return new Error(error.message);
}

export async function createPromoCover(
  file: File,
  source: "supabase" | "file",
  slot: PromoSlot,
): Promise<PromoCover> {
  const imageUrl = await uploadPromoFile(file, source);
  let sortOrder = 0;
  if (source === "file") {
    const res = await fetch("/api/promos?all=1", { cache: "no-store" });
    const items = (await res.json()) as PromoCover[];
    sortOrder = nextSortOrder((Array.isArray(items) ? items : []).map((item) => item.sortOrder));
  } else {
    const supabase = createClient();
    const { data, error } = await supabase.from("promo_covers").select("sort_order");
    if (error) throw error;
    sortOrder = nextSortOrder(((data || []) as { sort_order: number | null }[]).map((row) => Number(row.sort_order)));
  }
  const draft: PromoCover = {
    id: `new-${crypto.randomUUID()}`,
    imageUrl,
    title: slot === "backdrop" ? "Ana sayfa arka planı" : "Yeni kampanya",
    highlight: "",
    sub: "",
    badge: slot === "backdrop" ? "" : "Kampanya",
    href: slot === "backdrop" ? "/" : "/arac-modelleri",
    sortOrder,
    isActive: true,
    slot,
  };
  return savePromoCover(draft, null, source);
}

export async function deletePromoCover(cover: PromoCover, source: "supabase" | "file"): Promise<void> {
  if (source === "file") {
    const res = await fetch(`/api/promos?id=${encodeURIComponent(cover.id)}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Silinemedi");
    return;
  }

  const supabase = createClient();
  const { error } = await supabase.from("promo_covers").delete().eq("id", cover.id);
  if (error) throw error;
  const storagePath = storagePathFromUrl(cover.imageUrl);
  if (storagePath) {
    await supabase.storage.from(PROMO_BUCKET).remove([storagePath]);
  }
}

export async function updateRentalStatus(id: string, status: RentalStatus): Promise<RentalDecisionResult | null> {
  if (status === "iptal") return postRentalDecision(id, "cancel");
  const supabase = createClient();
  const { error } = await supabase.from("rentals").update({ status }).eq("id", id);
  if (error) throw error;
  return null;
}

export type ReservationEdit = {
  id: string;
  pnr: string;
  status: string;
  fullName: string;
  phone: string;
  email: string;
  licenseNo: string;
  fleetVehicleId: string;
  pickupCode: string;
  dropoffCode: string;
  startAt: string;
  endAt: string;
  dailyPrice: string;
  totalPrice: string;
  deposit: string;
  flightNumber: string;
  notes: string;
  vehicles: { id: string; name: string; plate: string; status: string; officeName: string }[];
  offices: { code: string; name: string }[];
};

async function staffToken(): Promise<string> {
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Oturum bulunamadı. Tekrar giriş yapın.");
  return token;
}

export async function fetchReservationEdit(id: string): Promise<ReservationEdit> {
  const token = await staffToken();
  const res = await fetch(`/api/panel/reservations/edit?id=${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = (await res.json().catch(() => ({}))) as ReservationEdit & { error?: string };
  if (!res.ok) throw new Error(json.error || "Rezervasyon okunamadı.");
  return {
    ...json,
    dailyPrice: String(json.dailyPrice ?? ""),
    totalPrice: String(json.totalPrice ?? ""),
    deposit: String(json.deposit ?? ""),
  };
}

export async function saveReservationEdit(input: {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  licenseNo: string;
  fleetVehicleId: string;
  pickupCode: string;
  dropoffCode: string;
  startAt: string;
  endAt: string;
  dailyPrice: string;
  totalPrice: string;
  deposit: string;
  flightNumber: string;
  notes: string;
}): Promise<void> {
  const token = await staffToken();
  const res = await fetch("/api/panel/reservations/edit", {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(json.error || "Rezervasyon kaydedilemedi.");
}

export async function downloadReservationPdf(pnr: string): Promise<void> {
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Oturum bulunamadı. Tekrar giriş yapın.");
  const res = await fetch(`/api/panel/reservations/pdf?pnr=${encodeURIComponent(pnr)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    let message = "PDF indirilemedi.";
    try {
      const json = (await res.json()) as { error?: string };
      if (json.error) message = json.error;
    } catch {
      /* yanıt PDF değilse metin de olmayabilir */
    }
    throw new Error(message);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ZakCar Rezervasyon Onayi ${pnr}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function updateFleetUnit(
  recordId: string,
  patch: { status?: FleetStatus; fuelLevel?: number; km?: number },
): Promise<void> {
  const supabase = createClient();
  const row: Record<string, string | number> = {};
  if (patch.status) {
    row.status = patch.status;
    row.last_status_at = new Date().toISOString();
  }
  if (patch.fuelLevel != null) row.fuel_level = patch.fuelLevel;
  if (patch.km != null) row.odometer_km = patch.km;
  const { error } = await supabase.from("fleet_vehicles").update(row).eq("id", recordId);
  if (error) throw error;
}

export async function releaseFleetVehicle(recordId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.rpc("staff_release_vehicle", { p_vehicle: recordId });
  if (error && /could not find the function/i.test(error.message)) {
    await updateFleetUnit(recordId, { status: "musait" });
    return;
  }
  if (error) throw error;
}

export async function reorderPromoCovers(items: PromoCover[], source: "supabase" | "file"): Promise<void> {
  const ordered = items.map((p, i) => ({ ...p, sortOrder: i }));
  if (source === "file") {
    const put = await fetch("/api/promos", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ordered),
    });
    if (!put.ok) throw new Error("Sıra kaydedilemedi");
    return;
  }

  const supabase = createClient();
  await Promise.all(
    ordered.map((p) =>
      supabase.from("promo_covers").update({ sort_order: p.sortOrder, updated_at: new Date().toISOString() }).eq("id", p.id),
    ),
  );
}
