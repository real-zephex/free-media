"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Loader2, SlidersHorizontal, RotateCcw, Film } from "lucide-react";
import { MovieCard, MovieCardSkeleton } from "./movie-card";
import { MoviesDiscover, DiscoverMovies } from "@/utils/movie-requests/request";
import { clientFetch } from "@/utils/client-cache";
import type { Genre, MoviesHomepageResults } from "@/utils/types";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type PresetCategory = "popular" | "trending" | "top_rated" | "now_playing";

const CATEGORIES: { title: string; type: PresetCategory }[] = [
  { title: "Popular", type: "popular" },
  { title: "Trending", type: "trending" },
  { title: "Top Rated", type: "top_rated" },
  { title: "Now Playing", type: "now_playing" },
];

const LANGUAGES = [
  { label: "All Languages", value: "all" },
  { label: "English", value: "en" },
  { label: "Korean", value: "ko" },
  { label: "Japanese", value: "ja" },
  { label: "Hindi", value: "hi" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "Chinese", value: "zh" },
  { label: "German", value: "de" },
];

const SORT_OPTIONS = [
  { label: "Most Popular", value: "popularity.desc" },
  { label: "Highest Rated", value: "vote_average.desc" },
  { label: "Newest Releases", value: "primary_release_date.desc" },
  { label: "Most Voted", value: "vote_count.desc" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 37 }, (_, i) => CURRENT_YEAR - i);

interface MoviesCatalogProps {
  initialLists: Record<PresetCategory, MoviesHomepageResults | undefined>;
  genres: Genre[];
}

