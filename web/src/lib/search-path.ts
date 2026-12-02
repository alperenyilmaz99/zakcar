import type { OfficeId } from "@/lib/offices";

export const OFFICE_SEARCH_PATH: Record<OfficeId, string> = {
  saw: "/sabiha-gokcen-havalimani-arac-kiralama",
  iga: "/istanbul-havalimani-arac-kiralama",
  merkez: "/zakcar-merkez-ofis-arac-kiralama",
};

const EXTRA_SEARCH_SLUGS: Record<string, OfficeId> = {
  "istanbul-3-havalimani-arac-kiralama": "iga",
};

export function isSearchLanding(slug: string): boolean {
  return Object.values(OFFICE_SEARCH_PATH).some((path) => path === `/${slug}`);
}

export function officeFromSearchPath(slug: string): OfficeId | null {
  const known = (Object.entries(OFFICE_SEARCH_PATH) as [OfficeId, string][]).find(([, path]) => path === `/${slug}`);
  if (known) return known[0];
  return EXTRA_SEARCH_SLUGS[slug] ?? null;
}

export function formatSearchStamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}-${pad(date.getMinutes())}`;
}

export function parseSearchStamp(value: string | undefined): string {
  if (!value) return "";
  const compact = value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})$/);
  const date = compact ? new Date(`${compact[1]}T${compact[2]}:${compact[3]}`) : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}
