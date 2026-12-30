"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";
import { flush, happened, statsCode, viewed } from "@/lib/stats";

/** Counts pages, and clicks on links that lead out of the site. */
export function Stats() {
  const path = usePathname();

  useEffect(() => viewed(path), [path]);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!link) return;
      if (link.protocol === "mailto:") happened("email");
      else if (link.pathname.endsWith(".pdf")) happened(`resume-download-${link.pathname.slice(-6, -4)}`);
      else if (link.protocol === "https:" && link.host !== window.location.host) happened(`link-${link.host}${link.pathname}`);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);

  if (!statsCode) return null;
  return (
    <Script
      src="https://gc.zgo.at/count.js"
      data-goatcounter={`https://${statsCode}.goatcounter.com/count`}
      data-goatcounter-settings='{"no_onload": true}'
      onLoad={flush}
    />
  );
}
