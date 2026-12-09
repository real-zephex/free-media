export const dynamic = "force-dynamic";

import React from "react";
import MoviesCatalog from "@/components/movies-ui/movies-catalog";
import { Metadata } from "next";
import { MoviesDiscover, MovieGenres } from "@/utils/movie-requests/request";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Play, Info, Star, Flame } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { tmdbImageUrl } from "@/lib/tmdb-image";

export const metadata: Metadata = {
  title: "Movies",
  description:
    "Explore trending blockbusters, top-rated cinema, and new movie releases on Dramaflix.",
  alternates: {
    canonical: "/movies",
  },
  openGraph: {
    title: "Movies | Dramaflix",
    description:
      "Explore trending blockbusters, top-rated cinema, and new movie releases on Dramaflix.",
    url: "https://fm.zephex.in/movies",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Movies | Dramaflix",
    description:
      "Explore trending blockbusters, top-rated cinema, and new movie releases on Dramaflix.",
  },
};

const MovieHomepage = async () => {
  const [trendingData, popularData, topRatedData, nowPlayingData, genresData] =
    await Promise.all([
      MoviesDiscover("trending", "week"),
      MoviesDiscover("popular"),
      MoviesDiscover("top_rated"),
      MoviesDiscover("now_playing"),
      MovieGenres(),
    ]);

  const heroMovie = trendingData?.results?.[0];

  return (
    <div className="min-h-screen pb-24 overflow-x-hidden bg-background text-foreground">
      {/* 1. Cinematic Billboard Spotlight */}
      {heroMovie && (
        <section className="relative w-full h-[70vh] md:h-[85vh] overflow-hidden flex items-end">
          <Image
            src={tmdbImageUrl(heroMovie.backdrop_path || heroMovie.poster_path)}
            alt={heroMovie.title}
            fill
            className="object-cover object-center brightness-75 transition-transform duration-1000"
            priority
          />
          {/* Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#090A10] via-[#090A10]/50 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090A10] via-[#090A10]/70 to-transparent z-10 w-full md:w-3/4" />
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#090A10]/80 to-transparent z-10" />

          {/* Billboard Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-16 pb-16 md:pb-24 relative z-20 w-full">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 bg-primary/20 backdrop-blur-md border border-primary/40 px-3 py-1 rounded-md text-white text-xs font-black uppercase tracking-wider">
                <Flame className="h-3.5 w-3.5 text-primary" />
                #1 MOVIE THIS WEEK
              </div>

              <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-black tracking-tight text-white leading-none drop-shadow-2xl">
                {heroMovie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-semibold text-[#94A3B8]">
                <span className="flex items-center gap-1 text-[#F59E0B] font-bold bg-[#F59E0B]/10 px-2 py-0.5 rounded border border-[#F59E0B]/20">
                  <Star className="h-3.5 w-3.5 fill-[#F59E0B]" />
                  {heroMovie.vote_average.toFixed(1)}
                </span>
                <span>{heroMovie.release_date?.split("-")[0]}</span>
                <Badge variant="outline" className="text-[10px] font-bold border-white/20 text-white px-1.5 py-0">
                  4K ULTRA HD
                </Badge>
              </div>

              <p className="text-sm sm:text-base text-slate-300 font-normal line-clamp-3 leading-relaxed max-w-xl">
                {heroMovie.overview}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href={`/movies/${heroMovie.id}`}>
                  <Button
                    size="lg"
                    className="h-12 px-7 rounded-lg bg-white text-black hover:bg-white/90 font-black text-sm gap-2.5 shadow-lg hover:scale-105 transition-all"
                  >
                    <Play className="h-4 w-4 fill-black" />
                    Play Now
                  </Button>
                </Link>
                <Link href={`/movies/${heroMovie.id}`}>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-12 px-6 rounded-lg bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 font-bold text-sm gap-2 hover:scale-105 transition-all"
                  >
                    <Info className="h-4 w-4" />
                    More Info
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Categories, Filters & Paginated Catalog */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-16 -mt-8 sm:-mt-12 relative z-30 space-y-8">
        <MoviesCatalog
          initialLists={{
            popular: popularData,
            trending: trendingData,
            top_rated: topRatedData,
            now_playing: nowPlayingData,
          }}
          genres={genresData?.genres ?? []}
        />
      </div>
    </div>
  );
};

export default MovieHomepage;
