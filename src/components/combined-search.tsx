import MoviesSearch from "./movies-ui/movie-search-formatter";
import SeriesSearchFormatter from "./web-ui/search-cards";
import PersonSearchCards from "./person-search-cards";
import type {
  MoviesHomepageResults,
  TVSearch,
  PersonSearchResponse,
} from "@/utils/types";

const CombinedSearch = ({
  moviesData,
  tvData,
  personData,
}: {
  moviesData: MoviesHomepageResults | undefined;
  tvData: TVSearch | undefined;
  personData?: PersonSearchResponse | undefined;
}) => {
  const hasMovies = Boolean(moviesData?.results && moviesData.results.length > 0);
  const hasSeries = Boolean(tvData?.results && tvData.results.length > 0);
  const hasPeople = Boolean(personData?.results && personData.results.length > 0);

  if (!hasMovies && !hasSeries && !hasPeople) {
    return (
      <div className="py-12 text-center text-sm text-[#94A3B8]">
        No matching movies, series, or actors found.
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-2">
      {hasPeople && (
        <div>
          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-amber-400 flex items-center gap-2 mb-3">
            <span className="w-1 h-3.5 bg-amber-400 rounded-full" />
            Actors & Creators
          </h3>
          <PersonSearchCards data={personData} />
        </div>
      )}

      {(hasMovies || hasSeries) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-2 mb-3">
              <span className="w-1 h-3.5 bg-primary rounded-full" />
              Movies
            </h3>
            <MoviesSearch data={moviesData} />
          </div>
          <div>
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-[#00A8E1] flex items-center gap-2 mb-3">
              <span className="w-1 h-3.5 bg-[#00A8E1] rounded-full" />
              TV Series
            </h3>
            <SeriesSearchFormatter data={tvData ?? null} />
          </div>
        </div>
      )}
    </div>
  );
};

export default CombinedSearch;
