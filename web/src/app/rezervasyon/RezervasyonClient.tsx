"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatDate, formatTime, useSearch } from "@/hooks/useSearch";
import { useCustomer } from "@/hooks/useCustomer";
import { vehicleImagePath } from "@/lib/data";
import { applyPercent, normalizeCouponCode } from "@/lib/coupon-math";
import { EXTRA_OPTIONS, IST_DROP_FEE, depositForDays, dropFeeFor, extraAmount, includedKm, minibusRentalTooShort, minimumRentalDays, rentalDays, type ExtraId } from "@/lib/extras";
import type { ExtraPriceMap } from "@/lib/extra-prices";
import { parseTryAmount, specLabel } from "@/lib/i18n";
import { formatTryAmount } from "@/lib/format";
import type { Vehicle } from "@/lib/types";
import { SITE } from "@/lib/constants";
import { OFFICES, isBookableOffice, resolveOfficeId } from "@/lib/offices";
import { pickupHourIsPast, type Reservation } from "@/lib/booking";
import { reservationStatusLabel } from "@/lib/reservation-label";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import type { MessageKey } from "@/lib/i18n";

const STEP_TITLE: MessageKey[] = ["book.stepRental", "book.extras", "book.yourInfo", "book.summary"];

function stepClass(step: number, index: number) {
  return step === index ? "" : "max-lg:hidden";
}

const DATE_LOCALE: Record<string, string> = {
  tr: "tr-TR",
  en: "en-US",
  de: "de-DE",
  ru: "ru-RU",
  ar: "ar-SA",
};

