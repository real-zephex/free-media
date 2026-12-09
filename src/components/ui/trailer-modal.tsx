"use client";

import React, { useState, useMemo } from "react";
import { Play, Video, Loader2, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { TMDBVideo } from "@/utils/types";
import { MovieVideos } from "@/utils/movie-requests/request";
import { TVVideos } from "@/utils/tv-requests/request";
import { clientFetch } from "@/utils/client-cache";
import { cn } from "@/lib/utils";

const TYPE_PRIORITY: Record<string, number> = {
  Trailer: 0,
  Teaser: 1,
  Clip: 2,
  Featurette: 3,
};

export function sortYouTubeVideos(videos?: TMDBVideo[] | null): TMDBVideo[] {
  if (!videos || videos.length === 0) return [];
  return videos
    .filter((v) => v.site === "YouTube" && Boolean(v.key))
    .sort((a, b) => {
      if (a.official !== b.official) return a.official ? -1 : 1;
      const pa = TYPE_PRIORITY[a.type] ?? 99;
      const pb = TYPE_PRIORITY[b.type] ?? 99;
      return pa - pb;
    });
}

interface TrailerButtonProps {
  title: string;
  videos?: TMDBVideo[];
  mediaId?: string | number;
  mediaType?: "movie" | "tv";
  className?: string;
  variant?: "hero" | "compact";
}

export function TrailerButton({
  title,
  videos: initialVideos,
  mediaId,
  mediaType,
  className,
  variant = "hero",
}: TrailerButtonProps) {
  const [open, setOpen] = useState(false);
  const [fetchedVideos, setFetchedVideos] = useState<TMDBVideo[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const sortedVideos = useMemo(
    () => sortYouTubeVideos(initialVideos ?? fetchedVideos),
    [initialVideos, fetchedVideos],
  );

  // When pre-fetched videos are provided and none are YouTube trailers, hide button
  if (initialVideos !== undefined && sortedVideos.length === 0) {
    return null;
  }

  const handleOpen = async () => {
    setActiveIdx(0);
    setOpen(true);

    if (initialVideos === undefined && fetchedVideos === null && mediaId && mediaType) {
      setIsLoading(true);
      try {
        const res =
          mediaType === "movie"
            ? await clientFetch(`videos:movie:${mediaId}`, () =>
                MovieVideos(String(mediaId)),
              )
            : await clientFetch(`videos:tv:${mediaId}`, () =>
                TVVideos(Number(mediaId)),
              );
        setFetchedVideos(res?.results ?? []);
      } catch {
        setFetchedVideos([]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const activeVideo = sortedVideos[activeIdx] ?? sortedVideos[0];

  return (
    <>
      <Button
        type="button"
        onClick={handleOpen}
        variant="secondary"
        size={variant === "hero" ? "default" : "sm"}
        className={cn(
          "bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 font-bold gap-2 cursor-pointer transition-all hover:scale-105",
          variant === "hero" ? "h-10 px-5 rounded-lg text-xs uppercase tracking-wider" : "h-8 px-3 rounded-md text-xs",
          className,
        )}
      >
        <Play className="h-3.5 w-3.5 fill-primary text-primary" />
        <span>Watch Trailer</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl p-0 gap-0 overflow-hidden bg-[#090A10] border-white/15 text-white rounded-xl shadow-2xl">
          <DialogTitle className="sr-only">{title} Trailer</DialogTitle>
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4 pr-12">
            <div className="flex items-center gap-2 min-w-0">
              <Video className="h-4 w-4 text-primary shrink-0" />
              <span className="font-display font-bold text-sm truncate">
                {title} — {activeVideo?.name || "Trailer"}
              </span>
            </div>
            {activeVideo?.type && (
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-primary/20 text-primary border border-primary/30 shrink-0">
                {activeVideo.type}
              </span>
            )}
          </div>

          <div className="relative aspect-video w-full bg-black">
            {isLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#94A3B8]">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="text-xs font-medium">Loading trailer...</span>
              </div>
            ) : activeVideo ? (
              <iframe
                key={activeVideo.key}
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.key}?autoplay=1&rel=0`}
                title={activeVideo.name || `${title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#94A3B8]">
                <Film className="h-8 w-8 opacity-40" />
                <span className="text-xs font-medium">No trailer available for this title.</span>
              </div>
            )}
          </div>

          {sortedVideos.length > 1 && (
            <div className="min-w-0 px-4 pt-3 pb-1 bg-[#12151F] border-t border-white/10">
              <ScrollArea type="always" className="w-full pb-3">
                <div className="flex items-center gap-2 w-max">
                  {sortedVideos.slice(0, 6).map((vid, idx) => (
                    <button
                      key={vid.id || vid.key}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={cn(
                        "px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer",
                        idx === activeIdx
                          ? "bg-primary border-primary text-white"
                          : "bg-white/5 border-white/10 text-[#94A3B8] hover:text-white hover:bg-white/10",
                      )}
                    >
                      {vid.type}: {vid.name.length > 28 ? `${vid.name.slice(0, 28)}…` : vid.name}
                    </button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
