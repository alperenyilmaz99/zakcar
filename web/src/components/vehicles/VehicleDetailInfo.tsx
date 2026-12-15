"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Vehicle } from "@/lib/types";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { specLabel } from "@/lib/i18n";
import { depositForDays, dropFeeFor, minibusRentalTooShort, rentalDays } from "@/lib/extras";
import { formatTryAmount } from "@/lib/format";
import { useSearch } from "@/hooks/useSearch";
import { localizeHref } from "@/lib/localized-paths";

export function VehicleDetailInfo({ vehicle }: { vehicle: Vehicle }) {
  const { t, formatPrice, locale } = usePrefs();
  const { search } = useSearch();
  const router = useRouter();
  const [minibusNotice, setMinibusNotice] = useState(false);
  const days = search.from && search.to ? rentalDays(search.from, search.to) : 1;
  const dropFee = dropFeeFor(search.pickup, search.differentDrop ? search.drop : search.pickup);
  const datedDays = search.from && search.to ? days : undefined;

  const model = vehicle.name.replace(" Araç Kiralama", "");

  const rows = [
    [t("vehicle.group"), specLabel(locale, vehicle.group)],
    [t("vehicle.fuel"), specLabel(locale, vehicle.fuel)],
    [t("vehicle.gear"), specLabel(locale, vehicle.transmission)],
    [t("vehicle.capacity"), `${vehicle.capacity} ${t("card.person")}`],
    [t("vehicle.price"), `${formatPrice(vehicle.price)} ${t("vehicle.perDay")}`],
    [t("card.deposit"), formatPrice(formatTryAmount(depositForDays(days)))],
    ...(dropFee > 0 ? [[t("book.dropFee"), formatPrice(formatTryAmount(dropFee))]] : []),
  ];

  return (
    <>
      <h1 className="font-display text-3xl font-bold leading-tight text-ink">
        {specLabel(locale, vehicle.group)} {model}{" "}
        <span className="font-medium text-ink-muted">{t("card.orSimilar")}</span>
      </h1>
      {vehicle.summary ? <p className="mt-4 text-ink-muted">{vehicle.summary}</p> : null}
      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="rounded-xl bg-surface-soft px-4 py-3">
            <dt className="text-xs text-ink-muted">{k}</dt>
            <dd className="font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        className="btn-primary mt-8 w-full sm:w-auto"
        onClick={() => {
          if (minibusRentalTooShort(vehicle.group, datedDays)) {
            setMinibusNotice(true);
            return;
          }
          router.push(localizeHref(`/rezervasyon?vehicle=${vehicle.slug}`, locale));
        }}
      >
        {t("vehicle.rent")}
      </button>
      {minibusNotice ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700" role="alert">
          {t("search.minibusDays")}
        </p>
      ) : null}
    </>
  );
}
