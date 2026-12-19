import type { MessageKey } from "@/lib/i18n";

export const SEGMENT_IDS = ["eco", "orta", "suv", "minivan", "van", "ust", "lux"] as const;

export type SegmentId = (typeof SEGMENT_IDS)[number];

export type SegmentDef = {
  id: SegmentId;
  href: string;
  title: MessageKey;
  desc: MessageKey;
  image: string;
  alt: string;
  label: string;
};

export const SEGMENTS: SegmentDef[] = [
  {
    id: "eco",
    href: "/ekonomik-arac-kiralama",
    title: "seg.eco.title",
    desc: "seg.eco.desc",
    image: "/assets/images/vehicles/png/renault-clio-hb.png",
    alt: "Ekonomik araç",
    label: "Ekonomik",
  },
  {
    id: "orta",
    href: "/orta-sinif-arac-kiralama",
    title: "seg.orta.title",
    desc: "seg.orta.desc",
    image: "/assets/images/vehicles/png/fiat-yeni-egea-sedan.png",
    alt: "Orta sınıf araç",
    label: "Orta",
  },
  {
    id: "suv",
    href: "/4x4-suv-arac-kiralama",
    title: "seg.suv.title",
    desc: "seg.suv.desc",
    image: "/assets/images/vehicles/png/hyundai-tucson.png",
    alt: "SUV araç",
    label: "SUV",
  },
  {
    id: "minivan",
    href: "/minivan-arac-kiralama",
    title: "seg.minivan.title",
    desc: "seg.minivan.desc",
    image: "/assets/images/vehicles/png/citroen-berlingo.png",
    alt: "Minivan",
    label: "Minivan",
  },
  {
    id: "van",
    href: "/7-10-kisilik-arac-kiralama",
    title: "seg.van.title",
    desc: "seg.van.desc",
    image: "/assets/images/vehicles/png/citroen-jumpy-8-1.png",
    alt: "Minibüs",
    label: "Minibüs",
  },
  {
    id: "ust",
    href: "/ust-sinif-arac-kiralama",
    title: "seg.ust.title",
    desc: "seg.ust.desc",
    image: "/assets/images/vehicles/png/mercedes-c-200.png",
    alt: "Üst sınıf araç",
    label: "Üst",
  },
  {
    id: "lux",
    href: "/luks-arac-kiralama",
    title: "seg.lux.title",
    desc: "seg.lux.desc",
    image: "/assets/images/vehicles/png/bmw-520.png",
    alt: "Lüks araç",
    label: "Lüks",
  },
];

export function isSegmentId(value: string): value is SegmentId {
  return (SEGMENT_IDS as readonly string[]).includes(value);
}

export function segmentById(id: string): SegmentDef | undefined {
  return SEGMENTS.find((item) => item.id === id);
}
