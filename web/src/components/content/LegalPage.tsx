"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Content } from "@/components/content/ContentPage";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { SITE } from "@/lib/constants";
import type { Locale, MessageKey } from "@/lib/i18n";

export type LegalBlock = { h2: string } | { p: string } | { ul: string[] } | { ol: string[] };

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function fill(text: string) {
  return text
    .replaceAll("{name}", SITE.name)
    .replaceAll("{short}", SITE.shortName)
    .replaceAll("{phone}", SITE.phone)
    .replaceAll("{tel}", SITE.phoneTel)
    .replaceAll("{email}", SITE.email)
    .replaceAll("{address}", SITE.address);
}

function Line({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = link[2];
      if (href.startsWith("/")) {
        return (
          <Link key={index} href={href}>
            {link[1]}
          </Link>
        );
      }
      return (
        <a key={index} href={href}>
          {link[1]}
        </a>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function Inline({ text }: { text: string }) {
  const lines = fill(text).split("\n");
  return lines.map((line, index) => (
    <span key={index}>
      {index > 0 ? <br /> : null}
      <Line text={line} />
    </span>
  ));
}

export function LegalPage({
  titleKey,
  copy,
}: {
  titleKey: MessageKey;
  copy: Record<Locale, LegalBlock[]>;
}) {
  const { locale, t } = usePrefs();
  const title = t(titleKey);
  const blocks = copy[locale] ?? copy.tr;

  useEffect(() => {
    const next = `${title} | ${SITE.shortName}`;
    document.title = next;
    const id = window.setTimeout(() => {
      document.title = next;
    }, 0);
    return () => window.clearTimeout(id);
  }, [title]);

  return (
    <Content title={title}>
      {blocks.map((block, index) => {
        if ("h2" in block) return <h2 key={index}>{block.h2}</h2>;
        if ("ul" in block) {
          return (
            <ul key={index}>
              {block.ul.map((item) => (
                <li key={item}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if ("ol" in block) {
          return (
            <ol key={index}>
              {block.ol.map((item) => (
                <li key={item}>
                  <Inline text={item} />
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={index}>
            <Inline text={block.p} />
          </p>
        );
      })}
    </Content>
  );
}
