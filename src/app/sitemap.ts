import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { MoviesDiscover } from "@/utils/movie-requests/request";
import { TrendingTV } from "@/utils/tv-requests/request";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/movies`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/web-series`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const dynamicRoutes: MetadataRoute.Sitemap = [];

  try {
    const [trendingMovies, popularMovies, trendingSeries] = await Promise.all([
      MoviesDiscover("trending", "week"),
      MoviesDiscover("popular"),
      TrendingTV({ time_window: "week" }),
    ]);

    const seenMovies = new Set<number>();
    for (const movie of [
      ...(trendingMovies?.results ?? []),
      ...(popularMovies?.results ?? []),
    ]) {
      if (movie?.id && !seenMovies.has(movie.id)) {
        seenMovies.add(movie.id);
        dynamicRoutes.push({
          url: `${SITE_URL}/movies/${movie.id}`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }

    const seenSeries = new Set<number>();
    for (const show of trendingSeries?.results ?? []) {
      if (show?.id && !seenSeries.has(show.id)) {
        seenSeries.add(show.id);
        dynamicRoutes.push({
          url: `${SITE_URL}/web-series/${show.id}`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  } catch {
    // Fallback to static routes if TMDB is unreachable during generation
  }

  return [...staticRoutes, ...dynamicRoutes];
}
