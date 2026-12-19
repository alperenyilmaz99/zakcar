"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { SEGMENTS, type SegmentId } from "@/lib/segments";
import type { SegmentImage } from "@/lib/segment-store";

export function SegmentSection() {
  const { t } = usePrefs();
  const [images, setImages] = useState<Partial<Record<SegmentId, string>>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/segments", { cache: "no-store" });
        const data = (await res.json()) as { items?: SegmentImage[] };
        if (cancelled || !Array.isArray(data.items)) return;
        setImages(Object.fromEntries(data.items.map((item) => [item.id, item.imageUrl])));
      } catch {
        /* hazır görseller kalsın */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="home-section bg-white">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl">
            {t("seg.lead")} <span className="text-brand">{t("seg.title")}</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-ink-muted sm:text-base">{t("seg.sub")}</p>
        </div>

        <div className="mt-12 flex items-start gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible">
          {SEGMENTS.filter((seg) => seg.id !== "ust").map((seg) => (
            <div key={seg.id} className="flex w-36 shrink-0 flex-col items-center text-center sm:w-40 lg:w-auto">
              <div className="relative mb-4 h-[88px] w-full lg:h-[104px]">
                <Image
                  src={images[seg.id] || seg.image}
                  alt={seg.alt}
                  fill
                  className="object-contain object-center"
                  sizes="180px"
                />
              </div>
              <h3 className="font-display text-base font-semibold text-ink lg:text-lg">{t(seg.title)}</h3>
              <p className="mt-1.5 min-h-[40px] text-xs leading-snug text-ink-muted sm:text-sm">
                {t(seg.desc)}
              </p>
              <Link
                href={seg.href}
                className="mt-4 inline-flex items-center justify-center rounded-full bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark sm:text-sm"
              >
                {t("seg.cta")}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
