import type { Metadata } from "next";
import Link from "next/link";
import { Sprite } from "@/components/shop/Sprite";
import { fonts } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = { title: "Out of stock" };

export default function NotFound() {
  return (
    <html lang="en" className={fonts}>
      <body>
        <main className="lost">
          <Sprite shape="bag" icon="bug" color="#e8394a" />
          <h1>Out of stock</h1>
          <p>This page is not on our shelves.<br /><span lang="fr">Cette page n&apos;est pas en rayon.</span></p>
          <p className="actions">
            <Link className="btn red" href="/en">Back to the shop</Link>
            <Link className="btn" href="/fr" lang="fr">Retour à la boutique</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
