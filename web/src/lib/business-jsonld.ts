import { SITE } from "@/lib/constants";
import { parseTryAmount } from "@/lib/i18n";
import type { Office, Vehicle } from "@/lib/types";

export const SITE_ORIGIN = "https://www.zakrentacar.com";
export const BUSINESS_ID = "https://www.zakrentacar.com/#autorental";

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

export function serviceJsonLd(input: { path: string; name: string; description: string; areaName?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(input.path)}#service`,
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    serviceType: "Araç kiralama",
    provider: { "@id": BUSINESS_ID },
    areaServed: input.areaName
      ? { "@type": "Place", name: input.areaName }
      : { "@type": "City", name: "İstanbul" },
  };
}

export function webPageJsonLd(input: { path: string; name: string; description: string; type?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": input.type || "WebPage",
    "@id": `${absoluteUrl(input.path)}#webpage`,
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    isPartOf: { "@type": "WebSite", name: SITE.name, url: `${SITE_ORIGIN}/` },
    about: { "@id": BUSINESS_ID },
  };
}

export function itemListJsonLd(input: { path: string; name: string; items: { name: string; path: string }[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: input.name,
    url: absoluteUrl(input.path),
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

export function blogIndexJsonLd(posts: { slug: string; title: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "ZakCar Blog",
    description: "Araç kiralama rehberi, seyahat ipuçları ve Zakcar blog yazıları.",
    url: absoluteUrl("/blog"),
    publisher: { "@id": BUSINESS_ID },
    blogPost: posts.slice(0, 12).map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: absoluteUrl(`/blog/${post.slug}`),
    })),
  };
}

export function blogPostJsonLd(post: { slug: string; title: string; excerpt: string; image: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || post.title,
    image: post.image ? absoluteUrl(post.image) : undefined,
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    url: absoluteUrl(`/blog/${post.slug}`),
    author: { "@id": BUSINESS_ID },
    publisher: { "@id": BUSINESS_ID },
  };
}

export function vehicleJsonLd(vehicle: Vehicle) {
  const price = parseTryAmount(vehicle.price);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: vehicle.name.replace(" Araç Kiralama", ""),
    description: vehicle.summary,
    image: vehicle.image ? absoluteUrl(vehicle.image) : undefined,
    brand: { "@type": "Brand", name: vehicle.brand },
    category: vehicle.group,
    url: absoluteUrl(`/arac/${vehicle.slug}`),
  };
  if (price > 0) {
    data.offers = {
      "@type": "Offer",
      priceCurrency: "TRY",
      price,
      availability: "https://schema.org/InStock",
      seller: { "@id": BUSINESS_ID },
      url: absoluteUrl(`/arac/${vehicle.slug}`),
    };
  }
  return data;
}

export function officesJsonLd(offices: Office[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ZakCar ofisleri",
    url: absoluteUrl("/ofisler"),
    itemListElement: offices.map((office, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Place",
        name: office.name,
        address: office.address,
        telephone: office.phone,
        openingHours: office.hours,
      },
    })),
  };
}

