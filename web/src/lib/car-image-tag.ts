const CAR_IMAGES_KEY = "ci_b46336d1508a1a7aaa2b46147eb1138d282688e9465dbad31ba430aa";

const CI_FIELDS = ["type", "make", "model", "year", "width", "format", "view", "color"] as const;

function attr(text: string, name: string): string {
  const match = new RegExp(String.raw`\b${name}\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))`, "i").exec(text);
  const raw = match?.[1] ?? match?.[2] ?? match?.[3] ?? "";
  return raw.trim().replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

export function imageFromTag(value: string): string {
  const text = value.trim();
  if (!text) return "";

  const make = attr(text, "data-ci-make");
  if (make) {
    const key = attr(text, "data-api-key") || CAR_IMAGES_KEY;
    if (!/^ci_[a-z0-9]+$/i.test(key)) throw new Error("Car Images anahtarı okunamadı.");
    const url = new URL("https://carimagesapi.com/image");
    for (const field of CI_FIELDS) {
      const item = field === "make" ? make : attr(text, `data-ci-${field}`);
      if (!item || (field === "type" && item.toLowerCase() === "car")) continue;
      url.searchParams.set(field, item);
    }
    url.searchParams.set("key", key);
    return url.toString();
  }

  const src = (/src\s*=\s*["']([^"']+)["']/i.exec(text)?.[1] || text).trim().replace(/&amp;/g, "&");
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    throw new Error("Etikette görsel adresi veya data-ci-make yok.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Görsel adresi http veya https olmalı.");
  }
  return url.toString();
}
