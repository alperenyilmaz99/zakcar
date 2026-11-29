import { applyPercent } from "@/lib/coupon-math";
import { EXTRA_OPTIONS, extraAmount, type ExtraId } from "@/lib/extras";

export const EXTRA_PRICE_LABELS: Record<ExtraId, string> = {
  driver: "Ek sürücü",
  young: "Genç sürücü paketi",
  hgs: "HGS",
  child: "Çocuk koltuğu",
  winter: "Kış lastiği",
};

export type ExtraPriceMap = Record<ExtraId, number>;

export function defaultExtraPrices(): ExtraPriceMap {
  return Object.fromEntries(EXTRA_OPTIONS.map((item) => [item.id, item.dailyTry])) as ExtraPriceMap;
}

export function normalizeExtraPrices(input: Partial<Record<string, unknown>> | null | undefined): ExtraPriceMap {
  const prices = defaultExtraPrices();
  if (!input) return prices;
  for (const item of EXTRA_OPTIONS) {
    const amount = Number(input[item.id]);
    if (!Number.isFinite(amount) || amount < 0 || amount > 100_000) continue;
    prices[item.id] = Math.round(amount * 100) / 100;
  }
  return prices;
}

export function parseExtraPriceInput(input: Record<string, unknown>): { prices: ExtraPriceMap } | { error: string } {
  const prices = defaultExtraPrices();
  for (const item of EXTRA_OPTIONS) {
    const label = EXTRA_PRICE_LABELS[item.id];
    const raw = input[item.id];
    if (raw === undefined || raw === null || String(raw).trim() === "") {
      return { error: `${label} tutarı gerekli.` };
    }
    const amount = Number(String(raw).trim().replace(",", "."));
    if (!Number.isFinite(amount) || amount < 0 || amount > 100_000) {
      return { error: `${label} tutarı 0 ile 100.000 TL arasında olmalı.` };
    }
    prices[item.id] = Math.round(amount * 100) / 100;
  }
  return { prices };
}

/** Veritabanı hâlâ hazır tutarlarla hesapladıysa panel fiyatına çeker. Panel fiyatı zaten yazıldıysa tutarı olduğu gibi bırakır. */
export function reservationTotalWithExtras(input: {
  storedTotal: number;
  daily: number;
  days: number;
  extras: readonly string[];
  dropFee: number;
  couponPercent: number;
  prices: ExtraPriceMap;
}): number {
  const builtin = defaultExtraPrices();
  const panelGross = input.daily * input.days + extraAmount(input.extras, input.days, input.prices);
  const builtinGross = input.daily * input.days + extraAmount(input.extras, input.days, builtin);
  const panelNet = input.couponPercent > 0 ? applyPercent(panelGross, input.couponPercent).total : panelGross;
  const builtinNet = input.couponPercent > 0 ? applyPercent(builtinGross, input.couponPercent).total : builtinGross;
  let stored = input.storedTotal;
  if (Math.abs(stored - builtinNet) < 1) stored = panelNet;
  else if (input.dropFee > 0 && Math.abs(stored - (builtinNet + input.dropFee)) < 1) stored = panelNet + input.dropFee;
  if (input.dropFee > 0 && Math.abs(stored - panelNet) < 1) stored += input.dropFee;
  return Math.round(stored * 100) / 100;
}

export function extraPricesForDocument(
  payable: number,
  rentalTotal: number,
  days: number,
  ids: readonly string[],
  drop: number,
  current: ExtraPriceMap,
): ExtraPriceMap {
  const builtin = defaultExtraPrices();
  const distance = (prices: ExtraPriceMap) => {
    const gross = rentalTotal + extraAmount(ids, days, prices);
    return Math.min(Math.abs(payable - gross), Math.abs(payable - (gross + drop)));
  };
  return distance(current) <= distance(builtin) ? current : builtin;
}