function longDate(iso: string, locale: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(DATE_LOCALE[locale] || "tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function RezervasyonClient() {
  const router = useRouter();
  const params = useSearchParams();
  const slug = params.get("vehicle") ?? "";
  const [vehicle, setVehicle] = useState<Vehicle | undefined>();
  const [vehicleReady, setVehicleReady] = useState(false);

  useEffect(() => {
    if (!slug) {
      setVehicle(undefined);
      setVehicleReady(true);
      return;
    }
    let cancelled = false;
    setVehicleReady(false);
    fetch(`/api/vehicles?slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as Vehicle) : null))
      .then((data) => {
        if (!cancelled) setVehicle(data?.slug ? data : undefined);
      })
      .catch(() => {
        if (!cancelled) setVehicle(undefined);
      })
      .finally(() => {
        if (!cancelled) setVehicleReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);
  const { search, update } = useSearch();
  const { user, accessToken } = useCustomer();
  const { t, formatPrice, locale } = usePrefs();
  const money = (amount: number) => formatPrice(formatTryAmount(amount));
  const [done, setDone] = useState<(Reservation & { mailSent?: boolean }) | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [extras, setExtras] = useState<ExtraId[]>([]);
  const [dropFeeOn, setDropFeeOn] = useState(false);
  const [extraPrices, setExtraPrices] = useState<ExtraPriceMap | null>(null);
  const [licenseYears, setLicenseYears] = useState("");
  const [arrivalFlight, setArrivalFlight] = useState("");
  const [returnFlight, setReturnFlight] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [checkingCode, setCheckingCode] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [step, setStep] = useState(0);
  const consentRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/extras", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { prices?: ExtraPriceMap } | null) => {
        if (!cancelled && data?.prices) setExtraPrices(data.prices);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const extraDaily = (id: ExtraId) => {
    const value = extraPrices?.[id];
    return typeof value === "number" ? value : EXTRA_OPTIONS.find((item) => item.id === id)?.dailyTry ?? 0;
  };

  const pickupId = resolveOfficeId(search.pickup);
  const dropId = search.differentDrop ? resolveOfficeId(search.drop) : pickupId;
  const days = rentalDays(search.from, search.to);
  const daily = vehicle ? parseTryAmount(vehicle.price) : 0;
  const deposit = depositForDays(days);
  const istSelected = dropFeeFor(pickupId, dropId) > 0;
  const dropFee = istSelected && dropFeeOn ? IST_DROP_FEE : 0;
  const minDays = minimumRentalDays(pickupId, dropId);
  const minibusShort = Boolean(vehicle && minibusRentalTooShort(vehicle.group, days));
  const tooShort = days < minDays || minibusShort;
  const extrasTotal = extraAmount(extras, days, extraPrices ?? undefined);
  const subtotal = daily * days + extrasTotal;
  const priced = coupon ? applyPercent(subtotal, coupon.percent) : { discount: 0, total: subtotal };
  const total = priced.total + dropFee;
  const km = includedKm(days);

  useEffect(() => {
    setDropFeeOn(istSelected);
  }, [istSelected]);

  function goBack() {
    if (step > 0) {
      setError("");
      setStep((current) => current - 1);
      window.scrollTo({ top: 0 });
      return;
    }
    router.back();
  }

  function goNext() {
    if (step === 0 && (!pickupId || !dropId || !isBookableOffice(pickupId) || !isBookableOffice(dropId))) {
      setError(t("book.needOffice"));
      return;
    }
    if (step === 0 && pickupHourIsPast(new Date(search.from))) {
      setError(t("book.pastPickup"));
      return;
    }
    if (step === 0 && vehicle && minibusRentalTooShort(vehicle.group, days)) {
      setError(t("search.minibusDays"));
      return;
    }
    if (step === 0 && days < minimumRentalDays(pickupId, dropId)) {
      setError(t("search.minDays", { days: minimumRentalDays(pickupId, dropId) }));
      return;
    }
    const form = formRef.current;
    if (form) {
      const visible = [...form.querySelectorAll("input, select, textarea")].filter(
        (el): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement => {
          if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) {
            return false;
          }
          if (el.disabled || (el instanceof HTMLInputElement && el.type === "hidden")) return false;
          let node: HTMLElement | null = el;
          while (node && node !== form) {
            if (getComputedStyle(node).display === "none") return false;
            node = node.parentElement;
          }
          return true;
        },
      );
      const invalid = visible.find((el) => !el.checkValidity());
      if (invalid) {
        invalid.reportValidity();
        return;
      }
    }
    setError("");
    setStep((current) => Math.min(STEP_TITLE.length - 1, current + 1));
    window.scrollTo({ top: 0 });
  }

  function chooseLicenseYears(value: string) {
    setLicenseYears(value);
    setExtras((current) => {
      if (value === "1") return current.includes("young") ? current : [...current, "young"];
      if (licenseYears === "1") return current.filter((item) => item !== "young");
      return current;
    });
  }

  function toggleExtra(id: ExtraId) {
    if (id === "young" && licenseYears === "1") return;
    setExtras((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  async function applyCoupon() {
    const entered = normalizeCouponCode(code);
    if (!entered) {
      setCoupon(null);
      setCouponError("");
      return;
    }
    if (coupon?.code === entered) return;
    setCheckingCode(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: entered }),
      });
      const json = (await res.json()) as { code?: string; percent?: number; error?: string };
      if (!res.ok || !json.code || !json.percent) {
        setCoupon(null);
        setCouponError(json.error || t("book.discountInvalid"));
        return;
      }
      setCoupon({ code: json.code, percent: json.percent });
    } catch {
      setCoupon(null);
      setCouponError(t("book.discountInvalid"));
    } finally {
      setCheckingCode(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!vehicle || saving) return;
    setError("");

    if (!accepted) {
      setError(t("book.kvkkRequired"));
      consentRef.current?.focus();
      consentRef.current?.scrollIntoView({ block: "center" });
      return;
    }

    if (!pickupId || !dropId || !isBookableOffice(pickupId) || !isBookableOffice(dropId)) {
      setError(t("book.needOffice"));
      return;
    }
    if (pickupHourIsPast(new Date(search.from))) {
      setError(t("book.pastPickup"));
      return;
    }
    if (minibusRentalTooShort(vehicle.group, days)) {
      setError(t("search.minibusDays"));
      return;
    }
    if (days < minimumRentalDays(pickupId, dropId)) {
      setError(t("search.minDays", { days: minimumRentalDays(pickupId, dropId) }));
      return;
    }

    const fd = new FormData(e.currentTarget);
    const birth = String(fd.get("birth") || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birth) || new Date(birth).getTime() > Date.now()) {
      setError(t("book.birthInvalid"));
      return;
    }
    if (!["1", "2", "3", "4", "5"].includes(licenseYears)) {
      setError(t("book.licenseYearsRequired"));
      return;
    }

    const token = await accessToken();
    setSaving(true);
    try {
      let couponCode: string | undefined;
      const entered = normalizeCouponCode(code);
      if (entered) {
        const checked = await fetch("/api/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: entered }),
        });
        const couponJson = (await checked.json()) as { code?: string; percent?: number; error?: string };
        if (!checked.ok || !couponJson.code || !couponJson.percent) {
          throw new Error(couponJson.error || t("book.discountInvalid"));
        }
        couponCode = couponJson.code;
        setCoupon({ code: couponJson.code, percent: couponJson.percent });
        setCouponError("");
      }

      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          modelSlug: vehicle.slug,
          pickupCode: pickupId,
          dropoffCode: dropId,
          startAt: search.from,
          endAt: search.to,
          firstName: String(fd.get("firstName") || ""),
          lastName: String(fd.get("lastName") || ""),
          email: String(fd.get("email") || ""),
          phone: String(fd.get("phone") || ""),
          birthDate: birth,
          licenseYears,
          arrivalFlight,
          returnFlight,
          customerNote,
          extraCodes: extras,
          includeDropFee: istSelected && dropFeeOn,
          couponCode,
          locale,
        }),
      });
      const json = (await res.json()) as Reservation & { error?: string; mailSent?: boolean };
      if (!res.ok) throw new Error(json.error || t("book.notFound"));
      setDone(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("book.notFound"));
    } finally {
      setSaving(false);
    }
  }

  if (!vehicleReady) {
    return (
      <div className="container-page py-14 text-center">
        <p className="text-sm text-ink-muted">Yükleniyor…</p>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="container-page py-14 text-center">
        <h1 className="section-title">{t("book.title")}</h1>
        <p className="mt-4 text-ink-muted">{t("book.pickFirst")}</p>
        <Link href="/arac-modelleri" className="btn-primary mt-6">
          {t("book.pickCar")}
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="container-page max-w-lg py-14 text-center">
        <div className="card p-8">
          <h1 className="font-display text-2xl font-bold">{t("book.success")}</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink">
            {t("book.whatsappNote", { phone: SITE.whatsappDisplay })}
          </p>
          <a
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t("book.whatsappText", { pnr: done.pnr }))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1ebe5d]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="currentColor">
              <path d="M17.47 14.38c-.28-.14-1.64-.81-1.9-.9-.25-.1-.44-.14-.62.14-.19.28-.71.9-.87 1.08-.16.19-.32.21-.6.07-.28-.14-1.18-.43-2.25-1.39-.83-.74-1.39-1.65-1.55-1.93-.16-.28-.02-.43.12-.57.13-.13.28-.32.42-.48.14-.16.19-.28.28-.46.1-.19.05-.35-.02-.49-.07-.14-.62-1.5-.85-2.05-.22-.53-.45-.46-.62-.47h-.53c-.19 0-.49.07-.74.35-.25.28-.97.95-.97 2.31s1 2.68 1.13 2.87c.14.19 1.96 2.99 4.75 4.19.66.29 1.18.46 1.58.58.67.21 1.27.18 1.75.11.53-.08 1.64-.67 1.87-1.32.23-.65.23-1.2.16-1.32-.07-.11-.25-.18-.53-.32ZM12.04 21.2h-.01a9.17 9.17 0 0 1-4.67-1.28l-.33-.2-3.47.91.93-3.38-.22-.35a9.16 9.16 0 0 1-1.4-4.88 9.2 9.2 0 0 1 9.18-9.2c2.45 0 4.76.96 6.49 2.7a9.13 9.13 0 0 1 2.69 6.5 9.2 9.2 0 0 1-9.19 9.18Zm7.9-16.99A10.76 10.76 0 0 0 12.04 1C6.03 1 1.14 5.89 1.14 11.9c0 1.91.5 3.78 1.45 5.43L1 23l5.82-1.53a10.82 10.82 0 0 0 5.21 1.33h.01c6.01 0 10.9-4.89 10.9-10.9 0-2.91-1.13-5.65-3.19-7.7Z" />
            </svg>
            {t("book.whatsappBtn")}
          </a>
          <p className="mt-5 font-display text-3xl font-bold text-brand">{done.pnr}</p>
          <p className="mt-3 text-sm text-ink-muted">
            {done.vehicleName}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {formatDate(done.startAt, locale)} — {formatDate(done.endAt, locale)}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {done.pickup}
            {done.dropoff && done.dropoff !== done.pickup ? ` → ${done.dropoff}` : ""}
          </p>
          {done.notes ? <p className="mt-3 text-sm text-ink">{done.notes}</p> : null}
          <p className="mt-4 font-display text-xl font-bold text-ink">
            {t("book.total")}: {money(Number(done.totalPrice || 0))}
          </p>
          <p className="mt-2 text-sm font-medium text-ink">{reservationStatusLabel(done.status, t)}</p>
          <p className="mt-4 text-sm text-ink-muted">{t("book.payLater")}</p>
          <p className="mt-2 text-sm text-ink">{done.mailSent ? t("book.mailSent") : t("book.mailMissed")}</p>
          <div className="mt-6 flex flex-col gap-3">
            <Link href={`/rezervasyon-sorgulama?pnr=${encodeURIComponent(done.pnr)}`} className="btn-outline w-full">
              {t("nav.lookup")}
            </Link>
            <Link href="/" className="btn-primary w-full">
              {t("book.home")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [first, ...rest] = (user?.name || "").split(" ");
  const modelName = vehicle.name.replace(/ Araç Kiralama$/i, "");
  const modelOnly = modelName.toLowerCase().startsWith(vehicle.brand.toLowerCase())
    ? modelName.slice(vehicle.brand.length).trim()
    : modelName;
  const pickupLabel = pickupId ? t(officeKey(pickupId)) : t("book.needOffice");
  const dropLabel = dropId ? t(officeKey(dropId)) : pickupLabel;

  return (
    <div className="bg-surface-soft">
      <form
        ref={formRef}
        key={user?.id || "guest"}
        onSubmit={(event) => {
          if (window.matchMedia("(max-width: 1023px)").matches && step < STEP_TITLE.length - 1) {
            event.preventDefault();
            goNext();
            return;
          }
          void handleSubmit(event);
        }}
        className="container-page py-4 pb-28 lg:py-10 lg:pb-10"
      >
        <div className="sticky top-[4.25rem] z-40 -mx-4 mb-4 flex items-center border-b border-surface-border bg-white px-2 py-2 lg:hidden">
          <button
            type="button"
            onClick={goBack}
            aria-label={t("book.back")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <h1 className="flex-1 text-center font-display text-lg font-bold text-ink">{t(STEP_TITLE[step])}</h1>
          <span className="w-10" />
        </div>

        <div className="hidden rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 lg:block">
          {t("book.kmNotice", { days, km: km.toLocaleString("tr-TR") })}
        </div>
        {tooShort ? (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700" role="alert">
            {minibusShort ? t("search.minibusDays") : t("search.minDays", { days: minDays })}
          </p>
        ) : null}

        <div className="grid items-start gap-5 lg:mt-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-5">
            <section className={`lg:rounded-2xl lg:border lg:border-surface-border lg:bg-white lg:p-5 lg:shadow-card ${stepClass(step, 0)}`}>
              <div className="lg:hidden">
                <div className="rounded-2xl border border-surface-border bg-white p-4 shadow-card">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex flex-col gap-1">
                    <span className="rounded-full border border-surface-border px-3 py-1 text-xs font-medium text-ink">
                      {t("card.deposit")}: {money(deposit)}
                    </span>
                    {dropFee > 0 ? (
                      <span className="rounded-full border border-surface-border px-3 py-1 text-xs font-medium text-ink">
                        {t("book.dropFee")}: {money(dropFee)}
                      </span>
                    ) : null}
                  </span>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                    {specLabel(locale, vehicle.group)}
                  </span>
                </div>
                <div className="relative mx-auto mt-3 aspect-[16/7] w-full max-w-[16rem]">
                  <Image src={vehicleImagePath(vehicle.image)} alt={modelName} fill className="object-contain" />
                </div>
                <p className="text-center text-xs font-semibold uppercase tracking-wide text-ink-muted">{vehicle.brand}</p>
                <p className="text-center font-display text-xl font-bold text-ink">{modelOnly || modelName}</p>
                <div className="mt-3 flex items-center justify-center gap-4 text-xs text-ink-muted">
                  <span>{specLabel(locale, vehicle.fuel)}</span>
                  <span>{specLabel(locale, vehicle.transmission)}</span>
                  <span>
                    {vehicle.capacity} {t("card.person")}
                  </span>
                </div>
                <div className="mt-4 flex items-baseline justify-center gap-3">
                  <p className="text-sm text-ink-muted">
                    {money(daily)} {t("book.daily")}
                  </p>
                  <p className="font-display text-2xl font-bold text-ink">
                    {money(daily * days)} <span className="text-base font-semibold">{t("book.total")}</span>
                  </p>
                </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-surface-border pt-4">
                  <div className="min-w-0">
                    <p className="text-[11px] leading-snug text-ink-muted">{t("book.pickupWhen")}</p>
                    <p className="mt-1 text-sm font-semibold leading-tight text-ink">{longDate(search.from, locale)}</p>
                    <p className="text-sm font-semibold text-ink">{formatTime(search.from, locale)}</p>
                    <OfficeSelect
                      value={pickupId || ""}
                      placeholder={t("search.placeholder")}
                      onChange={(id) => update(search.differentDrop ? { pickup: id } : { pickup: id, drop: id })}
                      labelFor={t}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] leading-snug text-ink-muted">{t("book.dropWhen")}</p>
                    <p className="mt-1 text-sm font-semibold leading-tight text-ink">{longDate(search.to, locale)}</p>
                    <p className="text-sm font-semibold text-ink">{formatTime(search.to, locale)}</p>
                    <OfficeSelect
                      value={dropId || ""}
                      placeholder={t("search.placeholder")}
                      onChange={(id) =>
                        update(
                          id === pickupId
                            ? { differentDrop: false, drop: id }
                            : { differentDrop: true, drop: id },
                        )
                      }
                      labelFor={t}
                    />
                  </div>
                </div>
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">
                  {t("book.kmNotice", { days, km: km.toLocaleString("tr-TR") })}
                </div>
              </div>
              <div className="hidden gap-4 lg:grid lg:grid-cols-[9rem_minmax(0,1fr)_auto] lg:items-center">
                <div className="relative mx-auto aspect-[16/10] w-full max-w-[9rem]">
                  <Image src={vehicleImagePath(vehicle.image)} alt={modelName} fill className="object-contain" />
                </div>
                <div>
                  <span className="inline-flex rounded-full bg-surface-soft px-2.5 py-1 text-xs font-semibold text-ink">
                    {vehicle.group}
                  </span>
                  <p className="mt-2 font-display text-lg font-bold text-ink">
                    {vehicle.brand} <span className="font-medium text-ink-muted">+ {modelOnly || modelName}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-ink-muted">
                    <span className="rounded-full border border-surface-border px-2 py-1">{vehicle.fuel}</span>
                    <span className="rounded-full border border-surface-border px-2 py-1">{vehicle.transmission}</span>
                    <span className="rounded-full border border-surface-border px-2 py-1">
                      {vehicle.capacity} {t("card.person")}
                    </span>
                  </div>
                </div>
                <div className="text-end">
                  <p className="text-sm text-ink-muted">
                    {money(daily)} {t("book.daily")}
                  </p>
                  <p className="font-display text-2xl font-bold text-ink">{money(daily * days)}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {t("card.deposit")}: {money(deposit)}
                  </p>
                  {dropFee > 0 ? (
                    <p className="mt-1 text-xs text-ink-muted">
                      {t("book.dropFee")}: {money(dropFee)}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5 hidden gap-4 border-t border-surface-border pt-4 lg:grid lg:grid-cols-[1fr_1fr_auto] lg:items-end">
                <div>
                  <p className="text-xs text-ink-muted">{t("search.from")}</p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {formatDate(search.from, locale)} {formatTime(search.from, locale)}
                  </p>
                  <OfficeSelect
                    value={pickupId || ""}
                    placeholder={t("search.placeholder")}
                    onChange={(id) => update(search.differentDrop ? { pickup: id } : { pickup: id, drop: id })}
                    labelFor={t}
                  />
                </div>
                <div>
                  <p className="text-xs text-ink-muted">{t("search.to")}</p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {formatDate(search.to, locale)} {formatTime(search.to, locale)}
                  </p>
                  <OfficeSelect
                    value={dropId || ""}
                    placeholder={t("search.placeholder")}
                    onChange={(id) =>
                      update(
                        id === pickupId
                          ? { differentDrop: false, drop: id }
                          : { differentDrop: true, drop: id },
                      )
                    }
                    labelFor={t}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowCode((open) => !open)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-surface-border px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand"
                >
                  {t("book.discount")}
                </button>
              </div>
              {showCode && (
                <div className="mt-3 hidden lg:block">
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={code}
                      onChange={(event) => {
                        const next = event.target.value;
                        setCode(next);
                        setCouponError("");
                        setCoupon((current) =>
                          current && normalizeCouponCode(next) === current.code ? current : null,
                        );
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          void applyCoupon();
                        }
                      }}
                      placeholder={t("book.discount")}
                      autoComplete="off"
                      className="w-full rounded-xl border border-surface-border px-4 py-2.5 text-sm uppercase sm:max-w-xs"
                    />
                    <button
                      type="button"
                      onClick={() => void applyCoupon()}
                      disabled={checkingCode}
                      className="inline-flex h-11 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      {checkingCode ? "..." : t("book.discountApply")}
                    </button>
                  </div>
                  {coupon ? (
                    <p className="mt-2 text-xs font-semibold text-ink">
                      %{coupon.percent} {t("book.discountApplied")}
                    </p>
                  ) : couponError ? (
                    <p className="mt-2 text-xs text-brand">{couponError}</p>
                  ) : (
                    <p className="mt-2 text-xs text-ink-muted">{t("book.discountHint")}</p>
                  )}
                </div>
              )}
            </section>

            <section className={stepClass(step, 1)}>
              <h2 className="hidden font-display text-xl font-bold text-ink lg:block">{t("book.extras")}</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {EXTRA_OPTIONS.map((item) => {
                  const checked = extras.includes(item.id);
                  const amount = extraDaily(item.id) * days;
                  return (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer gap-3 rounded-2xl border bg-white p-4 shadow-card ${
                        checked ? "border-brand" : "border-surface-border"
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink">{t(item.title)}</span>
                        <span className="mt-1 block font-display text-lg font-bold text-brand">
                          + {money(amount)}
                        </span>
                        <span className="mt-2 block text-xs leading-relaxed text-ink-muted">{t(item.desc)}</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={item.id === "young" && licenseYears === "1"}
                        onChange={() => toggleExtra(item.id)}
                        className="mt-1 h-5 w-5 shrink-0 accent-brand disabled:opacity-60"
                      />
                    </label>
                  );
                })}
                {istSelected ? (
                  <label
                    className={`flex cursor-pointer gap-3 rounded-2xl border bg-white p-4 shadow-card ${
                      dropFeeOn ? "border-brand" : "border-surface-border"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">{t("book.dropFee")}</span>
                      <span className="mt-1 block font-display text-lg font-bold text-brand">+ {money(IST_DROP_FEE)}</span>
                      <span className="mt-2 block text-xs leading-relaxed text-ink-muted">{t("book.dropFeeDesc")}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={dropFeeOn}
                      onChange={() => setDropFeeOn((value) => !value)}
                      className="mt-1 h-5 w-5 shrink-0 accent-brand"
                    />
                  </label>
                ) : null}
              </div>
            </section>

            <section className={`rounded-2xl border border-surface-border bg-white p-5 shadow-card ${stepClass(step, 2)}`}>
              <h2 className="hidden font-display text-xl font-bold text-ink lg:block">{t("book.yourInfo")}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field name="firstName" label={t("book.firstName")} required defaultValue={first || ""} placeholder="Örn: Ahmet" />
                <Field name="lastName" label={t("book.lastName")} required defaultValue={rest.join(" ")} placeholder="Örn: Yılmaz" />
                <Field name="email" label={t("book.email")} type="email" required defaultValue={user?.email || ""} />
                <Field name="birth" label={t("book.birth")} type="date" required />
                <fieldset className="sm:col-span-2">
                  <legend className="mb-1.5 text-sm font-medium text-ink">{t("book.licenseYears")}</legend>
                  <p className="mb-2 text-xs text-ink-muted">{t("book.licenseYearsHint")}</p>
                  <div className="flex flex-wrap gap-2">
                    {(["1", "2", "3", "4", "5"] as const).map((value) => {
                      const selected = licenseYears === value;
                      return (
                        <label
                          key={value}
                          className={`inline-flex h-11 min-w-14 cursor-pointer items-center justify-center rounded-xl border px-4 text-sm font-semibold ${
                            selected ? "border-brand bg-brand text-white" : "border-surface-border bg-white text-ink"
                          }`}
                        >
                          <input
                            type="radio"
                            name="licenseYears"
                            value={value}
                            required
                            checked={selected}
                            onChange={() => chooseLicenseYears(value)}
                            className="sr-only"
                          />
                          {value === "5" ? "5+" : value}
                        </label>
                      );
                    })}
                  </div>
                  {licenseYears === "1" ? <p className="mt-2 text-xs text-ink">{t("book.licenseYoung")}</p> : null}
                </fieldset>
                <Field name="phone" label={t("book.phone")} required autoComplete="tel" className="sm:col-span-2" />
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Field
                    label={t("book.flightArrival")}
                    value={arrivalFlight}
                    onChange={(event) => setArrivalFlight(event.target.value)}
                    autoComplete="off"
                    placeholder="Örn: TK1234"
                    required={false}
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">{t("book.flightMissing")}</p>
                </div>
                <div>
                  <Field
                    label={t("book.flightReturn")}
                    value={returnFlight}
                    onChange={(event) => setReturnFlight(event.target.value)}
                    autoComplete="off"
                    placeholder="Örn: TK5678"
                    required={false}
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">{t("book.flightMissing")}</p>
                </div>
              </div>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-sm font-medium text-ink">{t("book.note")}</span>
                <textarea
                  value={customerNote}
                  onChange={(event) => setCustomerNote(event.target.value)}
                  maxLength={400}
                  rows={3}
                  className="w-full resize-y rounded-xl border border-surface-border px-4 py-3 text-sm"
                />
              </label>
            </section>
          </div>

          <aside className={`rounded-2xl border border-surface-border bg-white p-5 shadow-card lg:sticky lg:top-24 ${stepClass(step, 3)}`}>
            <h2 className="hidden font-display text-xl font-bold text-ink lg:block">{t("book.summary")}</h2>
            <SummaryBlock title={t("book.pickupInfo")}>
              <p>{pickupLabel}</p>
              <p>
                {formatDate(search.from, locale)} {formatTime(search.from, locale)}
              </p>
            </SummaryBlock>
            <SummaryBlock title={t("book.dropInfo")}>
              <p>{dropLabel}</p>
              <p>
                {formatDate(search.to, locale)} {formatTime(search.to, locale)}
              </p>
            </SummaryBlock>
            <SummaryBlock title={t("book.licenseYears")}>
              <p className="font-semibold text-ink">{licenseYears === "5" ? "5+" : licenseYears || t("book.notSet")}</p>
            </SummaryBlock>
            <SummaryBlock title={t("book.vehicleInfo")}>
              <div className="flex items-start justify-between gap-3">
                <p>
                  {modelName}
                  <span className="mt-0.5 block text-ink-muted">
                    {vehicle.group} · {vehicle.fuel} · {vehicle.transmission}
                  </span>
                </p>
                <p className="shrink-0 font-semibold">{money(daily * days)}</p>
              </div>
              {extras.map((id) => {
                const item = EXTRA_OPTIONS.find((option) => option.id === id);
                if (!item) return null;
                return (
                  <div key={id} className="mt-2 flex items-start justify-between gap-3">
                    <p>{t(item.title)}</p>
                    <p className="shrink-0 font-semibold">{money(extraDaily(id) * days)}</p>
                  </div>
                );
              })}
              <div className="mt-2 flex items-start justify-between gap-3">
                <p>{t("card.deposit")}</p>
                <p className="shrink-0 font-semibold">{money(deposit)}</p>
              </div>
              {dropFee > 0 ? (
                <div className="mt-2 flex items-start justify-between gap-3">
                  <p>{t("book.dropFee")}</p>
                  <p className="shrink-0 font-semibold">{money(dropFee)}</p>
                </div>
              ) : null}
            </SummaryBlock>
            <SummaryBlock title={t("book.payType")}>
              <p className="font-semibold text-ink">{t("book.payAtPickup")}</p>
            </SummaryBlock>
            <SummaryBlock title={t("book.cover")}>
              <p className="font-semibold text-ink">{t("book.standardCover")}</p>
              <p>{t("book.standardCoverDesc")}</p>
            </SummaryBlock>
            <SummaryBlock title={t("book.included")}>
              <p className="font-semibold text-ink">{t("book.standardCover")}</p>
              <p>{t("book.includedCover")}</p>
              <p className="mt-2 font-semibold text-ink">{t("feat.support.title")}</p>
              <p>{t("book.includedAssist")}</p>
              <p className="mt-2 font-semibold text-ink">{t("book.includedAirport")}</p>
            </SummaryBlock>

            {coupon ? (
              <div className="mt-4 flex items-end justify-between text-sm text-brand">
                <p className="font-semibold">
                  {t("book.discountOff")} (%{coupon.percent})
                </p>
                <p className="font-semibold">− {money(priced.discount)}</p>
              </div>
            ) : null}
            <div className="mt-4 flex items-end justify-between border-t border-dashed border-surface-border pt-4">
              <p className="text-sm font-semibold text-ink">{t("book.totalPrice")}</p>
              <p className="font-display text-2xl font-bold text-ink">{money(total)}</p>
            </div>
          </aside>
        </div>

        <section className={`mt-5 rounded-2xl border border-surface-border bg-white p-4 shadow-card sm:p-5 ${stepClass(step, 3)}`}>
          <label className="flex items-start gap-3 text-sm leading-relaxed text-ink">
            <input
              ref={consentRef}
              type="checkbox"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-brand"
            />
            <span>
              {t("book.kvkkLead") ? <>{t("book.kvkkLead")} </> : null}
              <Link href="/kiralama-kosullari" target="_blank" className="font-semibold text-brand hover:underline">
                {t("book.kvkkTerms")}
              </Link>
              {", "}
              <Link href="/kiralama-sozlesmesi" target="_blank" className="font-semibold text-brand hover:underline">
                {t("book.kvkkContract")}
              </Link>{" "}
              {t("book.kvkkAnd")}{" "}
              <Link
                href="/kisisel-verilerin-korunmasi"
                target="_blank"
                className="font-semibold text-brand hover:underline"
              >
                {t("book.kvkkNotice")}
              </Link>
              {t("book.kvkkTail")}
            </span>
          </label>
          {error && <p className="mt-3 text-sm text-brand">{error}</p>}
          <button type="submit" className="btn-primary mt-4 hidden w-full lg:inline-flex lg:w-auto" disabled={saving}>
            {saving ? t("book.saving") : t("book.submit")}
          </button>
          <p className="mt-3 text-xs text-ink-muted">{t("book.payLater")}</p>
        </section>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-surface-border bg-white px-4 py-3 lg:hidden">
          {error && step < STEP_TITLE.length - 1 ? <p className="mb-2 text-sm text-brand">{error}</p> : null}
          {step === 0 && showCode ? (
            <div className="mb-3">
              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(event) => {
                    const next = event.target.value;
                    setCode(next);
                    setCouponError("");
                    setCoupon((current) =>
                      current && normalizeCouponCode(next) === current.code ? current : null,
                    );
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void applyCoupon();
                    }
                  }}
                  placeholder={t("book.discount")}
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-xl border border-surface-border px-4 py-2.5 text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={() => void applyCoupon()}
                  disabled={checkingCode}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {checkingCode ? "..." : t("book.discountApply")}
                </button>
              </div>
              {coupon ? (
                <p className="mt-2 text-xs font-semibold text-ink">
                  %{coupon.percent} {t("book.discountApplied")}
                </p>
              ) : couponError ? (
                <p className="mt-2 text-xs text-brand">{couponError}</p>
              ) : (
                <p className="mt-2 text-xs text-ink-muted">{t("book.discountHint")}</p>
              )}
            </div>
          ) : null}
          <div className="flex gap-3">
            {step === 0 ? (
              <button
                type="button"
                onClick={() => setShowCode((open) => !open)}
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M7 7h.01M4 12l8-8h7v7l-8 8-7-7z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t("book.discount")}
              </button>
            ) : null}
            {step < STEP_TITLE.length - 1 ? (
              <button type="button" onClick={goNext} className="btn-primary min-h-12 flex-1">
                {t("book.continue")}
                <span aria-hidden> ›</span>
              </button>
            ) : (
              <button type="submit" className="btn-primary min-h-12 flex-1" disabled={saving}>
                {saving ? t("book.saving") : t("book.submit")}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

function OfficeSelect({
  value,
  placeholder,
  onChange,
  labelFor,
}: {
  value: string;
  placeholder: string;
  onChange: (id: string) => void;
  labelFor: (key: MessageKey) => string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      required
      className="mt-2 w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm text-ink"
    >
      <option value="">{placeholder}</option>
      {OFFICES.filter((office) => office.bookable).map((office) => (
        <option key={office.id} value={office.id}>
          {labelFor(office.nameKey)}
        </option>
      ))}
    </select>
  );
}

function officeKey(id: string): MessageKey {
  if (id === "iga") return "loc.iga.full";
  if (id === "merkez") return "loc.merkez.full";
  return "loc.saw.full";
}

function Field(
  props: React.InputHTMLAttributes<HTMLInputElement> & { label: string },
) {
  const { label, className, ...rest } = props;
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      <input {...rest} className="w-full rounded-xl border border-surface-border px-4 py-3 text-sm" />
    </label>
  );
}

function SummaryBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4 border-t border-dashed border-surface-border pt-4 text-sm text-ink-muted">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink">{title}</p>
      {children}
    </div>
  );
}
