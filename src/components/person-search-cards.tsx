import Image from "next/image";
import Link from "next/link";
import { User, Film, Tv } from "lucide-react";
import { PersonSearchResponse } from "@/utils/types";
import { tmdbImageUrl } from "@/lib/tmdb-image";

const PersonSearchCards = ({
  data,
}: {
  data: PersonSearchResponse | undefined;
}) => {
  const people = data?.results?.slice(0, 6) ?? [];

  if (people.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {people.map((person) => {
        const knownFor = (person.known_for ?? []).filter(
          (k) => k.id && (k.media_type === "movie" || k.media_type === "tv"),
        );

        return (
          <div
            key={person.id}
            className="flex items-start gap-3 bg-[#12151F] border border-white/[0.08] rounded-lg p-2.5"
          >
            <div className="relative h-14 w-14 shrink-0 rounded-full overflow-hidden bg-black border border-white/10 flex items-center justify-center">
              {person.profile_path ? (
                <Image
                  src={tmdbImageUrl(person.profile_path, "w185")}
                  fill
                  alt={person.name}
                  className="object-cover"
                />
              ) : (
                <User className="h-6 w-6 text-[#94A3B8]/50" />
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-bold text-white truncate">
                  {person.name}
                </p>
                {person.known_for_department && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8] bg-white/5 px-1.5 py-0.5 rounded shrink-0">
                    {person.known_for_department}
                  </span>
                )}
              </div>

              {knownFor.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {knownFor.slice(0, 3).map((kf) => {
                    const label = kf.title || kf.name || "Title";
                    const href =
                      kf.media_type === "tv"
                        ? `/web-series/${kf.id}`
                        : `/movies/${kf.id}`;
                    return (
                      <Link
                        key={`${kf.media_type}-${kf.id}`}
                        href={href}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-300 hover:text-white bg-white/[0.06] hover:bg-primary/20 border border-white/10 hover:border-primary/40 px-2 py-0.5 rounded transition-colors max-w-[160px]"
                      >
                        {kf.media_type === "tv" ? (
                          <Tv className="h-2.5 w-2.5 text-[#00A8E1] shrink-0" />
                        ) : (
                          <Film className="h-2.5 w-2.5 text-primary shrink-0" />
                        )}
                        <span className="truncate">{label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PersonSearchCards;
