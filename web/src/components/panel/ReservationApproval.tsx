"use client";

import { useState } from "react";
import type { RentalDocumentKind } from "@/lib/panel-types";

const FIELDS: { kind: RentalDocumentKind; label: string }[] = [
  { kind: "identity", label: "Pasaport veya kimlik" },
  { kind: "license", label: "Ehliyet" },
  { kind: "ticket", label: "Uçak bileti" },
];

export function ReservationApproval({
  saving,
  onClose,
  onConfirm,
}: {
  saving: boolean;
  onClose: () => void;
  onConfirm: (files: Partial<Record<RentalDocumentKind, File>>) => void;
}) {
  const [files, setFiles] = useState<Partial<Record<RentalDocumentKind, File>>>({});

  return (
    <form
      className="rounded-2xl border border-surface-border bg-surface-soft/60 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onConfirm(files);
      }}
    >
      <p className="font-semibold text-ink">Rezervasyonu onayla</p>
      <p className="mt-1 text-sm text-ink-muted">
        Pasaport veya kimlik, ehliyet ve uçak bileti görsellerini buradan ekleyin. Hiçbiri zorunlu değil; boş bırakıp da onaylayabilirsiniz.
      </p>
      <div className="mt-4 space-y-3">
        {FIELDS.map((field) => (
          <label key={field.kind} className="block text-sm">
            <span className="mb-1.5 block font-medium text-ink">
              {field.label} <span className="font-normal text-ink-muted">(isteğe bağlı)</span>
            </span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(event) => {
                const file = event.target.files?.[0];
                setFiles((current) => ({ ...current, [field.kind]: file }));
              }}
              className="block w-full text-sm text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink"
            />
          </label>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className="btn-primary text-sm">
          {saving ? "Onaylanıyor…" : "Onayla"}
        </button>
        <button type="button" disabled={saving} onClick={onClose} className="btn-outline text-sm">
          Vazgeç
        </button>
      </div>
    </form>
  );
}
