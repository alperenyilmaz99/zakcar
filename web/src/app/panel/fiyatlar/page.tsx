"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { EXTRA_OPTIONS } from "@/lib/extras";
import { EXTRA_PRICE_LABELS, type ExtraPriceMap } from "@/lib/extra-prices";

type PriceRow = {
  id: string;
  slug: string;
  name: string;
  vehicle_group: string;
  daily_price_try: number | null;
  deposit_try: number | null;
};

type Draft = { daily: string; deposit: string };

function asInput(value: number | null): string {
  if (value === null || Number.isNaN(Number(value))) return "0";
  return String(value);
}

function parseAmount(value: string): number {
  const amount = Number(value.trim().replace(",", "."));
  if (!Number.isFinite(amount) || amount < 0) throw new Error("Tutar 0 veya daha büyük bir sayı olmalı.");
  return Math.round(amount * 100) / 100;
}

async function staffToken(): Promise<string> {
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Oturum bulunamadı. Tekrar giriş yapın.");
  return token;
}

export default function PricesPage() {
  const [rows, setRows] = useState<PriceRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [extraDraft, setExtraDraft] = useState<Record<string, string>>({});

  const load = async () => {
    const supabase = createClient();
    const { data, error: queryError } = await supabase
      .from("vehicle_models")
      .select("id,slug,name,vehicle_group,daily_price_try,deposit_try")
      .eq("is_active", true)
      .order("vehicle_group")
      .order("name");
    if (queryError) throw queryError;
    const list = (data || []) as PriceRow[];
    setRows(list);
    setDrafts(
      Object.fromEntries(
        list.map((row) => [row.id, { daily: asInput(row.daily_price_try), deposit: asInput(row.deposit_try) }]),
      ),
    );
    const token = await staffToken();
    const extraRes = await fetch("/api/panel/extra-prices", {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    });
    const extraJson = (await extraRes.json()) as { prices?: ExtraPriceMap; error?: string };
    if (!extraRes.ok) throw new Error(extraJson.error || "Paket fiyatları okunamadı");
    const prices: Partial<ExtraPriceMap> = extraJson.prices || {};
    setExtraDraft(Object.fromEntries(EXTRA_OPTIONS.map((item) => [item.id, asInput(prices[item.id] ?? item.dailyTry)])));
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Fiyatlar okunamadı");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateDraft = (id: string, field: keyof Draft, value: string) => {
    setDrafts((current) => ({ ...current, [id]: { ...current[id], [field]: value } }));
  };

  const save = async (row: PriceRow) => {
    const draft = drafts[row.id];
    setBusyId(row.id);
    setError("");
    setNote("");
    try {
      const daily = parseAmount(draft?.daily ?? "0");
      const deposit = parseAmount(draft?.deposit ?? "0");
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("vehicle_models")
        .update({ daily_price_try: daily, deposit_try: deposit })
        .eq("id", row.id);
      if (updateError) throw updateError;
      setNote(`${row.name} kaydedildi.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kaydedilemedi");
    } finally {
      setBusyId(null);
    }
  };

  const saveExtras = async () => {
    setBusyId("extras");
    setError("");
    setNote("");
    try {
      const token = await staffToken();
      const body = Object.fromEntries(EXTRA_OPTIONS.map((item) => [item.id, extraDraft[item.id] ?? ""]));
      const res = await fetch("/api/panel/extra-prices", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(payload.error || "Paket fiyatları kaydedilemedi");
      setNote("Paket fiyatları güncellendi.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Paket fiyatları kaydedilemedi");
    } finally {
      setBusyId(null);
    }
  };

  const zeroAll = async () => {
    if (!window.confirm("Listedeki bütün günlük fiyatlar ve depozitolar 0 TL yapılsın mı?")) return;
    setBusyId("all");
    setError("");
    setNote("");
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("vehicle_models")
        .update({ daily_price_try: 0, deposit_try: 0 })
        .not("slug", "is", null);
      if (updateError) throw updateError;
      setNote("Bütün fiyatlar 0 TL yapıldı.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sıfırlanamadı");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Fiyatlar</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Günlük kiralama tutarı. Depozito süreye göredir: 1–3 gün 5.000 TL, 4–10 gün 10.000 TL, 11 gün ve üzeri 20.000 TL.
          </p>
        </div>
        <button type="button" className="btn-outline" onClick={zeroAll} disabled={loading || busyId !== null}>
          Tümünü sıfırla
        </button>
      </div>

      {error && <p className="mt-4 text-sm text-brand">{error}</p>}
      {note && <p className="mt-4 text-sm text-ink-muted">{note}</p>}

      <form
        className="card mt-6 grid gap-3 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void saveExtras();
        }}
      >
        <h2 className="font-display text-lg font-semibold text-ink">Paketler</h2>
        <p className="text-sm text-ink-muted">
          Rezervasyondaki ek seçeneklerin günlük tutarı. Gün sayısıyla çarpılır. Depozito bu listeden değişmez.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXTRA_OPTIONS.map((item) => (
            <label key={item.id} className="block text-sm">
              <span className="text-ink-muted">{EXTRA_PRICE_LABELS[item.id]} (TL/gün)</span>
              <input
                required
                inputMode="decimal"
                value={extraDraft[item.id] ?? ""}
                onChange={(event) => setExtraDraft((current) => ({ ...current, [item.id]: event.target.value }))}
                className="mt-1 h-10 w-full rounded-lg border border-surface-border px-3"
              />
            </label>
          ))}
        </div>
        <button type="submit" className="btn-primary w-fit" disabled={loading || busyId !== null}>
          {busyId === "extras" ? "Kaydediliyor…" : "Paket fiyatlarını kaydet"}
        </button>
      </form>

      {loading ? (
        <p className="mt-8 text-sm text-ink-muted">Yükleniyor...</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-y-2 text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-ink-muted">
                <th className="px-3">Model</th>
                <th className="px-3">Grup</th>
                <th className="px-3">Günlük TL</th>
                <th className="px-3">Depozito TL</th>
                <th className="px-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="card">
                  <td className="rounded-l-2xl px-3 py-3 font-medium text-ink">{row.name}</td>
                  <td className="px-3 py-3 text-ink-muted">{row.vehicle_group}</td>
                  <td className="px-3 py-3">
                    <input
                      inputMode="decimal"
                      value={drafts[row.id]?.daily ?? "0"}
                      onChange={(event) => updateDraft(row.id, "daily", event.target.value)}
                      className="h-10 w-28 rounded-lg border border-surface-border px-3"
                    />
                  </td>
                  <td className="px-3 py-3">
                    <input
                      inputMode="decimal"
                      value={drafts[row.id]?.deposit ?? "0"}
                      onChange={(event) => updateDraft(row.id, "deposit", event.target.value)}
                      className="h-10 w-28 rounded-lg border border-surface-border px-3"
                    />
                  </td>
                  <td className="rounded-r-2xl px-3 py-3 text-right">
                    <button
                      type="button"
                      className="btn-primary px-4 py-2"
                      disabled={busyId !== null}
                      onClick={() => save(row)}
                    >
                      {busyId === row.id ? "Kaydediliyor" : "Kaydet"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="mt-4 text-sm text-ink-muted">Kayıtlı model bulunamadı.</p>}
        </div>
      )}
    </div>
  );
}
