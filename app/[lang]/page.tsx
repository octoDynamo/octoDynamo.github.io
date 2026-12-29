import { notFound } from "next/navigation";
import { Checkout } from "@/components/shop/Checkout";
import { ModelCard } from "@/components/shop/ModelCard";
import { Storefront } from "@/components/shop/Storefront";
import { VendingMachine } from "@/components/shop/VendingMachine";
import { isLang } from "@/lib/i18n";
import { contactQr } from "@/lib/qr";

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const qr = contactQr();
  return (
    <>
      <Storefront lang={lang} qr={qr} />
      <VendingMachine lang={lang} />
      <ModelCard lang={lang} />
      <Checkout lang={lang} qr={qr} />
    </>
  );
}
