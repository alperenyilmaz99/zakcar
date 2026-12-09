import { AboutBody } from "./AboutBody";
import { JsonLd } from "@/components/seo/JsonLd";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata = { title: "Hakkımızda" };

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/hakkimizda",
          name: "Hakkımızda",
          description:
            "ZakCar Rent a Car, turizm ve ulaşım sektöründeki yolculuğuna 2000 yılında Almanya’da kurduğu bilet satış acentesi ve seyahat danışmanlığı hizmetleriyle adım atmıştır.",
          type: "AboutPage",
        })}
      />
      <AboutBody />
    </>
  );
}
