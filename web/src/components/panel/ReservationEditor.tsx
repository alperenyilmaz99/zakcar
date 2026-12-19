"use client";

import { useEffect, useState } from "react";
import { fetchReservationEdit, saveReservationEdit, type ReservationEdit } from "@/lib/panel-api";

function localInput(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function vehicleLabel(vehicle: ReservationEdit["vehicles"][number], vehicles: ReservationEdit["vehicles"]) {
  const shared = vehicles.filter((item) => item.name === vehicle.name).length > 1;
  const office = shared && vehicle.officeName ? ` · ${vehicle.officeName}` : "";
  return `${vehicle.name}${office}`;
}

export function ReservationEditor({
  rentalId,
  onClose,
  onSaved,
}: {
  rentalId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<ReservationEdit | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setDraft(null);
    setError("");
    fetchReservationEdit(rentalId)
      .then((data) => {
        if (!cancelled) setDraft(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Rezervasyon okunamadı.");
      });
    return () => {
      cancelled = true;
    };
  }, [rentalId]);

  function patch(next: Partial<ReservationEdit>) {
    setDraft((current) => (current ? { ...current, ...next } : current));
  }

  async function save() {
    if (!draft || saving) return;
    const start = new Date(draft.startAt);
    const end = new Date(draft.endAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError("Alış ve bırakış saatini girin.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await saveReservationEdit({
        id: draft.id,
        fullName: draft.fullName,
        phone: draft.phone,
        email: draft.email,
        licenseNo: draft.licenseNo,
        fleetVehicleId: draft.fleetVehicleId,
        pickupCode: draft.pickupCode,
        dropoffCode: draft.dropoffCode,
        startAt: start.toISOString(),
        endAt: end.toISOString(),
        dailyPrice: draft.dailyPrice,
        totalPrice: draft.totalPrice,
        deposit: draft.deposit,
        flightNumber: draft.flightNumber,
        notes: draft.notes,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  if (error && !draft) return <p className="text-sm text-rose-600">{error}</p>;
  if (!draft) return <p className="text-sm text-ink-muted">Düzenleme formu yükleniyor…</p>;

  const field = "w-full rounded-xl border border-surface-border px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <p className="text-sm text-ink-muted">Kayıt durumu değişmez. Kaydettikten sonra onay veya iptal yapılabilir.</p>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">Ad soyad</span>
        <input required value={draft.fullName} onChange={(event) => patch({ fullName: event.target.value })} className={field} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">Telefon</span>
        <input required value={draft.phone} onChange={(event) => patch({ phone: event.target.value })} className={field} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">E-posta</span>
        <input type="email" value={draft.email} onChange={(event) => patch({ email: event.target.value })} className={field} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">Ehliyet no</span>
        <input value={draft.licenseNo} onChange={(event) => patch({ licenseNo: event.target.value })} className={field} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Alış</span>
          <input
            required
            type="datetime-local"
            value={localInput(draft.startAt)}
            onChange={(event) => patch({ startAt: event.target.value })}
            className={field}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Bırakış</span>
          <input
            required
            type="datetime-local"
            value={localInput(draft.endAt)}
            onChange={(event) => patch({ endAt: event.target.value })}
            className={field}
          />
        </label>
      </div>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">Araç</span>
        <select
          required
          value={draft.fleetVehicleId}
          onChange={(event) => patch({ fleetVehicleId: event.target.value })}
          className={field}
        >
          {draft.vehicles.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicleLabel(vehicle, draft.vehicles)}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Alış ofisi</span>
          <select value={draft.pickupCode} onChange={(event) => patch({ pickupCode: event.target.value })} className={field}>
            {draft.offices.map((office) => (
              <option key={office.code} value={office.code}>
                {office.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Bırakış ofisi</span>
          <select value={draft.dropoffCode} onChange={(event) => patch({ dropoffCode: event.target.value })} className={field}>
            {draft.offices.map((office) => (
              <option key={office.code} value={office.code}>
                {office.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Günlük</span>
          <input
            required
            inputMode="decimal"
            value={String(draft.dailyPrice)}
            onChange={(event) => patch({ dailyPrice: event.target.value })}
            className={field}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Toplam</span>
          <input
            required
            inputMode="decimal"
            value={String(draft.totalPrice)}
            onChange={(event) => patch({ totalPrice: event.target.value })}
            className={field}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Depozito</span>
          <input
            required
            inputMode="decimal"
            value={String(draft.deposit)}
            onChange={(event) => patch({ deposit: event.target.value })}
            className={field}
          />
        </label>
      </div>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">Uçuş</span>
        <textarea
          rows={3}
          value={draft.flightNumber}
          onChange={(event) => patch({ flightNumber: event.target.value })}
          className={field}
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">Not</span>
        <textarea rows={3} value={draft.notes} onChange={(event) => patch({ notes: event.target.value })} className={field} />
      </label>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className="btn-primary text-sm">
          {saving ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
        </button>
        <button type="button" disabled={saving} onClick={onClose} className="btn-outline text-sm">
          Vazgeç
        </button>
      </div>
    </form>
  );
}
