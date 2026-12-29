import { notFound } from "next/navigation";
import { Storefront } from "@/components/shop/Storefront";
import { isLang } from "@/lib/i18n";
import { contactQr } from "@/lib/qr";

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <Storefront lang={lang} qr={contactQr()} />;
}
