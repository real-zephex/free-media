export const dynamic = "force-dynamic";

import {
  TopPopularAiringTV,
  TrendingTV,
  TVGenres,
} from "@/utils/tv-requests/request";
import { Metadata } from "next";
import SeriesCatalog from "@/components/web-ui/series-catalog";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Play, Info, Star, Tv } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { tmdbImageUrl } from "@/lib/tmdb-image";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const trending = await TrendingTV({ time_window: "day" });
    const featuredShow = trending?.results?.[0];
    const title = "TV Shows & Web Series";
    const description =
      "Discover and watch trending TV shows, top-rated series, and airing episodes on Dramaflix.";
    const imageUrl = featuredShow?.backdrop_path
      ? tmdbImageUrl(featuredShow.backdrop_path)
      : "/logo.png";

    return {
      title,
      description,
      alternates: {
        canonical: "/web-series",
      },
      openGraph: {
        title: `${title} | Dramaflix`,
        description,
        url: "https://fm.zephex.in/web-series",
        type: "website",
        images: [{ url: imageUrl, alt: title }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | Dramaflix`,
        description,
        images: [imageUrl],
      },
    };
  } catch {
    return {
      title: "TV Shows & Web Series",
      alternates: { canonical: "/web-series" },
    };
  }
}

const WebSeriesHomepage = async () => {
  const [popular, top, airing, trending, genresData] = await Promise.all([
    TopPopularAiringTV({ type: "popular" }),
    TopPopularAiringTV({ type: "top_rated" }),
    TopPopularAiringTV({ type: "airing_today" }),
    TrendingTV({ time_window: "day" }),
    TVGenres(),
  ]);

  const heroShow = trending?.results?.[0];

  return (
    <div className="min-h-screen pb-24 overflow-x-hidden bg-background text-foreground">
      {/* 1. Cinematic Billboard Spotlight */}
      {heroShow && (
        <section className="relative w-full h-[70vh] md:h-[85vh] overflow-hidden flex items-end">
          <Image
            src={tmdbImageUrl(heroShow.backdrop_path || heroShow.poster_path)}
            alt={heroShow.name || "Hero Show"}
            fill
            className="object-cover object-center brightness-75 transition-transform duration-1000"
            priority
          />
          {/* Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#090A10] via-[#090A10]/50 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090A10] via-[#090A10]/70 to-transparent z-10 w-full md:w-3/4" />
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#090A10]/80 to-transparent z-10" />

          {/* Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-16 pb-16 md:pb-24 relative z-20 w-full">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 bg-[#00A8E1]/20 backdrop-blur-md border border-[#00A8E1]/40 px-3 py-1 rounded-md text-white text-xs font-black uppercase tracking-wider">
                <Tv className="h-3.5 w-3.5 text-[#00A8E1]" />
                #1 SERIES TODAY
              </div>

              <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-black tracking-tight text-white leading-none drop-shadow-2xl">
                {heroShow.name || heroShow.original_name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-semibold text-[#94A3B8]">
                <span className="flex items-center gap-1 text-[#F59E0B] font-bold bg-[#F59E0B]/10 px-2 py-0.5 rounded border border-[#F59E0B]/20">
                  <Star className="h-3.5 w-3.5 fill-[#F59E0B]" />
                  {heroShow.vote_average?.toFixed(1)}
                </span>
                <span>
                  {heroShow.first_air_date
                    ? new Date(heroShow.first_air_date).getFullYear()
                    : ""}
                </span>
                <Badge variant="outline" className="text-[10px] font-bold border-white/20 text-white px-1.5 py-0">
                  SERIES
                </Badge>
                <Badge variant="outline" className="text-[10px] font-bold border-white/20 text-white px-1.5 py-0">
                  HD
                </Badge>
              </div>

              <p className="text-sm sm:text-base text-slate-300 font-normal line-clamp-3 leading-relaxed max-w-xl">
                {heroShow.overview}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href={`/web-series/${heroShow.id}`}>
                  <Button
                    size="lg"
                    className="h-12 px-7 rounded-lg bg-white text-black hover:bg-white/90 font-black text-sm gap-2.5 shadow-lg hover:scale-105 transition-all"
                  >
                    <Play className="h-4 w-4 fill-black" />
                    Explore Series
                  </Button>
                </Link>
                <Link href={`/web-series/${heroShow.id}`}>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-12 px-6 rounded-lg bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 font-bold text-sm gap-2 hover:scale-105 transition-all"
                  >
                    <Info className="h-4 w-4" />
                    Series Info
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Categories, Filters & Paginated Catalog */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-16 -mt-8 sm:-mt-12 relative z-30 space-y-8">
        <SeriesCatalog
          initialLists={{
            trending,
            popular,
            top_rated: top,
            airing,
          }}
          genres={genresData?.genres ?? []}
        />
      </div>
    </div>
  );
};

export default WebSeriesHomepage;
