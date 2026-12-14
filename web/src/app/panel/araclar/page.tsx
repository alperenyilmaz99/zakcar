"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  createFleetVehicle,
  deleteFleetVehicle,
  fetchFleet,
  fetchFleetFormOptions,
  fetchRentals,
  releaseFleetVehicle,
  updateFleetUnit,
  updateFleetVehicle,
  uploadVehicleImage,
  type FleetModelOption,
} from "@/lib/panel-api";
import { STATUS_LABEL } from "@/lib/panel-data";
import type { FleetStatus, FleetVehicle, Rental } from "@/lib/panel-types";
import { FleetStatusBadge, RentalStatusBadge, formatDateTime, formatRelative } from "@/components/panel/Badges";
import { VehicleOrder } from "@/components/panel/VehicleOrder";
import { imageFromTag } from "@/lib/car-image-tag";
import { VEHICLE_GROUPS } from "@/lib/vehicle-groups";

const FILTERS: Array<FleetStatus | "hepsi"> = ["hepsi", "musait", "kirada", "rezerveli", "bakimda"];
const GROUPS = VEHICLE_GROUPS;
const FUELS = ["Benzin", "Dizel", "Hibrit", "Elektrik"] as const;
const SEATS = ["2", "4", "5", "6", "7", "8", "9", "10", "8+1"] as const;
const GEARS = ["Manuel", "Otomatik"] as const;

function asFuel(value: string | null | undefined): (typeof FUELS)[number] {
  const text = (value || "").toLocaleLowerCase("tr");
  if (text.includes("hibrit") || text.includes("hybrid")) return "Hibrit";
  if (text.includes("elektr")) return "Elektrik";
  if (text.includes("dizel")) return "Dizel";
  return "Benzin";
}

function asGear(value: string | null | undefined): (typeof GEARS)[number] {
  return (value || "").toLocaleLowerCase("tr").includes("otomat") ? "Otomatik" : "Manuel";
}

function asSeat(value: string | null | undefined): string {
  return (value || "").trim() || "5";
}

function seatOptions(current: string): string[] {
  return SEATS.includes(current as (typeof SEATS)[number]) ? [...SEATS] : [current, ...SEATS];
}

function asGroup(value: string | null | undefined): string {
  const found = GROUPS.find((group) => group.toLocaleLowerCase("tr") === (value || "").toLocaleLowerCase("tr"));
  return found || value || "Ekonomik";
}

