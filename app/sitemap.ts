import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { langs } from "@/lib/i18n";
import { versions } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/resume/", ...projects.filter((p) => p.story).map((p) => `/projects/${p.slug}/`)];
  return paths.flatMap((path) => {
    const languages = versions(path);
    return langs.map((lang) => ({ url: languages[lang], alternates: { languages } }));
  });
}
