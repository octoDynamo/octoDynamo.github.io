import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { dictionaries } from "@/content/dictionary";
import { fonts } from "@/lib/fonts";
import { sharing, site } from "@/lib/seo";
import "../globals.css";

const shared = sharing("en", "/");

/** People share this address most, so it needs a preview too. */
export const metadata: Metadata = {
  ...shared,
  alternates: { ...shared.alternates, canonical: `${site}/` },
  openGraph: { ...shared.openGraph, url: `${site}/` },
  title: `${profile.name}, ${profile.headline.en}`,
  description: dictionaries.en.siteDescription,
};

/** Sends each visitor to their language. There is no server to do it, so the browser does. */
const toLanguage = `try { sessionStorage.setItem("from", document.referrer) } catch {}
location.replace(((navigator.language || "").toLowerCase().startsWith("fr") ? "/fr/" : "/en/") + location.search)`;

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fonts}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: toLanguage }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
