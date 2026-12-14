"use client";

import { SearchBar } from "@/components/search/SearchBar";
import { Content } from "@/components/content/ContentPage";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { footerServiceCopy } from "@/lib/footer-service-copy";

export function FooterServicePage({ title, body, href }: { title: string; body: string; href: string }) {
  const { locale } = usePrefs();
  const copy = footerServiceCopy(href, locale);
  const shownTitle = copy?.title || title;
  const shownBody = copy?.body || body;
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