export const autoRentalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AutoRental",
      "@id": "https://www.zakrentacar.com/#autorental",
      name: "ZAK Rent a Car",
      alternateName: ["Zak Rent A Car", "ZakCar Rent A Car", "Zak Rent A Car Sabiha Gökçen", "ZAK Oto Kiralama"],
      url: "https://www.zakrentacar.com/",
      description:
        "Yenişehir Mah. Osmanlı Bulvarı No:10 Çağdaş Center A Blok 50, Pendik/İstanbul adresinde bulunan ZAK Rent a Car; Sabiha Gökçen Havalimanı (SAW) ve İstanbul Havalimanı (IST) 7/24 teslimatlı, kredi kartsız, Findeks sorgusuz, ön ödemesiz, güvenilir, geçici kimlik ve geçici ehliyet destekli, 2026 model sıfır araçlarla günlük ve kurumsal araç kiralama hizmeti sunar.",
      telephone: "+90-532-388-2996",
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+90-532-388-2996",
          contactType: "reservations",
          areaServed: "TR",
          availableLanguage: ["Turkish", "English"],
        },
        {
          "@type": "ContactPoint",
          telephone: "+90-850-307-7384",
          contactType: "customer service",
          url: "https://wa.me/908503077384",
          areaServed: "TR",
          availableLanguage: ["Turkish", "English"],
        },
      ],
      priceRange: "$$",
      paymentAccepted: "Nakit, Banka Kartı, Havale, EFT, Kredi Kartı",
      currenciesAccepted: "TRY, EUR, USD",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Yenişehir Mah. Osmanlı Bulvarı No:10 Çağdaş Center A Blok 50",
        addressLocality: "Pendik",
        addressRegion: "İstanbul",
        postalCode: "34890",
        addressCountry: "TR",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 40.929399,
        longitude: 29.308685,
      },
      areaServed: [
        { "@type": "Airport", name: "Sabiha Gökçen Havalimanı", iataCode: "SAW" },
        { "@type": "Airport", name: "İstanbul Havalimanı", iataCode: "IST" },
        { "@type": "AdministrativeArea", name: "Pendik, İstanbul" },
        { "@type": "City", name: "İstanbul" },
      ],
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "00:00",
          closes: "23:59",
        },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "ZAK Rent a Car Hizmet Kataloğu",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Sabiha Gökçen (SAW) Kredi Kartsız Araç Kiralama",
              description: "Sabiha Gökçen Havalimanı varış ve gidişlerinde kredi kartı zorunluluğu ve limit blokesi olmadan 7/24 araç kiralama hizmeti.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "İstanbul Havalimanı (IST) Kredi Kartsız Araç Kiralama",
              description: "İstanbul Havalimanı terminallerinde kredi kartı gerektirmeyen, hızlı ve şeffaf 7/24 araç kiralama hizmeti.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Sabiha Gökçen (SAW) Findeks Sorgusuz Araç Kiralama",
              description: "Sabiha Gökçen Havalimanı çıkışlı kiralamalarda Findeks kredi notu sorgulaması yapılmadan anında onaylanan araç kiralama.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "İstanbul Havalimanı (IST) Findeks Sorgusuz Araç Kiralama",
              description: "İstanbul Havalimanı çıkışlı kiralamalarda Findeks kredi notu sorgulaması olmadan kolay onaylanan araç kiralama.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Ön Ödeme Yok ve Güvenilir Araç Kiralama",
              description: "Ön ödeme talep edilmeyen, şeffaf sözleşmeli, tam kaskolu ve güvenilir araç kiralama deneyimi.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Geçici Kimlik ve Geçici Ehliyet Belgesi Desteği",
              description: "Yeni belge bekleme veya yenileme sürecindeki müşteriler için resmi geçici kimlik belgesi ve geçici ehliyet belgesi ile kiralama imkanı.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "2026 Model Sıfır Araç Filosu",
              description: "Bakımlı, hijyenik ve yüksek güvenlik donanımlı 2026 model sıfır araçlarla konforlu sürüş.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Kurumsal ve Havalimanı Araç Kiralama",
              description: "Şirketler, iş seyahatleri ve havalimanı yolcuları için günlük, aylık ve uzun dönem kurumsal araç kiralama çözümleri.",
            },
          },
        ],
      },
      sameAs: [
        "https://www.facebook.com/profile.php?id=61590545227699",
        "https://www.instagram.com/zakcarrentall/",
        "https://share.google/diI2nnjxId06Vf4lp",
        "https://yandex.com.tr/maps/org/zak_rent_a_car_sabiha_gokcen_kredi_kartsiz_arac_kiralama/92284758811/?ll=29.308685%2C40.929399&z=16",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.zakrentacar.com/#website",
      url: "https://www.zakrentacar.com/",
      name: "ZAK Rent a Car",
      publisher: { "@id": "https://www.zakrentacar.com/#autorental" },
      inLanguage: ["tr", "en"],
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.zakrentacar.com/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "Sabiha Gökçen (SAW) ve İstanbul Havalimanı'nda (IST) kredi kartsız ve Findeks sorgusuz araç kiralayabilir miyim?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Evet. ZAK Rent a Car üzerinden hem Sabiha Gökçen Havalimanı (SAW) hem de İstanbul Havalimanı (IST) için 7/24 kredi kartsız ve Findeks sorgusuz araç kiralama hizmeti alabilirsiniz.",
          },
        },
        {
          "@type": "Question",
          name: "Rezervasyonda ön ödeme var mı ve geçici kimlik ile geçici ehliyet kabul ediliyor mu?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ön ödeme talep edilmez; güvenilir ve şeffaf süreçle resmi geçici kimlik belgesi ve geçici ehliyet belgesi desteği sunulur.",
          },
        },
        {
          "@type": "Question",
          name: "Araç filosu ve kurumsal havalimanı kiralama seçenekleri nelerdir?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "2026 model sıfır araçlardan oluşan filomuzla bireysel, havalimanı ve kurumsal araç kiralama hizmetleri sunuyoruz. Rezervasyon için +90 532 388 2996 veya WhatsApp üzerinden +90 850 307 7384 ile ulaşabilirsiniz.",
          },
        },
      ],
    },
  ],
};
