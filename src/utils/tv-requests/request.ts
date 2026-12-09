"use server";

import {
  TrendingPopularTopAiringTV,
  TVSearch,
  TVCredits,
  TVImages,
  TVInfo,
  TVSeasonInfo,
  TVEpisodeInfo,
  TMDBGenreListResponse,
  TMDBVideosResponse,
  DiscoverFilters,
} from "../types";
import { cachedTmdbFetch, CACHE_TIER } from "../http";

const TV_LIST_TYPES = new Set(["airing_today", "top_rated", "popular"]);
const TIME_WINDOWS = new Set(["day", "week"]);
const TV_SORT_OPTIONS = new Set([
  "popularity.desc",
  "vote_average.desc",
  "first_air_date.desc",
  "vote_count.desc",
]);

const isPositiveInt = (value: number) =>
  Number.isInteger(value) && value > 0;
const sanitizePage = (page?: number) =>
  page && Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1;

const requestTmdb = async <T>(
  endpoint: string,
  queryParams: Record<string, string | number> = {},
  context: string,
  revalidate: number = CACHE_TIER.METADATA,
) => {
  return cachedTmdbFetch<T>(endpoint, queryParams, revalidate, context);
};

export const TopPopularAiringTV = async ({
  type = "popular",
  page = 1,
}: {
  type: "airing_today" | "top_rated" | "popular";
  page?: number;
}) => {
  if (!TV_LIST_TYPES.has(type)) {
    throw new Error("Invalid TV list type provided");
  }

  const safePage = sanitizePage(page);

  return await requestTmdb<TrendingPopularTopAiringTV>(
    `tv/${type}`,
    { page: safePage },
    `tmdb:tv:${type}:p${safePage}`,
    CACHE_TIER.SHORT,
  );
};

export const InfoImagesCreditsTV = async ({
  type,
  id,
}: {
  type: "info" | "images" | "credits";
  id: number;
}) => {
  const urlMap: Record<string, string> = {
    info: `tv/${id}`,
    images: `tv/${id}/images`,
    credits: `tv/${id}/credits`,
  };

  const url = urlMap[type];

  if (!url || !isPositiveInt(id)) {
    throw new Error("Invalid type provided");
  }

  const isInfo = type === "info";

  const response = await requestTmdb<TVCredits | TVImages | TVInfo>(
    url,
    {},
    `tmdb:tv:${id}:${type}`,
    isInfo ? CACHE_TIER.METADATA : CACHE_TIER.LONG,
  );

  switch (type) {
    case "credits":
      return response as TVCredits;
    case "images":
      return response as TVImages;
    case "info":
    default:
      return response as TVInfo;
  }
};

export const SearchTV = async ({ title }: { title: string }) => {
  return await requestTmdb<TVSearch>(
    "search/tv",
    { query: title },
    "tmdb:tv:search",
    CACHE_TIER.SHORT,
  );
};

export const TrendingTV = async ({
  time_window = "day",
  page = 1,
}: {
  time_window: "day" | "week";
  page?: number;
}) => {
  if (!TIME_WINDOWS.has(time_window)) {
    throw new Error("Invalid time window provided");
  }

  const safePage = sanitizePage(page);

  return await requestTmdb<TrendingPopularTopAiringTV>(
    `trending/tv/${time_window}`,
    { page: safePage },
    `tmdb:tv:trending:${time_window}:p${safePage}`,
    CACHE_TIER.SHORT,
  );
};

export const TVGenres = async () => {
  try {
    return await requestTmdb<TMDBGenreListResponse>(
      "genre/tv/list",
      {},
      "tmdb:tv:genres",
      CACHE_TIER.LONG,
    );
  } catch {
    return { genres: [] };
  }
};

export const DiscoverTV = async (
  filters: DiscoverFilters = {},
): Promise<TrendingPopularTopAiringTV | undefined> => {
  const params: Record<string, string | number> = {
    page: sanitizePage(filters.page),
    sort_by:
      filters.sortBy && TV_SORT_OPTIONS.has(filters.sortBy)
        ? filters.sortBy
        : "popularity.desc",
  };

  if (filters.genreId && Number.isInteger(filters.genreId) && filters.genreId > 0) {
    params.with_genres = filters.genreId;
  }
  if (
    filters.year &&
    Number.isInteger(filters.year) &&
    filters.year >= 1900 &&
    filters.year <= 2100
  ) {
    params.first_air_date_year = filters.year;
  }
  if (filters.language && /^[a-z]{2}$/.test(filters.language)) {
    params.with_original_language = filters.language;
  }
  if (params.sort_by === "vote_average.desc") {
    params["vote_count.gte"] = 50;
  }

  try {
    return await requestTmdb<TrendingPopularTopAiringTV>(
      "discover/tv",
      params,
      "tmdb:tv:discover",
      CACHE_TIER.SHORT,
    );
  } catch {
    return undefined;
  }
};

export const TVRecommendations = async (
  id: number,
): Promise<TrendingPopularTopAiringTV | undefined> => {
  if (!isPositiveInt(id)) return undefined;

  try {
    return await requestTmdb<TrendingPopularTopAiringTV>(
      `tv/${id}/recommendations`,
      {},
      `tmdb:tv:${id}:recommendations`,
      CACHE_TIER.SHORT,
    );
  } catch {
    return undefined;
  }
};

export const TVVideos = async (
  id: number,
): Promise<TMDBVideosResponse | undefined> => {
  if (!isPositiveInt(id)) return undefined;

  try {
    return await requestTmdb<TMDBVideosResponse>(
      `tv/${id}/videos`,
      {},
      `tmdb:tv:${id}:videos`,
      CACHE_TIER.METADATA,
    );
  } catch {
    return undefined;
  }
};

export const SeasonInfo = async ({
  id,
  season,
}: {
  id: number;
  season: number;
}) => {
  if (!isPositiveInt(id) || !isPositiveInt(season)) {
    throw new Error("Invalid season parameters provided");
  }

  return await requestTmdb<TVSeasonInfo>(
    `tv/${id}/season/${season}`,
    {},
    `tmdb:tv:${id}:season:${season}`,
    CACHE_TIER.LONG,
  );
};

export const EpisodeInfo = async ({
  id,
  season,
  episode,
}: {
  id: string;
  season: string;
  episode: string;
}) => {
  if (!/^\d+$/.test(id) || !/^\d+$/.test(season) || !/^\d+$/.test(episode)) {
    throw new Error("Invalid episode parameters provided");
  }

  return await requestTmdb<TVEpisodeInfo>(
    `tv/${id}/season/${season}/episode/${episode}`,
    {},
    `tmdb:tv:${id}:s${season}e${episode}`,
    CACHE_TIER.LONG,
  );
};
