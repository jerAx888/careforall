import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/articles";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/checkup",
    "/library",
    "/about",
    "/how-it-works",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/contact",
    "/sources",
  ].map((path) => ({
    url: `${SITE.url}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : path === "/checkup" ? 0.9 : 0.6,
  }));

  const articles = ARTICLES.map((article) => ({
    url: `${SITE.url}/library/${article.slug}`,
    lastModified: new Date(`${article.updated}T00:00:00Z`),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...pages, ...articles];
}
