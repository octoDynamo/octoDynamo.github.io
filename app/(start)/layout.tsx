import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { fonts } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = { title: profile.name };

/** Sends each visitor to their language. There is no server to do it, so the browser does. */
const toLanguage = `location.replace((navigator.language || "").toLowerCase().startsWith("fr") ? "/fr/" : "/en/")`;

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
