"use server";

import {
  MoviesHomepageResults,
  MovieInfoType,
  TVCredits,
  TVImages,
  TMDBGenreListResponse,
  TMDBVideosResponse,
  PersonSearchResponse,
  DiscoverFilters,
} from "../types";
import { cachedTmdbFetch, CACHE_TIER } from "../http";

const EMPTY_CREDITS: TVCredits = { cast: [], crew: [], id: 0 };
const EMPTY_IMAGES: TVImages = { backdrops: [], logos: [], posters: [], id: 0 };

const MOVIE_LIST_TYPES = new Set([
  "popular",
  "top_rated",
  "now_playing",
  "upcoming",
]);
const TIME_WINDOWS = new Set(["day", "week"]);
const MOVIE_SORT_OPTIONS = new Set([
  "popularity.desc",
  "vote_average.desc",
  "primary_release_date.desc",
  "vote_count.desc",
]);

const isNumericId = (id: string) => /^\d+$/.test(id);
const sanitizePage = (page?: number) =>
  page && Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1;

const tmdbRequest = async <T>(
  endpoint: string,
  queryParams: Record<string, string | number> = {},
  context: string,
  revalidate: number = CACHE_TIER.METADATA,
) => {
  return cachedTmdbFetch<T>(endpoint, queryParams, revalidate, context);
};

export async function MoviesDiscover(
  type: string,
  timeWindow: "day" | "week" = "day",
  page: number = 1,
) {
  let endpoint: string;
  if (type === "trending") {
    if (!TIME_WINDOWS.has(timeWindow)) return undefined;
    endpoint = `trending/movie/${timeWindow}`;
  } else if (MOVIE_LIST_TYPES.has(type)) {
    endpoint = `movie/${type}`;
  } else {
    return undefined;
  }

  const safePage = sanitizePage(page);

  try {
    return await tmdbRequest<MoviesHomepageResults>(
      endpoint,
      { page: safePage },
      `tmdb:movies:${type}:p${safePage}`,
      CACHE_TIER.SHORT,
    );
  } catch (error) {
    return undefined;
  }
}

export async function MovieGenres() {
  try {
    return await tmdbRequest<TMDBGenreListResponse>(
      "genre/movie/list",
      {},
      "tmdb:movies:genres",
      CACHE_TIER.LONG,
    );
  } catch {
    return { genres: [] };
  }
}

export async function DiscoverMovies(
  filters: DiscoverFilters = {},
): Promise<MoviesHomepageResults | undefined> {
  const params: Record<string, string | number> = {
    page: sanitizePage(filters.page),
    sort_by:
      filters.sortBy && MOVIE_SORT_OPTIONS.has(filters.sortBy)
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
    params.primary_release_year = filters.year;
  }
  if (filters.language && /^[a-z]{2}$/.test(filters.language)) {
    params.with_original_language = filters.language;
  }
  if (params.sort_by === "vote_average.desc") {
    params["vote_count.gte"] = 50;
  }

  try {
    return await tmdbRequest<MoviesHomepageResults>(
      "discover/movie",
      params,
      `tmdb:movies:discover`,
      CACHE_TIER.SHORT,
    );
  } catch {
    return undefined;
  }
}

export async function MovieVideos(
  id: string,
): Promise<TMDBVideosResponse | undefined> {
  if (!isNumericId(id)) return undefined;

  try {
    return await tmdbRequest<TMDBVideosResponse>(
      `movie/${id}/videos`,
      {},
      `tmdb:movie:${id}:videos`,
      CACHE_TIER.METADATA,
    );
  } catch {
    return undefined;
  }
}

export async function SearchPerson(
  query: string,
): Promise<PersonSearchResponse | undefined> {
  if (!query.trim()) return undefined;

  try {
    return await tmdbRequest<PersonSearchResponse>(
      "search/person",
      { query },
      "tmdb:person:search",
      CACHE_TIER.SHORT,
    );
  } catch {
    return undefined;
  }
}

export async function MoviesSearchRequest(query: string) {
  try {
    return await tmdbRequest<MoviesHomepageResults>(
      "search/movie",
      { query },
      "tmdb:movies:search",
      CACHE_TIER.SHORT,
    );
  } catch (error) {
    return undefined;
  }
}

export async function MovieInfo(
  id: string,
): Promise<MovieInfoType | undefined> {
  if (!isNumericId(id)) return undefined;

  try {
    return await tmdbRequest<MovieInfoType>(
      `movie/${id}`,
      {},
      `tmdb:movie:${id}:info`,
      CACHE_TIER.METADATA,
    );
  } catch (error) {
    return undefined;
  }
}

export async function MovieRecommendations(
  id: string,
): Promise<MoviesHomepageResults | undefined> {
  if (!isNumericId(id)) return undefined;

  try {
    return await tmdbRequest<MoviesHomepageResults>(
      `movie/${id}/recommendations`,
      {},
      `tmdb:movie:${id}:recommendations`,
      CACHE_TIER.SHORT,
    );
  } catch (error) {
    return undefined;
  }
}

export async function MovieCredits({
  id,
  type = "credits",
}: {
  id: string;
  type: "credits" | "images";
}) {
  if (!isNumericId(id)) {
    return type === "credits" ? EMPTY_CREDITS : EMPTY_IMAGES;
  }

  try {
    if (type === "credits") {
      return await tmdbRequest<TVCredits>(
        `movie/${id}/credits`,
        {},
        `tmdb:movie:${id}:credits`,
        CACHE_TIER.LONG,
      );
    }

    return await tmdbRequest<TVImages>(
      `movie/${id}/images`,
      {},
      `tmdb:movie:${id}:images`,
      CACHE_TIER.LONG,
    );
  } catch (error) {
    return type === "credits" ? EMPTY_CREDITS : EMPTY_IMAGES;
  }
}
