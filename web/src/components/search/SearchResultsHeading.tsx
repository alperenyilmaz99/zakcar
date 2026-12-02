"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { OFFICES, type OfficeId } from "@/lib/offices";

export function CleanSearchUrl() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.search) router.replace(pathname);
  }, [pathname, router]);

  return null;
}

export function SearchResultsHeading({ office }: { office: OfficeId }) {
  const { t } = usePrefs();
  const place = OFFICES.find((item) => item.id === office);
  if (!place) return null;
  return (
    <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
      {t("search.results", { place: t(place.nameKey) })}
    </h1>
  );
}
