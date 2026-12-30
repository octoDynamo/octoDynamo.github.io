import { notFound } from "next/navigation";
import { Storefront } from "@/components/shop/Storefront";
import { isLang } from "@/lib/i18n";
import { photoFiles } from "@/lib/photos";
import { contactQr } from "@/lib/qr";
import { person } from "@/lib/seo";

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: person(lang) }} />
      <Storefront lang={lang} qr={contactQr()} photos={photoFiles()} />
    </>
  );
}