function VehiclesInner() {
  const params = useSearchParams();
  const initial = (params.get("durum") as FleetStatus | null) ?? "hepsi";
  const [filter, setFilter] = useState<FleetStatus | "hepsi">(
    FILTERS.includes(initial) ? initial : "hepsi",
  );
  const [q, setQ] = useState("");
  const [fleet, setFleet] = useState<FleetVehicle[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [km, setKm] = useState(0);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [models, setModels] = useState<FleetModelOption[]>([]);
  const [newModelId, setNewModelId] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newName, setNewName] = useState("");
  const [newGroup, setNewGroup] = useState<string>(GROUPS[0]);
  const [newGear, setNewGear] = useState<(typeof GEARS)[number]>("Manuel");
  const [newFuelType, setNewFuelType] = useState<(typeof FUELS)[number]>("Benzin");
  const [newSeats, setNewSeats] = useState("5");
  const [newKm, setNewKm] = useState(0);
  const [newImage, setNewImage] = useState<File | null>(null);
  const [newImageTag, setNewImageTag] = useState("");
  const [editModelId, setEditModelId] = useState("");
  const [editBrand, setEditBrand] = useState("");
  const [editName, setEditName] = useState("");
  const [editGroup, setEditGroup] = useState<string>(GROUPS[0]);
  const [editGear, setEditGear] = useState<(typeof GEARS)[number]>("Manuel");
  const [editFuelType, setEditFuelType] = useState<(typeof FUELS)[number]>("Benzin");
  const [editSeats, setEditSeats] = useState("5");
  const [editImage, setEditImage] = useState<File | null>(null);
  const [editImageTag, setEditImageTag] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [data, bookings, options] = await Promise.all([
          fetchFleet(),
          fetchRentals(),
          fetchFleetFormOptions(),
        ]);
        if (!cancelled) {
          setFleet(data);
          setRentals(bookings);
          setModels(options.models);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Yüklenemedi");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const openByVehicle = useMemo(() => {
    const grouped = new Map<string, Rental[]>();
    for (const rental of rentals) {
      if (rental.status !== "aktif" && rental.status !== "bekliyor") continue;
      const listForVehicle = grouped.get(rental.vehicleId) ?? [];
      listForVehicle.push(rental);
      grouped.set(rental.vehicleId, listForVehicle);
    }
    for (const items of grouped.values()) {
      items.sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
    }
    return grouped;
  }, [rentals]);

  const list = useMemo(() => {
    let items = fleet;
    if (filter !== "hepsi") items = items.filter((v) => v.status === filter);
    if (q.trim()) {
      const s = q.toLowerCase();
      items = items.filter(
        (v) =>
          v.name.toLowerCase().includes(s) ||
          v.brand.toLowerCase().includes(s) ||
          v.group.toLowerCase().includes(s) ||
          (openByVehicle.get(v.id) ?? []).some(
            (rental) =>
              rental.customer.name.toLowerCase().includes(s) ||
              rental.pnr.toLowerCase().includes(s) ||
              rental.customer.phone.includes(s),
          ),
      );
    }
    return items;
  }, [fleet, filter, q, openByVehicle]);

  const active = list.find((v) => v.id === selected) ?? null;

  useEffect(() => {
    if (!active) return;
    setKm(active.km);
    const model = models.find((item) => item.slug === active.vehicleSlug);
    const brand = model?.brand || active.brand;
    setEditModelId(model?.id || "");
    setEditBrand(brand);
    setEditName(nameWithoutBrand(brand, model?.name || active.name));
    setEditGroup(asGroup(model?.group || active.group));
    setEditGear(asGear(model?.transmission));
    setEditFuelType(asFuel(model?.fuel));
    setEditSeats(asSeat(model?.capacity));
    setEditImage(null);
    setEditImageTag("");
  }, [active, models]);

  async function reload() {
    const [data, bookings, options] = await Promise.all([fetchFleet(), fetchRentals(), fetchFleetFormOptions()]);
    setFleet(data);
    setRentals(bookings);
    setModels(options.models);
  }

  function applyNewModel(modelId: string) {
    setNewModelId(modelId);
    const model = models.find((item) => item.id === modelId);
    if (!model) return;
    setNewBrand(model.brand);
    setNewName(model.name);
    setNewGroup(asGroup(model.group));
    setNewGear(asGear(model.transmission));
    setNewFuelType(asFuel(model.fuel));
    setNewSeats(asSeat(model.capacity));
  }

  async function addVehicle() {
    if (saving) return;
    setSaving(true);
    setActionError("");
    try {
      const imageUrl = await resolveVehicleImage(newImage, newImageTag);
      await createFleetVehicle({
        modelId: newModelId || undefined,
        name: newName,
        brand: newBrand,
        km: newKm,
        imageUrl,
        fuel: newFuelType,
        transmission: newGear,
        group: newGroup,
        capacity: newSeats,
      });
      setNewBrand("");
      setNewName("");
      setNewModelId("");
      setNewImage(null);
      setNewImageTag("");
      setAdding(false);
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Araç eklenemedi");
    } finally {
      setSaving(false);
    }
  }

  async function removeVehicle() {
    if (!active || saving) return;
    const open = openByVehicle.get(active.id) ?? [];
    if (open.length > 0) {
      setActionError("Açık kiralaması veya rezervasyonu olan araç silinemez.");
      return;
    }
    if (!window.confirm(`${active.name} silinsin mi? Bu araca ait eski kiralama kayıtları da silinir.`)) return;
    setSaving(true);
    setActionError("");
    try {
      await deleteFleetVehicle(active.recordId);
      setSelected(null);
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Araç silinemedi");
    } finally {
      setSaving(false);
    }
  }

  async function saveVehicle() {
    if (!active || saving) return;
    setSaving(true);
    setActionError("");
    try {
      const imageUrl = await resolveVehicleImage(editImage, editImageTag);
      await updateFleetVehicle({
        recordId: active.recordId,
        modelId: editModelId,
        brand: editBrand,
        name: editName,
        km,
        imageUrl,
        fuel: editFuelType,
        transmission: editGear,
        group: editGroup,
        capacity: editSeats,
      });
      setEditImage(null);
      setEditImageTag("");
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  async function toggleBooking(vehicle: FleetVehicle) {
    if (saving) return;
    const closing = vehicle.status !== "bakimda";
    if (closing && !window.confirm(`${vehicle.name} rezervasyona kapatılsın mı? Sitede müsait görünmez.`)) return;
    setSaving(true);
    setActionError("");
    try {
      if (closing) await updateFleetUnit(vehicle.recordId, { status: "bakimda" });
      else await releaseFleetVehicle(vehicle.recordId);
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Müsaitlik güncellenemedi");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-ink-muted">Yükleniyor…</p>;
  if (error) {
    return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Araçlar</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Filo durumu, kiracı ve müsaitlik. Kapatılan araç sitede seçilemez.
          </p>
        </div>
          <div className="flex items-center gap-3">
            <p className="text-sm text-ink-muted">{list.length} kayıt</p>
            <button type="button" className="btn-primary text-sm" onClick={() => setAdding((open) => !open)}>
              {adding ? "Formu kapat" : "Araç ekle"}
            </button>
          </div>
        </div>

        <VehicleOrder />

        {adding && (
          <form
            className="mt-6 rounded-2xl border border-surface-border bg-white p-5"
            onSubmit={(e) => {
              e.preventDefault();
              void addVehicle();
            }}
          >
            <h2 className="font-display text-lg font-bold text-ink">Yeni araç</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm text-ink-muted">
                Marka
                <input
                  required
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder="Renault"
                  className="mt-1 w-full rounded-xl border border-surface-border px-3 py-2 text-ink"
                />
              </label>
              <label className="text-sm text-ink-muted">
                Araç adı
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Clio"
                  className="mt-1 w-full rounded-xl border border-surface-border px-3 py-2 text-ink"
                />
              </label>
              <label className="text-sm text-ink-muted">
                Kayıtlı modelden doldur
                <select
                  value={newModelId}
                  onChange={(e) => applyNewModel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
                >
                  <option value="">Yeni ad yaz</option>
                  {models.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm text-ink-muted">
                Araç grubu
                <select
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
                >
                  {groupOptions(newGroup).map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm text-ink-muted">
                Vites
                <select
                  value={newGear}
                  onChange={(e) => setNewGear(e.target.value as (typeof GEARS)[number])}
                  className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
                >
                  {GEARS.map((gear) => (
                    <option key={gear} value={gear}>
                      {gear}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm text-ink-muted">
                Yakıt
                <select
                  value={newFuelType}
                  onChange={(e) => setNewFuelType(e.target.value as (typeof FUELS)[number])}
                  className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
                >
                  {FUELS.map((fuel) => (
                    <option key={fuel} value={fuel}>
                      {fuel}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm text-ink-muted">
                Kişi
                <select
                  value={newSeats}
                  onChange={(e) => setNewSeats(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
                >
                  {seatOptions(newSeats).map((seat) => (
                    <option key={seat} value={seat}>
                      {seat} kişi
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm text-ink-muted">
                Kilometre
                <input
                  type="number"
                  min={0}
                  value={newKm}
                  onChange={(e) => setNewKm(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-surface-border px-3 py-2 text-ink"
                />
              </label>
              <label className="text-sm text-ink-muted">
                Görsel dosyası
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => setNewImage(e.target.files?.[0] || null)}
                  className="mt-1 w-full text-sm text-ink"
                />
              </label>
            </div>
            <ImageTagField value={newImageTag} onChange={setNewImageTag} />
            <p className="mt-3 text-xs text-ink-muted">
              Aynı marka ve adı tekrar ekleseniz de sitede ayrı bir kart açılır. Kayıtlı modeli seçersen fiyat ve görsel oradan kopyalanır. Dosya ya da etiket yeter. İkisi birden doluysa dosya kaydolur.
            </p>
            <button type="submit" className="btn-primary mt-4 text-sm" disabled={saving}>
              {saving ? "Kaydediliyor…" : "Filoya ekle"}
            </button>
            {actionError && <p className="mt-2 text-sm text-rose-600">{actionError}</p>}
          </form>
        )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Model veya grup ara…"
          className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                filter === f
                  ? "bg-brand text-white"
                  : "border border-surface-border bg-white text-ink-muted hover:text-ink"
              }`}
            >
              {f === "hepsi" ? "Hepsi" : STATUS_LABEL[f]}
            </button>
          ))}
        </div>
      </div>
      {actionError ? <p className="mt-3 text-sm text-rose-600">{actionError}</p> : null}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-surface-border bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-surface-border bg-surface-soft text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Araç</th>
              <th className="px-4 py-3 font-medium">Durum</th>
              <th className="px-4 py-3 font-medium">Müsaitlik</th>
              <th className="px-4 py-3 font-medium">Kiracı ve süre</th>
              <th className="px-4 py-3 font-medium">Konum</th>
              <th className="px-4 py-3 font-medium">Yakıt</th>
              <th className="px-4 py-3 font-medium">Km</th>
              <th className="px-4 py-3 font-medium">Güncelleme</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {list.map((v) => (
              <tr
                key={v.id}
                onClick={() => setSelected(v.id)}
                className={`cursor-pointer hover:bg-surface-soft/60 ${active?.id === v.id ? "bg-brand-light" : ""}`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-soft">
                      {v.image && (
                        <img src={photoSrc(v.image)} alt="" className="h-full w-full object-contain p-0.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{v.name}</p>
                      <p className="text-xs text-ink-muted">{specLine(models, v)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <FleetStatusBadge status={v.status} />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={(event) => {
                      event.stopPropagation();
                      void toggleBooking(v);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      v.status === "bakimda"
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "border border-surface-border bg-white text-ink hover:border-brand hover:text-brand"
                    }`}
                  >
                    {v.status === "bakimda" ? "Aç" : "Kapat"}
                  </button>
                </td>
                <td className="max-w-[260px] px-4 py-3">
                  <RentalSummary rentals={openByVehicle.get(v.id) ?? []} />
                </td>
                <td className="max-w-[220px] truncate px-4 py-3 text-ink-muted">{v.locationLabel}</td>
                <td className="px-4 py-3 text-ink-muted">{asFuel(models.find((model) => model.slug === v.vehicleSlug)?.fuel)}</td>
                <td className="px-4 py-3 text-ink-muted">{v.km.toLocaleString("tr-TR")}</td>
                <td className="px-4 py-3 text-ink-muted">{formatRelative(v.lastUpdated)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-ink-muted">Kayıt bulunamadı.</p>
        )}
      </div>

      {active && (
        <form
          className="mt-6 rounded-2xl border border-surface-border bg-white p-5"
          onSubmit={(e) => {
            e.preventDefault();
            void saveVehicle();
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">{active.name}</h2>
              <p className="text-sm text-ink-muted">{specLine(models, active)}</p>
            </div>
            <FleetStatusBadge status={active.status} />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm text-ink-muted">
              Marka
              <input
                required
                value={editBrand}
                onChange={(e) => setEditBrand(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
              />
            </label>
            <label className="text-sm text-ink-muted">
              Araç adı
              <input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
              />
            </label>
            <label className="text-sm text-ink-muted">
              Araç grubu
              <select
                value={editGroup}
                onChange={(e) => setEditGroup(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
              >
                {groupOptions(editGroup).map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm text-ink-muted">
              Vites
              <select
                value={editGear}
                onChange={(e) => setEditGear(e.target.value as (typeof GEARS)[number])}
                className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
              >
                {GEARS.map((gear) => (
                  <option key={gear} value={gear}>
                    {gear}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm text-ink-muted">
              Yakıt
              <select
                value={editFuelType}
                onChange={(e) => setEditFuelType(e.target.value as (typeof FUELS)[number])}
                className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
              >
                {FUELS.map((fuel) => (
                  <option key={fuel} value={fuel}>
                    {fuel}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm text-ink-muted">
              Kişi
              <select
                value={editSeats}
                onChange={(e) => setEditSeats(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-ink"
              >
                {seatOptions(editSeats).map((seat) => (
                  <option key={seat} value={seat}>
                    {seat} kişi
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm text-ink-muted">
              Kilometre
              <input
                type="number"
                min={0}
                value={km}
                onChange={(e) => setKm(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-surface-border px-3 py-2 text-ink"
              />
            </label>
            <label className="text-sm text-ink-muted">
              Görsel dosyası
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => setEditImage(e.target.files?.[0] || null)}
                className="mt-1 w-full text-sm text-ink"
              />
            </label>
          </div>
          <ImageTagField value={editImageTag} onChange={setEditImageTag} />
          <p className="mt-2 text-xs text-ink-muted">
            Marka ve araç adı sitedeki kartta görünür. Dosya ya da etiket yeter. İkisi birden doluysa dosya kaydolur.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="submit" className="btn-primary text-sm" disabled={saving}>
              {saving ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
            </button>
            <button
              type="button"
              className="btn-outline text-sm"
              disabled={saving}
              onClick={() => void toggleBooking(active)}
            >
              {active.status === "bakimda" ? "Rezervasyona aç" : "Rezervasyona kapat"}
            </button>
            <button
              type="button"
              className="btn-outline text-sm text-rose-700"
              disabled={saving}
              onClick={() => void removeVehicle()}
            >
              Aracı sil
            </button>
          </div>
          <RentalDetails rentals={openByVehicle.get(active.id) ?? []} />
          <p className="mt-3 text-xs text-ink-muted">
            Kirada ve rezerveli durum kiralama kaydından gelir. Kapatılan araç yeni rezervasyon almaz; açılınca durum kayda göre yeniden hesaplanır.
          </p>
          {actionError && <p className="mt-2 text-sm text-rose-600">{actionError}</p>}
        </form>
      )}
    </div>
  );
}

function nameWithoutBrand(brand: string, name: string): string {
  const cleanBrand = brand.trim();
  const cleanName = name.trim();
  if (!cleanBrand) return cleanName;
  if (cleanName.toLocaleLowerCase("tr").startsWith(cleanBrand.toLocaleLowerCase("tr"))) {
    return cleanName.slice(cleanBrand.length).trim();
  }
  return cleanName;
}

function groupOptions(current: string): string[] {
  return GROUPS.includes(current as (typeof GROUPS)[number]) ? [...GROUPS] : [current, ...GROUPS];
}

function specLine(models: FleetModelOption[], vehicle: FleetVehicle): string {
  const model = models.find((item) => item.slug === vehicle.vehicleSlug);
  return [asGroup(model?.group || vehicle.group), asGear(model?.transmission), asFuel(model?.fuel), `${asSeat(model?.capacity)} kişi`].join(" · ");
}

async function resolveVehicleImage(file: File | null, tag: string): Promise<string | undefined> {
  if (file) return uploadVehicleImage(file);
  const fromTag = imageFromTag(tag);
  return fromTag || undefined;
}

function ImageTagField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  let preview = "";
  let hint = "";
  if (value.trim()) {
    try {
      preview = imageFromTag(value);
    } catch (error) {
      hint = error instanceof Error ? error.message : "Etiket okunamadı.";
    }
  }
  return (
    <label className="mt-3 block text-sm text-ink-muted">
      Görsel etiketi
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        placeholder='<img data-ci-make="BMW" data-ci-model="3 Series" data-ci-year="2022">'
        className="mt-1 w-full rounded-xl border border-surface-border px-3 py-2 font-mono text-xs text-ink"
      />
      {preview ? (
        <img src={preview} alt="" className="mt-2 h-24 w-40 rounded-lg bg-surface-soft object-contain" />
      ) : hint ? (
        <span className="mt-1 block text-xs text-rose-600">{hint}</span>
      ) : (
        <span className="mt-1 block text-xs">
          Car Images etiketini yapıştır. Marka ve model kartta stüdyo görseli olur. Eski img adresleri de geçerlidir.
        </span>
      )}
    </label>
  );
}

function photoSrc(src: string): string {
  if (src.startsWith("http") || src.startsWith("blob:") || src.startsWith("/")) return src;
  return `/${src}`;
}

function RentalSummary({ rentals }: { rentals: Rental[] }) {
  const first = rentals[0];
  if (!first) return <span className="text-ink-muted">—</span>;
  return (
    <div>
      <p className="font-medium text-ink">{first.customer.name}</p>
      <p className="text-xs text-ink-muted">
        {formatDateTime(first.startAt)} → {formatDateTime(first.endAt)}
      </p>
      <p className="font-mono text-xs text-ink-muted">
        {first.pnr}
        {rentals.length > 1 ? ` · +${rentals.length - 1}` : ""}
      </p>
    </div>
  );
}

function RentalDetails({ rentals }: { rentals: Rental[] }) {
  if (rentals.length === 0) {
    return <p className="mt-4 text-sm text-ink-muted">Bu araçta açık kiralama veya rezervasyon yok.</p>;
  }
  return (
    <div className="mt-5 space-y-3">
      <h3 className="text-sm font-semibold text-ink">Kim kullanıyor</h3>
      {rentals.map((rental) => (
        <div key={rental.id} className="rounded-xl border border-surface-border bg-surface-soft/50 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-ink">{rental.customer.name}</p>
              <p className="font-mono text-xs text-ink-muted">{rental.pnr}</p>
            </div>
            <RentalStatusBadge status={rental.status} approved={Boolean(rental.approvedAt)} />
          </div>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink-muted">Süre</dt>
              <dd className="font-medium text-ink">
                {formatDateTime(rental.startAt)}
                <br />
                {formatDateTime(rental.endAt)}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Alış / bırakış</dt>
              <dd className="font-medium text-ink">
                {rental.pickup}
                <br />
                {rental.dropoff}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Telefon</dt>
              <dd className="font-medium text-ink">
                <a href={`tel:${rental.customer.phone.replace(/\s/g, "")}`} className="hover:text-brand">
                  {rental.customer.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">E-posta</dt>
              <dd className="break-all font-medium text-ink">{rental.customer.email || "—"}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Toplam / depozito</dt>
              <dd className="font-medium text-ink">
                {rental.totalPrice} · {rental.deposit}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Uçuş</dt>
              <dd className="font-medium text-ink">{rental.flightNumber || "—"}</dd>
            </div>
          </dl>
          <Link
            href={`/panel/kiralamalar?pnr=${encodeURIComponent(rental.pnr)}`}
            className="mt-3 inline-block text-sm font-medium text-brand hover:underline"
          >
            Kiralama kaydını aç
          </Link>
        </div>
      ))}
    </div>
  );
}

export default function PanelVehiclesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Yükleniyor…</p>}>
      <VehiclesInner />
    </Suspense>
  );
}
