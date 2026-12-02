"use client";

import { useEffect, useState } from "react";
import { rentalDocumentUrl } from "@/lib/panel-api";
import type { RentalDocument, RentalDocumentKind } from "@/lib/panel-types";

const LABEL: Record<RentalDocumentKind, string> = {
  identity: "Pasaport veya kimlik",
  license: "Ehliyet",
  ticket: "Uçak bileti",
};

function isPdf(path: string) {
  return path.toLowerCase().split("?")[0].endsWith(".pdf");
}

export function RentalDocumentList({ documents }: { documents: RentalDocument[] }) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = documents.map((document) => `${document.kind}:${document.path}`).join("|");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const entries = await Promise.all(
        documents.map(async (document) => {
          try {
            return [document.kind, await rentalDocumentUrl(document.path)] as const;
          } catch {
            return [document.kind, ""] as const;
          }
        }),
      );
      if (!cancelled) setUrls(Object.fromEntries(entries));
    })();
    return () => {
      cancelled = true;
    };
    // key already captures kind and path; documents is read from that render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (documents.length === 0) return null;

  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-3">
      {documents.map((document) => {
        const url = urls[document.kind];
        const pdf = isPdf(document.path);
        return (
          <a
            key={document.kind}
            href={url || undefined}
            target="_blank"
            rel="noreferrer"
            className="block overflow-hidden rounded-xl border border-surface-border bg-surface-soft"
          >
            {url && !pdf ? (
              // Signed panel URL; next/image cannot optimize private storage links.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt={LABEL[document.kind]} className="h-28 w-full object-cover" />
            ) : (
              <span className="flex h-28 items-center justify-center px-2 text-center text-xs text-ink-muted">
                {url ? "PDF’yi aç" : "Yükleniyor…"}
              </span>
            )}
            <span className="block border-t border-surface-border bg-white px-2 py-1.5 text-xs font-medium text-ink">
              {LABEL[document.kind]}
            </span>
          </a>
        );
      })}
    </div>
  );
}