export default function MoviesCatalog({
  initialLists,
  genres,
}: MoviesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<PresetCategory>("popular");
  const [genreId, setGenreId] = useState<number | undefined>(undefined);
  const [year, setYear] = useState<string>("all");
  const [language, setLanguage] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("popularity.desc");

  const isFiltered =
    genreId !== undefined ||
    year !== "all" ||
    language !== "all" ||
    sortBy !== "popularity.desc";

  const initialPopular = initialLists.popular;
  const [items, setItems] = useState(initialPopular?.results ?? []);
  const [page, setPage] = useState(initialPopular?.page ?? 1);
  const [totalPages, setTotalPages] = useState(initialPopular?.total_pages ?? 1);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const requestSeqRef = useRef(0);

  const loadDiscover = useCallback(
    async (nextPage: number, append: boolean) => {
      const seq = ++requestSeqRef.current;
      if (append) setIsLoadingMore(true);
      else setIsLoading(true);

      const yearNum = year !== "all" ? Number(year) : undefined;
      const langVal = language !== "all" ? language : undefined;
      const cacheKey = `discover:movie:g=${genreId ?? "all"}:y=${year}:l=${language}:s=${sortBy}:p=${nextPage}`;

      try {
        const res = await clientFetch(cacheKey, () =>
          DiscoverMovies({
            genreId,
            year: yearNum,
            language: langVal,
            sortBy,
            page: nextPage,
          }),
        );
        if (seq !== requestSeqRef.current || !res) return;

        setPage(res.page ?? nextPage);
        setTotalPages(res.total_pages ?? nextPage);
        setItems((prev) => {
          if (!append) return res.results ?? [];
          const seen = new Set(prev.map((m) => m.id));
          return [...prev, ...(res.results ?? []).filter((m) => !seen.has(m.id))];
        });
      } finally {
        if (seq === requestSeqRef.current) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [genreId, year, language, sortBy],
  );

  useEffect(() => {
    if (!isFiltered) {
      const preset = initialLists[activeCategory];
      setItems(preset?.results ?? []);
      setPage(preset?.page ?? 1);
      setTotalPages(preset?.total_pages ?? 1);
      setIsLoading(false);
      return;
    }

    loadDiscover(1, false);
  }, [isFiltered, activeCategory, initialLists, loadDiscover]);

  const handleCategorySelect = (cat: PresetCategory) => {
    setActiveCategory(cat);
    setGenreId(undefined);
    setYear("all");
    setLanguage("all");
    setSortBy("popularity.desc");
  };

  const handleResetFilters = () => {
    setGenreId(undefined);
    setYear("all");
    setLanguage("all");
    setSortBy("popularity.desc");
  };

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    if (nextPage > totalPages || isLoadingMore) return;

    if (isFiltered) {
      await loadDiscover(nextPage, true);
      return;
    }

    const seq = ++requestSeqRef.current;
    setIsLoadingMore(true);
    try {
      const res = await clientFetch(
        `preset:movie:${activeCategory}:p=${nextPage}`,
        () => MoviesDiscover(activeCategory, "day", nextPage),
      );
      if (seq !== requestSeqRef.current || !res) return;

      setPage(res.page ?? nextPage);
      setTotalPages(res.total_pages ?? nextPage);
      setItems((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        return [...prev, ...(res.results ?? []).filter((m) => !seen.has(m.id))];
      });
    } finally {
      if (seq === requestSeqRef.current) {
        setIsLoadingMore(false);
      }
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Header & Category Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <span className="w-1.5 h-6 bg-primary rounded-full" />
          <h2 className="text-2xl md:text-3xl font-display font-black tracking-tight text-white">
            Explore Movies
          </h2>
          {isFiltered && (
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">
              Filtered
            </span>
          )}
        </div>

        <div className="bg-[#12151F] border border-white/10 p-1 rounded-lg flex items-center gap-1 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const isActive = !isFiltered && activeCategory === cat.type;
            return (
              <button
                key={cat.type}
                type="button"
                onClick={() => handleCategorySelect(cat.type)}
                className={cn(
                  "rounded-md px-4 py-2 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap",
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "text-[#94A3B8] hover:text-white",
                )}
              >
                {cat.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#12151F]/80 border border-white/[0.08] rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
            <span>Discover & Filter</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Year */}
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-[130px] h-9 bg-[#090A10] border-white/10 text-white text-xs font-semibold rounded-lg">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent className="bg-[#12151F] border-white/10 text-white max-h-72">
                <SelectItem value="all" className="text-xs font-semibold cursor-pointer">
                  All Years
                </SelectItem>
                {YEARS.map((y) => (
                  <SelectItem
                    key={y}
                    value={String(y)}
                    className="text-xs font-semibold cursor-pointer"
                  >
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Language */}
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-[145px] h-9 bg-[#090A10] border-white/10 text-white text-xs font-semibold rounded-lg">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent className="bg-[#12151F] border-white/10 text-white">
                {LANGUAGES.map((lang) => (
                  <SelectItem
                    key={lang.value}
                    value={lang.value}
                    className="text-xs font-semibold cursor-pointer"
                  >
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[165px] h-9 bg-[#090A10] border-white/10 text-white text-xs font-semibold rounded-lg">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent className="bg-[#12151F] border-white/10 text-white">
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs font-semibold cursor-pointer"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {isFiltered && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-9 px-3 text-xs font-bold text-[#94A3B8] hover:text-white hover:bg-white/10 gap-1.5 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Genre Chips */}
        {genres.length > 0 && (
          <ScrollArea type="always" className="w-full pb-3">
            <div className="flex items-center gap-2 w-max">
              <button
                type="button"
                onClick={() => setGenreId(undefined)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer",
                  genreId === undefined
                    ? "bg-primary border-primary text-white"
                    : "bg-[#090A10] border-white/10 text-[#94A3B8] hover:text-white hover:border-white/25",
                )}
              >
                All Genres
              </button>
              {genres.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGenreId(genreId === g.id ? undefined : g.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer",
                    genreId === g.id
                      ? "bg-primary border-primary text-white shadow-sm shadow-primary/30"
                      : "bg-[#090A10] border-white/10 text-[#94A3B8] hover:text-white hover:border-white/25",
                  )}
                >
                  {g.name}
                </button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        )}
      </div>

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
          {Array.from({ length: 18 }).map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-white/10 rounded-xl bg-[#12151F]/40 space-y-3">
          <Film className="h-10 w-10 mx-auto text-[#94A3B8]/40" />
          <p className="text-white text-base font-bold">
            No movies match these filters
          </p>
          <p className="text-xs text-[#94A3B8]">
            Try broadening your genre, year, or language selection.
          </p>
          {isFiltered && (
            <Button
              type="button"
              size="sm"
              onClick={handleResetFilters}
              className="mt-2 bg-primary hover:bg-primary/90 text-white font-bold text-xs cursor-pointer"
            >
              Reset Filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
            {items.map((item, index) => (
              <MovieCard key={item.id} movie={item} index={index % 20} />
            ))}
          </div>

          {page < totalPages && (
            <div className="flex flex-col items-center gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="h-10 px-8 rounded-lg bg-[#12151F] border-white/15 text-white hover:bg-white/10 font-bold text-xs uppercase tracking-wider gap-2 cursor-pointer"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    Loading More...
                  </>
                ) : (
                  <>Load More Movies (Page {page} of {Math.min(totalPages, 500)})</>
                )}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
