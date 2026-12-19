"use client";

import { SearchBar } from "@/components/search/SearchBar";
import { Content } from "@/components/content/ContentPage";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { footerServiceCopy } from "@/lib/footer-service-copy";
import type { ServiceI18n } from "@/lib/footer-services";

export function FooterServicePage({
  title,
  body,
  href,
  i18n,
}: {
  title: string;
  body: string;
  href: string;
  i18n?: ServiceI18n;
}) {
  const { locale } = usePrefs();
  const saved = locale === "tr" ? null : i18n?.[locale];
  const copy = footerServiceCopy(href, locale);
  const shownTitle = saved?.label || copy?.title || title;
  const shownBody = saved?.body || copy?.body || body;
  const paragraphs = shownBody
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <Content title={shownTitle}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">
          {paragraph}
        </p>
      ))}
      <div className="mt-8">
        <SearchBar compact />
      </div>
    </Content>
  );
}
