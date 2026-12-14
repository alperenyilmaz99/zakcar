"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { VEHICLE_GROUPS } from "@/lib/vehicle-groups";
import { moveVehicleInGroup } from "@/lib/vehicle-order";

type Row = { slug: string; name: string; group: string };

async function staffToken(): Promise<string> {
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Oturum bulunamadı. Tekrar giriş yapın.");
  return token;
}

function shortName(name: string): string {
  return name.replace(/ araç kiralama$/i, "");
}

export function VehicleOrder() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/vehicles", { cache: "no-store" });
    const data = (await res.json()) as Array<{ slug?: string; name?: string; group?: string }>;
    if (!Array.isArray(data)) throw new Error("Araç listesi okunamadı.");
    setRows(
      data
        .filter((item) => item.slug && item.group)
        .map((item) => ({ slug: item.slug || "", name: shortName(item.name || item.slug || ""), group: item.group || "" })),
    );
  }

  useEffect(() => {
    let active = true;
    load()
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Sıra yüklenemedi");
      });
    return () => {
      active = false;
    };
  }, []);

  async function move(slug: string, delta: number) {
    const next = moveVehicleInGroup(rows, slug, delta);
    if (!next || busy) return;
    setBusy(true);
    setError("");
    setNote("");
    setRows(next);
    try {
      const token = await staffToken();
      const res = await fetch("/api/panel/content", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ kind: "vehicle-order", slugs: next.map((item) => item.slug) }),
      });
      const payload = (await res.json()) as { error?: string; stored?: string };
      if (!res.ok) throw new Error(payload.error || "Sıra kaydedilemedi");
      setNote(payload.stored === "file" ? "Sıra yerel dosyaya yazıldı. Canlıda kalması için vehicle-order.sql dosyasını bir kez çalıştırın." : "Sıra güncellendi.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sıra kaydedilemedi");
      await load().catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  const groups = [
    ...VEHICLE_GROUPS.filter((group) => rows.some((row) => row.group === group)),
    ...[...new Set(rows.map((row) => row.group))].filter((group) => !VEHICLE_GROUPS.includes(group as (typeof VEHICLE_GROUPS)[number])),
  ];

  return (
    <section className="mt-6 rounded-2xl border border-surface-border bg-white p-5">
      <h2 className="font-display text-lg font-bold text-ink">Segment sırası</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Araçlar Ekonomik’ten Minivan’a sınıf sınıf durur. Yukarı ve aşağı, yalnızca aynı sınıfın içinde yer değiştirir.
      </p>
      {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
      {note ? <p className="mt-3 text-sm text-ink-muted">{note}</p> : null}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {groups.map((group) => {
          const items = rows.filter((row) => row.group === group);
          return (
            <div key={group} className="rounded-xl border border-surface-border">
              <h3 className="border-b border-surface-border bg-surface-soft px-3 py-2 text-sm font-semibold text-ink">
                {group} <span className="font-normal text-ink-muted">{items.length}</span>
              </h3>
              <ul>
                {items.map((item, index) => (
                  <li key={item.slug} className="flex items-center justify-between gap-3 border-b border-surface-border px-3 py-2 last:border-b-0">
                    <p className="min-w-0 text-sm text-ink">
                      <span className="text-ink-muted">{index + 1}.</span> {item.name}
                    </p>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" className="btn-outline px-2 py-1 text-xs" disabled={busy || index === 0} onClick={() => void move(item.slug, -1)}>
                        Yukarı
                      </button>
                      <button
                        type="button"
                        className="btn-outline px-2 py-1 text-xs"
                        disabled={busy || index === items.length - 1}
                        onClick={() => void move(item.slug, 1)}
                      >
                        Aşağı
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
