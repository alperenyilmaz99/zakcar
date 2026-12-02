import { translate, type MessageKey } from "@/lib/i18n";

export const HOME_GAP_ITEM_LIMIT = 8;

export type HomeGapItem = { title: string; body: string };

export type HomeGapCopy = {
  title: string;
  p1: string;
  p2: string;
  lead: string;
  items: HomeGapItem[];
  close: string;
};

function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

export function normalizeHomeGap(input: unknown): HomeGapCopy | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Partial<HomeGapCopy>;
  const items = Array.isArray(raw.items) ? raw.items : [];
  const copy: HomeGapCopy = {
    title: clean(raw.title, 180).replace(/\s+/g, " "),
    p1: clean(raw.p1, 2500),
    p2: clean(raw.p2, 2500),
    lead: clean(raw.lead, 400).replace(/\s+/g, " "),
    close: clean(raw.close, 2500),
    items: items
      .slice(0, HOME_GAP_ITEM_LIMIT)
      .map((item) => {
        const row = item && typeof item === "object" ? (item as Partial<HomeGapItem>) : {};
        return {
          title: clean(row.title, 120).replace(/\s+/g, " "),
          body: clean(row.body, 600).replace(/\s+/g, " "),
        };
      })
      .filter((item) => item.title || item.body),
  };
  if (copy.title.length < 8 || copy.p1.length < 20) return null;
  return copy;
}

export function builtinHomeGap(): HomeGapCopy {
  const text = (key: MessageKey) => translate("tr", key);
  return {
    title: text("home.gap.title"),
    p1: text("home.gap.p1"),
    p2: text("home.gap.p2"),
    lead: text("home.gap.lead"),
    close: text("home.gap.close"),
    items: [
      { title: text("home.gap.i1t"), body: text("home.gap.i1d") },
      { title: text("home.gap.i2t"), body: text("home.gap.i2d") },
      { title: text("home.gap.i3t"), body: text("home.gap.i3d") },
      { title: text("home.gap.i4t"), body: text("home.gap.i4d") },
      { title: text("home.gap.i5t"), body: text("home.gap.i5d") },
    ],
  };
}
