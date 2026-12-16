"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Vehicle } from "@/lib/types";
import { vehicleImagePath } from "@/lib/data";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { formatMoney, parseTryAmount, specLabel } from "@/lib/i18n";
import { depositForDays, dropFeeFor, minibusRentalTooShort, rentalDays } from "@/lib/extras";
import { useSearch } from "@/hooks/useSearch";
import { formatTryAmount } from "@/lib/format";
import { localizeHref } from "@/lib/localized-paths";

interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect?: (slug: string) => void;
  available?: number | null;
  days?: number;
  priceOnly?: boolean;
}

export function VehicleCard({ vehicle, onSelect, available, days, priceOnly }: VehicleCardProps) {
  const { t, formatPrice, locale, currency } = usePrefs();
  const { search } = useSearch();
  const router = useRouter();
  const [minibusNotice, setMinibusNotice] = useState(false);
  const dropFee = dropFeeFor(search.pickup, search.differentDrop ? search.drop : search.pickup);
  const selectedDays = typeof days === "number" ? days : search.from && search.to ? rentalDays(search.from, search.to) : undefined;
  const minibusShort = minibusRentalTooShort(vehicle.group, selectedDays);

  function chooseVehicle() {
    if (minibusShort) {
      setMinibusNotice(true);
      return;
    }
    if (onSelect) {
      onSelect(vehicle.slug);
      return;
    }
    router.push(localizeHref(`/rezervasyon?vehicle=${vehicle.slug}`, locale));
  }

  const shortName = vehicle.name
    .replace(" Araç Kiralama", "")
    .replace(new RegExp(`^${vehicle.brand}\\s*`, "i"), "")
    .trim();

  const soldOut = available === 0;
  const selectBtn = soldOut ? (
    <span className="inline-flex min-w-0 max-w-full items-center justify-center rounded-lg bg-surface-soft px-5 py-2.5 text-center text-sm font-semibold leading-snug text-ink-muted">
      {t("catalog.soldOut")}
    </span>
  ) : (
    <button type="button" className="btn-primary whitespace-nowrap !rounded-lg !px-5 !py-2.5" onClick={chooseVehicle}>
      {t("card.select")}
    </button>
  );

  return (
    <article className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-surface-border bg-white shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2 bg-brand-light px-4 py-3">
        <p className="min-h-[2.75rem] min-w-0 text-sm font-semibold leading-snug text-ink">
          <span>{specLabel(locale, vehicle.group)}</span>{" "}
          <span className="text-brand">{vehicle.brand}</span>
          {shortName ? ` ${shortName}` : ""}{" "}
          <span className="font-medium text-ink-muted">{t("card.orSimilar")}</span>
        </p>
        <Link
          href={`/arac/${vehicle.slug}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-brand px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          <span aria-hidden>+</span> {t("card.detail")}
        </Link>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-surface-border px-4 py-2.5 text-xs text-ink-muted">
        <span>{specLabel(locale, vehicle.fuel)}</span>
        <span>{specLabel(locale, vehicle.transmission)}</span>
        <span>
          {vehicle.capacity} {t("card.person")}
        </span>
      </div>

      <div className="relative px-4 pb-2 pt-3">
        <div className="mb-2 flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-ink-muted">
              {t("card.deposit")}:{" "}
              <span className="font-medium text-ink">{formatPrice(formatTryAmount(depositForDays(days ?? 1)))}</span>
            </p>
            {dropFee > 0 ? (
              <p className="mt-1 text-xs text-ink-muted">
                {t("book.dropFee")}:{" "}
                <span className="font-medium text-ink">{formatPrice(formatTryAmount(dropFee))}</span>
              </p>
            ) : null}
          </div>
          <span className="rounded bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand-dark">
            {specLabel(locale, vehicle.group)}
          </span>
        </div>
        <div className="relative mx-auto aspect-[16/9] w-full">
          <Image
            src={vehicleImagePath(vehicle.image)}
            alt={vehicle.name}
            fill
            className="object-contain object-center"
            sizes="(max-width: 768px) 100vw, 360px"
          />
        </div>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-surface-border px-4 py-3.5">
        <div className="shrink-0 whitespace-nowrap">
          <p className="font-display text-lg font-bold leading-tight text-ink">
            {formatPrice(vehicle.price)}{" "}
            <span className="text-sm font-medium text-ink-muted">{t("card.daily")}</span>
          </p>
          {priceOnly ? null : days && days > 0 ? (
            <>
              <p className="mt-1 text-sm font-semibold leading-tight text-ink">
                {t("card.total")} {formatMoney(parseTryAmount(vehicle.price) * days, currency, locale)}
              </p>
              <p className="text-xs font-medium text-ink-muted">{t("card.days", { n: days })}</p>
            </>
          ) : (
            <p className="text-xs text-ink-muted">
              {available != null && available > 0 ? t("catalog.available", { n: available }) : t("card.fromPrices")}
            </p>
          )}
        </div>
        <div className="flex min-w-0 justify-end">{selectBtn}</div>
      </div>
      {minibusNotice ? (
        <p className="border-t border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium leading-snug text-rose-700" role="alert">
          {t("search.minibusDays")}
        </p>
      ) : null}
    </article>
  );
}
