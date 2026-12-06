import Link from "next/link";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import type { HomeGapCopy } from "@/lib/home-gap";
import type { MessageKey } from "@/lib/i18n";

const POINTS: { title: MessageKey; body: MessageKey }[] = [
  { title: "home.gap.i1t", body: "home.gap.i1d" },
  { title: "home.gap.i2t", body: "home.gap.i2d" },
  { title: "home.gap.i3t", body: "home.gap.i3d" },
  { title: "home.gap.i4t", body: "home.gap.i4d" },
  { title: "home.gap.i5t", body: "home.gap.i5d" },
];

const LINKS: { href: string; label: MessageKey }[][] = [
  [
    { href: "/sabiha-gokcen-havalimani-kredi-kartsiz-arac-kiralama", label: "home.gap.linkSawCard" },
    { href: "/istanbul-havalimani-kredi-kartsiz-arac-kiralama", label: "home.gap.linkIstCard" },
  ],
  [
    { href: "/sabiha-gokcen-havalimani-findeks-sorgusuz-arac-kiralama", label: "home.gap.linkSawFindeks" },
    { href: "/istanbul-havalimani-findeks-sorgusuz-arac-kiralama", label: "home.gap.linkIstFindeks" },
  ],
  [
    { href: "/sabiha-gokcen-havalimani-arac-kiralama", label: "home.gap.linkSaw" },
    { href: "/istanbul-havalimani-arac-kiralama", label: "home.gap.linkIst" },
  ],
];

function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function Title({ text, accent }: { text: string; accent: string }) {
  const at = accent ? text.toLocaleLowerCase().indexOf(accent.toLocaleLowerCase()) : -1;
  if (at > 0) {
    return (
      <>
        {text.slice(0, at).trim()}
        <br />
        <span className="text-brand">{text.slice(at)}</span>
      </>
    );
  }
  const split = text.lastIndexOf(":");
  if (split < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, split).trim()}
      <br />
      <span className="text-brand">{text.slice(split + 1).trim()}</span>
    </>
  );
}

export function HomeIntro({ copy }: { copy: HomeGapCopy | null }) {
  const { t, locale } = usePrefs();
  const saved = locale === "tr" ? copy : null;
  const items = saved
    ? saved.items
    : POINTS.map((item) => ({ title: t(item.title), body: t(item.body) }));
  const p2 = saved ? saved.p2 : t("home.gap.p2");
  const lead = saved ? saved.lead : t("home.gap.lead");
  const close = saved ? saved.close : t("home.gap.close");
  const title = saved?.title || t("home.gap.title");

  return (
    <section className="bg-white">
        <div className="container-page pb-16 pt-12 sm:pb-24 sm:pt-16">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            <Title text={title} accent={saved ? "" : t("home.gap.accent")} />
          </h2>
          <p className="mt-3 text-sm text-ink-muted sm:text-base">{t("home.gap.sub")}</p>
          <div className="mx-auto mt-6 max-w-3xl space-y-4 text-base font-medium leading-7 text-ink">
            <p>
              <Rich text={saved?.p1 || t("home.gap.p1")} />
            </p>
            {p2 ? (
              <p>
                <Rich text={p2} />
              </p>
            ) : null}
            {lead ? <p className="font-medium text-ink">{lead}</p> : null}
            {items.map((item, index) => (
              <p key={index}>
                {item.title ? <span className="font-semibold text-ink">{item.title} </span> : null}
                {item.body}
              </p>
            ))}
            {close ? (
              <p>
                <Rich text={close} />
              </p>
            ) : null}
          </div>
          <div className="mt-8 flex flex-col items-center gap-3">
            {LINKS.map((row) => (
              <div key={row[0].href} className="flex flex-wrap items-center justify-center gap-3">
                {row.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-full border border-brand px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand hover:text-white"
                  >
                    {t(link.label)}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
