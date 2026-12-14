"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { VehicleCard } from "./VehicleCard";
import type { Vehicle } from "@/lib/types";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { specLabel } from "@/lib/i18n";
import { useSearch } from "@/hooks/useSearch";
import { resolveOfficeId } from "@/lib/offices";
import { includedKm, rentalDays } from "@/lib/extras";
import { localizeHref } from "@/lib/localized-paths";
import { VEHICLE_GROUPS } from "@/lib/vehicle-groups";
const FUELS = ["Elektrik", "Dizel", "Benzin", "Hibrit"] as const;
const TRANSMISSIONS = ["Otomatik", "Manuel"] as const;

interface VehicleCatalogProps {
  vehicles: Vehicle[];
  initialGroup?: string;
  groups?: string[];
}

function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function VehicleCatalog({ vehicles, initialGroup }: VehicleCatalogProps) {
  const router = useRouter();
  const { t, locale } = usePrefs();
  const { search } = useSearch();
  const [availability, setAvailability] = useState<Record<string, number> | null>(null);
  const [groups, setGroups] = useState<string[]>(initialGroup ? [initialGroup] : []);
  const [fuels, setFuels] = useState<string[]>([]);
  const [transmissions, setTransmissions] = useState<string[]>([]);

  useEffect(() => {
    if (!search.from || !search.to) {
      setAvailability(null);
      return;
    }
    const query = new URLSearchParams({ from: search.from, to: search.to });
    const office = resolveOfficeId(search.pickup);
    if (office) query.set("pickup", office);
    let cancelled = false;
    fetch(`/api/availability?${query.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("unavailable");
        return (await res.json()) as Record<string, number>;
      })
      .then((data) => {
        if (!cancelled) setAvailability(data);
      })
      .catch(() => {
        if (!cancelled) setAvailability(null);
      });
    return () => {
      cancelled = true;
    };
  }, [search.from, search.to, search.pickup]);

  const days = search.from && search.to ? rentalDays(search.from, search.to) : undefined;

  const filtered = useMemo(() => {
    let list = vehicles;
    if (groups.length) list = list.filter((v) => groups.includes(v.group));
    if (fuels.length) list = list.filter((v) => fuels.includes(v.fuel));
    if (transmissions.length) {
      list = list.filter((v) => transmissions.includes(v.transmission));
    }
    return list;
  }, [vehicles, groups, fuels, transmissions]);

  return (
    <div>
      {days ? (
        <div className="mb-4 rounded-xl border border-brand/20 bg-brand-light px-4 py-3 text-sm font-medium text-brand-dark">
          <p>{t("book.kmNotice", { days, km: includedKm(days).toLocaleString("tr-TR") })}</p>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Elitcar-style sidebar filters — no brand */}
        <aside className="space-y-3">
          <h2 className="text-sm font-semibold text-ink">{t("catalog.sidebar")}</h2>

          <FilterBox title={t("catalog.group")}>
            {VEHICLE_GROUPS.map((g) => (
              <CheckRow
                key={g}
                label={specLabel(locale, g)}
                count={vehicles.filter((vehicle) => vehicle.group === g).length}
                checked={groups.includes(g)}
                onChange={() => setGroups((prev) => toggleValue(prev, g))}
              />
            ))}
          </FilterBox>

          <FilterBox title={t("catalog.fuel")}>
            {FUELS.map((f) => (
              <CheckRow
                key={f}
                label={specLabel(locale, f)}
                checked={fuels.includes(f)}
                onChange={() => setFuels((prev) => toggleValue(prev, f))}
              />
            ))}
          </FilterBox>

          <FilterBox title={t("catalog.gear")}>
            {TRANSMISSIONS.map((tr) => (
              <CheckRow
                key={tr}
                label={specLabel(locale, tr)}
                checked={transmissions.includes(tr)}
                onChange={() => setTransmissions((prev) => toggleValue(prev, tr))}
              />
            ))}
          </FilterBox>
        </aside>

        <div>
          <p className="mb-4 text-sm text-ink-muted">{t("catalog.count", { n: filtered.length })}</p>

          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-surface-border bg-white p-8 text-center text-ink-muted">
              {t("catalog.empty")}
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((v) => (
                <VehicleCard
                  key={v.slug}
                  vehicle={v}
                  days={days}
                  available={availability ? availability[v.slug] : undefined}
                  onSelect={
                    availability && availability[v.slug] === 0
                      ? undefined
                      : (slug) => router.push(localizeHref(`/rezervasyon?vehicle=${slug}`, locale))
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-surface-border bg-white">
      <div className="border-b border-surface-border bg-surface-soft px-3.5 py-2.5 text-sm font-semibold text-ink">
        {title}
      </div>
      <div className="space-y-1 px-3.5 py-2.5">{children}</div>
    </div>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm text-ink hover:bg-surface-soft">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-surface-border text-brand focus:ring-brand"
      />
      <span className="min-w-0 flex-1">{label}</span>
      {count != null ? <span className="text-ink-muted">{count}</span> : null}
    </label>
  );
}
