export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { HeroSection } from "@/components/ui/hero-section";
import { BentoFeatures } from "@/components/ui/bento-features";
import { InfiniteMarquee } from "@/components/ui/infinite-marquee";
import { MediaShelf } from "@/components/ui/media-shelf";
import { HomeContinueWatching } from "@/components/home/continue-watching-shelf";
import { TrendingTV } from "@/utils/tv-requests/request";
import { MoviesDiscover } from "@/utils/movie-requests/request";
import { MovieCard } from "@/components/movies-ui/movie-card";
import { SeriesCard } from "@/components/web-ui/series-card";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  jsonLdScript,
} from "@/lib/seo";
import { tmdbImageUrl } from "@/lib/tmdb-image";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    type: "website",
  },
};

export default async function Home() {
  let trendingMovies: any[] = [];
  let trendingSeries: any[] = [];
  let trendingMoviesImages: string[] = [];
  let trendingSeriesImages: string[] = [];

  try {
    const movies = await MoviesDiscover("trending", "week");
    const series = await TrendingTV({ time_window: "week" });

    if (movies?.results) {
      trendingMovies = movies.results;
      trendingMoviesImages = movies.results
        .filter((m) => m.poster_path)
        .slice(0, 10)
        .map((m) => tmdbImageUrl(m.poster_path, "w500"));
    }

    if (series?.results) {
      trendingSeries = series.results;
      trendingSeriesImages = series.results
        .filter((s) => s.poster_path)
        .slice(0, 10)
        .map((s) => tmdbImageUrl(s.poster_path, "w500"));
    }
  } catch (error) {
    console.error("Failed to fetch home page data", error);
  }

  // Interleave posters for the marquee
  const allPosters: string[] = [];
  for (let i = 0; i < 10; i++) {
    if (trendingMoviesImages[i]) allPosters.push(trendingMoviesImages[i]);
    if (trendingSeriesImages[i]) allPosters.push(trendingSeriesImages[i]);
  }

  // Mix top trending movies and TV series in the home spotlight carousel
  const heroItems = [
    trendingMovies[0] && { ...trendingMovies[0], mediaType: "movie" as const },
    trendingSeries[0] && { ...trendingSeries[0], mediaType: "tv" as const },
    trendingMovies[1] && { ...trendingMovies[1], mediaType: "movie" as const },
    trendingSeries[1] && { ...trendingSeries[1], mediaType: "tv" as const },
    trendingMovies[2] && { ...trendingMovies[2], mediaType: "movie" as const },
  ].filter(Boolean);
  const featuredItem = heroItems[0];

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-background text-foreground overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
      />
      {/* 1. Cinematic Spotlight Billboard Hero (Top 5 Rotating Carousel) */}
      <HeroSection featured={featuredItem} featuredItems={heroItems} />

      {/* 2. Streaming Rails Container */}
      <div className="relative z-20 space-y-10 md:space-y-14 -mt-10 sm:-mt-16 md:-mt-24 px-4 sm:px-6 md:px-10 lg:px-16 max-w-7xl mx-auto w-full">
        {/* Continue Watching Shelf (Dynamic from client localStorage) */}
        <HomeContinueWatching />

        {/* Shelf 1: Trending Movies (Horizontal Rail with Chevrons) */}
        {trendingMovies.length > 0 && (
          <MediaShelf
            title="Trending Movies"
            subtitle="Top streamed theatrical blockbusters and indie hits"
            href="/movies"
            accentColor="bg-primary"
          >
            {trendingMovies.map((movie, idx) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                index={idx}
                className="w-[150px] sm:w-[170px] md:w-[195px] shrink-0"
              />
            ))}
          </MediaShelf>
        )}

        {/* Shelf 2: Binge-Worthy TV Shows (Horizontal Rail with Chevrons) */}
        {trendingSeries.length > 0 && (
          <MediaShelf
            title="Popular TV Series"
            subtitle="Critically acclaimed drama series, anime and comedy"
            href="/web-series"
            accentColor="bg-[#00A8E1]"
          >
            {trendingSeries.map((show, idx) => (
              <SeriesCard
                key={show.id}
                series={show}
                index={idx}
                className="w-[150px] sm:w-[170px] md:w-[195px] shrink-0"
              />
            ))}
          </MediaShelf>
        )}
      </div>

      {/* 3. Ambient Infinite Marquee Divider */}
      {allPosters.length > 0 && (
        <section className="relative py-16 my-10 overflow-hidden bg-background">
          <div className="absolute inset-y-0 left-0 w-24 md:w-48 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-24 md:w-48 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          <div className="space-y-4 opacity-50 hover:opacity-90 transition-opacity duration-500">
            <InfiniteMarquee items={allPosters.slice(0, 10)} direction="left" speed="normal" />
            <InfiniteMarquee items={allPosters.slice(10, 20)} direction="right" speed="normal" />
          </div>
        </section>
      )}

      {/* 4. Curated Destinations Showcase */}
      <BentoFeatures />

      {/* 5. Minimalist Streaming Footer */}
      <footer className="mt-auto border-t border-white/[0.08] bg-[#090A10] py-12 relative z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-16 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-3 md:gap-6 text-center md:text-left">
            <span className="font-display font-black text-xl text-white tracking-wider">
              DRAMAFLIX
            </span>
            <span className="hidden sm:inline text-white/20">|</span>
            <p className="text-xs text-[#94A3B8] font-medium">
              A high-end cinematic movie and TV streaming client.
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs text-[#94A3B8] font-semibold">
            <Link href="/movies" className="hover:text-white transition-colors">
              Movies
            </Link>
            <Link href="/web-series" className="hover:text-white transition-colors">
              TV Shows
            </Link>
            <Link href="/watch-history" className="hover:text-white transition-colors">
              Watch History
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
