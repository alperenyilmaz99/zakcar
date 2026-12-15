"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { VEHICLE_GROUPS } from "@/lib/vehicle-groups";
import { swapVehicleInGroup } from "@/lib/vehicle-order";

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

function RankField({
  position,
  total,
  disabled,
  onCommit,
}: {
  position: number;
  total: number;
  disabled: boolean;
  onCommit: (position: number) => void;
}) {
  const [value, setValue] = useState(String(position));

  useEffect(() => {
    setValue(String(position));
  }, [position]);

  function commit() {
    const next = Number(value);
    if (!Number.isInteger(next) || next < 1 || next > total || next === position) {
      setValue(String(position));
      return;
    }
    onCommit(next);
  }

  return (
    <input
      type="number"
      min={1}
      max={total}
      inputMode="numeric"
      aria-label="Sıra"
      disabled={disabled}
      value={value}
      className="w-14 shrink-0 rounded-lg border border-surface-border px-2 py-1 text-center text-sm text-ink"
      onChange={(event) => setValue(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
}

export function VehicleOrder() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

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

  async function place(slug: string, position: number) {
    const next = swapVehicleInGroup(rows, slug, position);
    if (!next || busyRef.current) return;
    busyRef.current = true;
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
      busyRef.current = false;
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
        Sınıfın içindeki sıra numarasını yazıp Enter’a basın. 7. sıradaki araca 3 yazarsanız, 3. sıradaki araçla yer değiştirir.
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
                  <li key={item.slug} className="flex items-center gap-3 border-b border-surface-border px-3 py-2 last:border-b-0">
                    <RankField
                      position={index + 1}
                      total={items.length}
                      disabled={busy}
                      onCommit={(position) => void place(item.slug, position)}
                    />
                    <p className="min-w-0 text-sm text-ink">{item.name}</p>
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
