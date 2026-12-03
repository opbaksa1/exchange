import type { MetadataRoute } from "next";
import { ALL_ROUTES, type RouteDef } from "./routes";
import type { SiteSettings } from "./settings/types";
import { normalizePath, pageUrl } from "./site-config";

/** sitemap.ts 와 어드민(URL 수 집계)이 공유하는 순수 함수 */
export function getSitemapEntries(settings: SiteSettings): MetadataRoute.Sitemap {
  const lastModified = new Date(settings.sitemap.lastGeneratedAt);

  const excluded = new Set(
    [
      ...settings.sitemap.excludedPaths,
      ...Object.entries(settings.pageOverrides)
        .filter(([, v]) => v?.noindex)
        .map(([p]) => p),
    ].map(normalizePath),
  );

  const extras: RouteDef[] = settings.sitemap.extraPaths.map((p) => ({
    path: p,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const map = new Map<string, RouteDef>();
  for (const r of [...ALL_ROUTES, ...extras]) {
    const p = normalizePath(r.path);
    if (!excluded.has(p) && !map.has(p)) map.set(p, { ...r, path: p });
  }

  return [...map.values()].map((r) => ({
    url: pageUrl(r.path),
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
