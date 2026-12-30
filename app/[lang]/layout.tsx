import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Stats } from "@/components/Stats";
import { Header } from "@/components/shop/Header";
import { dictionaries } from "@/content/dictionary";
import { profile } from "@/content/profile";
import { fonts } from "@/lib/fonts";
import { isLang, langs } from "@/lib/i18n";
import { sharing } from "@/lib/seo";
import "../globals.css";

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export const viewport: Viewport = { themeColor: "#1b1433" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return {
    ...sharing(lang, "/"),
    title: { default: `${profile.name}, ${profile.headline[lang]}`, template: `%s | ${profile.name}` },
    description: dictionaries[lang].siteDescription,
  };
}

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={fonts} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">{dictionaries[lang].skip}</a>
        <Header lang={lang} />
        <main id="main">{children}</main>
        <Stats />
      </body>
    </html>
  );
}
