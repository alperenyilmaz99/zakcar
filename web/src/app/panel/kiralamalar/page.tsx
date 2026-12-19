"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ManualReservationForm } from "@/components/panel/ManualReservationForm";
import { RentalDocumentList } from "@/components/panel/RentalDocumentList";
import { ReservationApproval } from "@/components/panel/ReservationApproval";
import { ReservationEditor } from "@/components/panel/ReservationEditor";
import { approveRental, downloadReservationPdf, fetchRentals, rentalMailWarning, updateRentalStatus } from "@/lib/panel-api";
import type { RentalDocumentKind } from "@/lib/panel-types";
import { stripLocaleNote } from "@/lib/reservation-copy";
import { RENTAL_STATUS_LABEL } from "@/lib/panel-data";
import type { Rental } from "@/lib/panel-types";
import { RentalStatusBadge, formatDateTime } from "@/components/panel/Badges";

const FILTERS = ["hepsi", "aktif", "bekliyor", "tamamlandi", "iptal"] as const;

function RentalsInner() {
  const params = useSearchParams();
  const initial = params.get("durum") ?? "hepsi";
  const pnrQuery = params.get("pnr") ?? "";
  const editQuery = params.get("duzenle") === "1";
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>(
    FILTERS.includes(initial as (typeof FILTERS)[number])
      ? (initial as (typeof FILTERS)[number])
      : "hepsi",
  );
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [approving, setApproving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const detailRef = useRef<HTMLElement>(null);
  const openedEdit = useRef(false);

  function revealDetail(id: string) {
    setSelected(id);
    setApproving(false);
    setEditing(false);
    requestAnimationFrame(() => {
      const node = detailRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const visible = rect.top >= 0 && rect.top < window.innerHeight - 80;
      if (!visible) node.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchRentals();
        if (!cancelled) setRentals(data);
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

  useEffect(() => {
    if (!pnrQuery) return;
    const match = rentals.find((rental) => rental.pnr.toLowerCase() === pnrQuery.toLowerCase());
    if (match) {
      revealDetail(match.id);
      if (editQuery && !openedEdit.current) {
        openedEdit.current = true;
        setEditing(true);
      }
    }
    // revealDetail only selects the matching reservation and scrolls its detail into view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pnrQuery, editQuery, rentals]);

  const list = useMemo(() => {
    let items = rentals;
    if (filter !== "hepsi") items = items.filter((r) => r.status === filter);
    if (q.trim()) {
      const s = q.toLowerCase();
      items = items.filter(
        (r) =>
          r.customer.name.toLowerCase().includes(s) ||
          r.pnr.toLowerCase().includes(s) ||
          r.vehicleName.toLowerCase().includes(s) ||
          r.customer.phone.includes(s),
      );
    }
    return items;
  }, [rentals, filter, q]);

  const detail = list.find((r) => r.id === selected) ?? list[0] ?? null;

  async function changeStatus(status: Rental["status"]) {
    if (!detail || saving) return;
    setSaving(true);
    setActionError("");
    try {
      const result = await updateRentalStatus(detail.id, status);
      setApproving(false);
      setRentals(await fetchRentals());
      if (result) setActionError(rentalMailWarning(result));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Güncellenemedi");
    } finally {
      setSaving(false);
    }
  }

  async function confirmApproval(files: Partial<Record<RentalDocumentKind, File>>) {
    if (!detail || saving) return;
    setSaving(true);
    setActionError("");
    try {
      const result = await approveRental(detail.id, files);
      setApproving(false);
      setRentals(await fetchRentals());
      setActionError(rentalMailWarning(result));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Onaylanamadı");
    } finally {
      setSaving(false);
    }
  }

  const waiting = detail?.status === "bekliyor" && !detail.approvedAt;
  const actions: Array<{ status: Rental["status"]; label: string }> =
    waiting
      ? [{ status: "iptal", label: "İptal et" }]
      : detail?.status === "bekliyor"
        ? [
            { status: "aktif", label: "Teslim et" },
            { status: "iptal", label: "İptal et" },
          ]
        : detail?.status === "aktif"
          ? [
              { status: "tamamlandi", label: "İade alındı" },
              { status: "iptal", label: "İptal et" },
            ]
          : [];

  if (loading) return <p className="text-sm text-ink-muted">Yükleniyor…</p>;
  if (error) {
    return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Kiralamalar
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Kiracı, PNR, teslim / iade ve depozito.</p>
        </div>
        <p className="text-sm text-ink-muted">{list.length} kayıt</p>
      </div>
      {actionError ? <p className="mt-4 text-sm text-rose-600">{actionError}</p> : null}

      <ManualReservationForm
        onCreated={(pnr) => {
          void fetchRentals()
            .then((rows) => {
              setRentals(rows);
              const match = rows.find((rental) => rental.pnr === pnr);
              if (match) revealDetail(match.id);
            })
            .catch((err: unknown) => {
              setActionError(err instanceof Error ? err.message : "Liste yenilenemedi");
            });
        }}
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="İsim, PNR, araç veya telefon…"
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
              {f === "hepsi" ? "Hepsi" : RENTAL_STATUS_LABEL[f]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="overflow-hidden rounded-2xl border border-surface-border bg-white lg:col-span-3">
          <ul className="divide-y divide-surface-border">
            {list.map((r) => {
              const active = (selected ?? list[0]?.id) === r.id;
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => revealDetail(r.id)}
                    className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition ${
                      active ? "bg-brand-light" : "hover:bg-surface-soft/80"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        {r.customer.name}{" "}
                        <span className="font-mono text-xs font-normal text-ink-muted">{r.pnr}</span>
                      </p>
                      <p className="mt-0.5 truncate text-sm text-ink-muted">
                        {r.vehicleName}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {formatDateTime(r.startAt)} → {formatDateTime(r.endAt)}
                      </p>
                    </div>
                    <RentalStatusBadge status={r.status} approved={Boolean(r.approvedAt)} />
                  </button>
                </li>
              );
            })}
            {list.length === 0 && (
              <li className="px-4 py-10 text-center text-sm text-ink-muted">Kayıt bulunamadı.</li>
            )}
          </ul>
        </div>

        <aside
          ref={detailRef}
          className="rounded-2xl border border-surface-border bg-white p-5 lg:sticky lg:top-4 lg:col-span-2 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto"
        >
          {detail ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Detay</p>
                  <h2 className="mt-1 font-display text-xl font-bold text-ink">{detail.customer.name}</h2>
                  <p className="font-mono text-sm text-ink-muted">{detail.pnr}</p>
                </div>
                <RentalStatusBadge status={detail.status} approved={Boolean(detail.approvedAt)} />
              </div>
              {editing ? (
                <ReservationEditor
                  rentalId={detail.id}
                  onClose={() => setEditing(false)}
                  onSaved={() => {
                    setEditing(false);
                    void fetchRentals()
                      .then(setRentals)
                      .catch((err: unknown) => {
                        setActionError(err instanceof Error ? err.message : "Liste yenilenemedi");
                      });
                  }}
                />
              ) : (
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-ink-muted">Telefon</dt>
                  <dd className="font-medium text-ink">
                    <a href={`tel:${detail.customer.phone.replace(/\s/g, "")}`} className="hover:text-brand">
                      {detail.customer.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">E-posta</dt>
                  <dd className="break-all font-medium text-ink">{detail.customer.email || "—"}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Ehliyet no</dt>
                  <dd className="font-medium text-ink">{detail.customer.licenseNo || "—"}</dd>
                </div>
                <div className="border-t border-surface-border pt-3">
                  <dt className="text-ink-muted">Süre</dt>
                  <dd className="font-medium text-ink">
                    {formatDateTime(detail.startAt)}
                    <br />
                    {formatDateTime(detail.endAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Araç</dt>
                  <dd className="font-medium text-ink">
                    {detail.vehicleName}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Alış / Bırakış</dt>
                  <dd className="font-medium text-ink">
                    {detail.pickup}
                    <br />
                    {detail.dropoff}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-3 border-t border-surface-border pt-3">
                  <div>
                    <dt className="text-ink-muted">Günlük</dt>
                    <dd className="font-semibold text-ink">{detail.dailyPrice}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Toplam</dt>
                    <dd className="font-semibold text-ink">{detail.totalPrice}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Depozito</dt>
                    <dd className="font-semibold text-ink">{detail.deposit}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Uçuş</dt>
                    <dd className="font-semibold text-ink">{detail.flightNumber || "—"}</dd>
                  </div>
                </div>
                {stripLocaleNote(detail.notes) ? (
                  <div className="rounded-xl bg-surface-soft px-3 py-2 text-ink-muted">{stripLocaleNote(detail.notes)}</div>
                ) : null}
              </dl>
              )}
              <RentalDocumentList documents={detail.documents} />
              {waiting && approving ? (
                <ReservationApproval saving={saving} onClose={() => setApproving(false)} onConfirm={(files) => void confirmApproval(files)} />
              ) : null}
              <div className="flex flex-wrap gap-2">
                {!editing ? (
                  <button type="button" disabled={saving} onClick={() => { setApproving(false); setEditing(true); }} className="btn-outline text-sm">
                    Düzenle
                  </button>
                ) : null}
                {waiting && !approving && !editing ? (
                  <button type="button" disabled={saving} onClick={() => setApproving(true)} className="btn-primary text-sm">
                    Rezervasyonu onayla
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => {
                    setDownloading(true);
                    setActionError("");
                    void downloadReservationPdf(detail.pnr)
                      .catch((err: unknown) => {
                        setActionError(err instanceof Error ? err.message : "PDF indirilemedi.");
                      })
                      .finally(() => setDownloading(false));
                  }}
                  className="btn-outline text-sm"
                >
                  {downloading ? "PDF hazırlanıyor" : "PDF indir"}
                </button>
                {(editing ? [] : actions).map((action) => (
                    <button
                      key={action.status}
                      type="button"
                      disabled={saving}
                      onClick={() => void changeStatus(action.status)}
                      className={action.status === "iptal" ? "btn-outline text-sm" : "btn-primary text-sm"}
                    >
                      {saving ? "Kaydediliyor…" : action.label}
                    </button>
                  ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-ink-muted">Detay için bir kiralama seçin.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function PanelRentalsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Yükleniyor…</p>}>
      <RentalsInner />
    </Suspense>
  );
}
