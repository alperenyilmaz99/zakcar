"use client";

import Link from "next/link";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { homeFaqForLocale } from "@/lib/faq";
import type { PanelFaq } from "@/lib/faq-store";

const HOME_FAQ_LIMIT = 6;

export function HomeFaq({ added = [] }: { added?: PanelFaq[] }) {
  const { locale, t } = usePrefs();
  const items = [
    ...added.map((item) => ({ id: item.id, q: item.question, a: item.answer })),
    ...homeFaqForLocale(locale),
  ].slice(0, HOME_FAQ_LIMIT);

  return (
    <section className="home-section container-page">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="section-title">{t("faq.title")}</h2>
            <p className="section-sub">{t("faq.sub")}</p>
          </div>
          <Link href="/sik-sorulan-sorular" className="btn-outline">
            {t("faq.more")}
          </Link>
        </div>
        <div className="mt-8">
          <FaqAccordion items={items} />
        </div>
      </div>
    </section>
  );
}
