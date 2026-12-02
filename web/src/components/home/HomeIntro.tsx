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

function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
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

  return (
    <section className="bg-white">
      <div className="container-page py-8 sm:py-10 lg:py-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-display text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl">
            {saved?.title || t("home.gap.title")}
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-7 text-ink-muted sm:text-[15px]">
            <p className="whitespace-pre-line">
              <Rich text={saved?.p1 || t("home.gap.p1")} />
            </p>
            {p2 ? (
              <p className="whitespace-pre-line">
                <Rich text={p2} />
              </p>
            ) : null}
            {lead ? <p className="font-medium text-ink">{lead}</p> : null}
            {items.length ? (
              <ul className="space-y-3">
                {items.map((item, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    <p>
                      {item.title ? <span className="font-semibold text-ink">{item.title} </span> : null}
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
            {close ? (
              <p className="whitespace-pre-line">
                <Rich text={close} />
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
