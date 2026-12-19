"use client";

import { useEffect, useMemo, useState } from "react";
import type { LegalBlock } from "@/components/content/LegalPage";
import type { Locale } from "@/lib/i18n";
import {
  LEGAL_PAGE_IDS,
  LEGAL_PAGE_LABELS,
  defaultLegalCopy,
  type LegalPageId,
} from "@/lib/legal-pages";

const LOCALES: Array<{ id: Locale; label: string }> = [
  { id: "tr", label: "Türkçe" },
  { id: "en", label: "English" },
  { id: "de", label: "Deutsch" },
  { id: "ar", label: "العربية" },
  { id: "ru", label: "Русский" },
];

type Override = { id: LegalPageId; locale: Locale; blocks: LegalBlock[] };

function blockLabel(block: LegalBlock): string {
  if ("h2" in block) return "Başlık";
  if ("ul" in block) return "Madde listesi";
  if ("ol" in block) return "Numaralı liste";
  return "Paragraf";
}

function blockText(block: LegalBlock): string {
  if ("h2" in block) return block.h2;
  if ("ul" in block) return block.ul.join("\n");
  if ("ol" in block) return block.ol.join("\n");
  return block.p;
}

function withText(block: LegalBlock, text: string): LegalBlock {
  if ("h2" in block) return { h2: text };
  if ("ul" in block) return { ul: text.split("\n") };
  if ("ol" in block) return { ol: text.split("\n") };
  return { p: text };
}

export function LegalPagesEditor({
  overrides,
  busy,
  onSave,
  onReset,
}: {
  overrides: Override[];
  busy: boolean;
  onSave: (id: LegalPageId, locale: Locale, blocks: LegalBlock[]) => Promise<void>;
  onReset: (id: LegalPageId, locale: Locale) => Promise<void>;
}) {
  const [pageId, setPageId] = useState<LegalPageId>("terms");
  const [locale, setLocale] = useState<Locale>("tr");
  const [blocks, setBlocks] = useState<LegalBlock[]>(() => defaultLegalCopy("terms").tr);

  const saved = useMemo(
    () => overrides.find((item) => item.id === pageId && item.locale === locale)?.blocks,
    [overrides, pageId, locale],
  );

  useEffect(() => {
    setBlocks(saved ?? defaultLegalCopy(pageId)[locale]);
  }, [saved, pageId, locale]);

  return (
    <section className="card mt-8 p-4">
      <h2 className="font-display text-lg font-semibold text-ink">Bilgilendirme sayfaları</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Footer’daki Kiralama Koşulları, Kiralama Sözleşmesi, Gizlilik Politikası ve Kişisel Verilerin Korunması metinleri buradan düzeltilir. Liste maddeleri her satıra bir madde olarak yazılır.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-ink-muted">Sayfa</span>
          <select
            value={pageId}
            onChange={(event) => setPageId(event.target.value as LegalPageId)}
            className="mt-1 h-10 w-full rounded-lg border border-surface-border bg-white px-3"
          >
            {LEGAL_PAGE_IDS.map((id) => (
              <option key={id} value={id}>
                {LEGAL_PAGE_LABELS[id]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-ink-muted">Dil</span>
          <select
            value={locale}
            onChange={(event) => setLocale(event.target.value as Locale)}
            className="mt-1 h-10 w-full rounded-lg border border-surface-border bg-white px-3"
          >
            {LOCALES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 space-y-3">
        {blocks.map((block, index) => (
          <label key={`${pageId}-${locale}-${index}`} className="block text-sm">
            <span className="flex items-center justify-between gap-2 text-ink-muted">
              {blockLabel(block)}
              <button
                type="button"
                className="text-xs text-brand"
                onClick={() => setBlocks((current) => current.filter((_, itemIndex) => itemIndex !== index))}
              >
                Sil
              </button>
            </span>
            <textarea
              value={blockText(block)}
              onChange={(event) =>
                setBlocks((current) => current.map((item, itemIndex) => (itemIndex === index ? withText(item, event.target.value) : item)))
              }
              rows={"h2" in block ? 2 : 4}
              className="mt-1 w-full rounded-lg border border-surface-border px-3 py-2"
            />
          </label>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-outline text-sm" onClick={() => setBlocks((current) => [...current, { h2: "" }])}>
          Başlık ekle
        </button>
        <button type="button" className="btn-outline text-sm" onClick={() => setBlocks((current) => [...current, { p: "" }])}>
          Paragraf ekle
        </button>
        <button type="button" className="btn-outline text-sm" onClick={() => setBlocks((current) => [...current, { ul: [""] }])}>
          Liste ekle
        </button>
        <button
          type="button"
          className="btn-primary text-sm"
          disabled={busy}
          onClick={() => void onSave(pageId, locale, blocks)}
        >
          {busy ? "Kaydediliyor…" : "Metni kaydet"}
        </button>
        <button
          type="button"
          className="btn-outline text-sm"
          disabled={busy || !saved}
          onClick={() => void onReset(pageId, locale)}
        >
          Varsayılana dön
        </button>
      </div>
    </section>
  );
}
