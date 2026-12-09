import { SITE } from "@/lib/constants";

export const autoRentalJsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoRental",
  "@id": "https://www.zakrentacar.com/#autorental",
  name: SITE.name,
  alternateName: "Zak Rent A Car",
  url: "https://www.zakrentacar.com/",
  description:
    "İstanbul Sabiha Gökçen Havalimanı (SAW), İstanbul Havalimanı (IST) ve Pendik merkezli; kredi kartsız, Findeks sorgusuz, nakit depozito ve geçici kimlik desteği sunan 7/24 günlük, kurumsal ve uzun dönem araç kiralama hizmeti.",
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
      url: `https://wa.me/${SITE.whatsapp}`,
      areaServed: "TR",
      availableLanguage: ["Turkish", "English"],
    },
  ],
  priceRange: "$$",
  paymentAccepted: "Nakit, Havale, EFT, Kredi Kartı, Banka Kartı",
  currenciesAccepted: "TRY, EUR, USD",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Yenişehir Mah. Osmanlı Bulvarı No:10 Çağdaş Center A Blok Ofis 50",
    addressLocality: "Pendik",
    addressRegion: "İstanbul",
    postalCode: "34890",
    addressCountry: "TR",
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
    name: "ZakRentACar Araç Kiralama Hizmetleri",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Kredi Kartsız ve Findeks Sorgusuz Araç Kiralama",
          description: "Kredi kartı zorunluluğu ve Findeks kredi notu sorgulaması olmadan kolay araç kiralama.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Nakit Depozitolu Araç Kiralama",
          description: "Kredi kartı blokesi yerine nakit depozito seçeneği ile esnek ve şeffaf güvence imkanı.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Geçici Kimlik Belgesi Desteği ile Araç Kiralama",
          description: "Yeni kimlik yenileme veya geçici kimlik belgesi bulunan müşteriler için özel kiralama kolaylığı.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Sabiha Gökçen (SAW) ve İstanbul Havalimanı (IST) 7/24 Teslimat",
          description: "Sabiha Gökçen ve İstanbul Havalimanı terminallerinde 7/24 karşılama ve hızlı araç teslimatı.",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Kurumsal ve Uzun Dönem Araç Kiralama",
          description: "Şirketler ve bireysel kullanıcılar için aylık, yıllık ve filo bazlı uzun dönem kiralama çözümleri.",
        },
      },
    ],
  },
  sameAs: [
    "https://yandex.com.tr/maps/org/zakcar_rent_a_car_sabiha_gokcen_arac_kiralama/92284758811/",
    SITE.facebook,
    SITE.instagram,
  ],
};
