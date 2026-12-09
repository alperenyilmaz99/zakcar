import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { SITE } from "@/lib/constants";
import { JsonLd } from "@/components/seo/JsonLd";
import { webPageJsonLd } from "@/lib/business-jsonld";

export const metadata: Metadata = {
  title: "Giriş Yap",
  description: `${SITE.shortName} üyeliği ile rezervasyonlarınızı takip edin.`,
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/giris",
          name: "Giriş Yap",
          description: `${SITE.shortName} üyeliği ile rezervasyonlarınızı takip edin.`,
        })}
      />
      <AuthForm />
    </>
  );
}
