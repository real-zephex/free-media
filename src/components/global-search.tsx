"use client";

import { useState, useCallback, useEffect, useRef, ReactNode } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { Search as SearchIcon, Loader2, Sparkles, Clock, X } from "lucide-react";

import { MoviesSearchRequest, SearchPerson } from "@/utils/movie-requests/request";
import { SearchTV } from "@/utils/tv-requests/request";
import CombinedSearch from "./combined-search";
import { clientFetch } from "@/utils/client-cache";

import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

const RECENT_SEARCHES_KEY = "recentSearches";
const MAX_RECENT = 6;

function readRecentSearches(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeRecentSearches(items: string[]) {
  try {
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

const Search = () => {
  const [title, setTitle] = useState<string>("");
  const [format, setFormat] = useState<ReactNode>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      setRecentSearches(readRecentSearches());
    }
  }, [isOpen]);

  const saveRecentSearch = useCallback((query: string) => {
    const normalized = query.trim();
    if (normalized.length < 2) return;
    setRecentSearches((prev) => {
      const next = [
        normalized,
        ...prev.filter((q) => q.toLowerCase() !== normalized.toLowerCase()),
      ].slice(0, MAX_RECENT);
      writeRecentSearches(next);
      return next;
    });
  }, []);

  const executeSearch = useCallback(
    async (query: string, persistRecent: boolean = false) => {
      const trimmed = query.trim();
      if (!trimmed) {
        setFormat(null);
        setIsLoading(false);
        return;
      }

      const currentReqId = ++requestIdRef.current;
      setIsLoading(true);
      if (persistRecent) {
        saveRecentSearch(trimmed);
      }

      try {
        const keyBase = trimmed.toLowerCase();
        const [moviesData, tvData, personData] = await Promise.all([
          clientFetch(`search:movies:${keyBase}`, () =>
            MoviesSearchRequest(trimmed),
          ),
          clientFetch(`search:tv:${keyBase}`, () =>
            SearchTV({ title: trimmed }),
          ),
          clientFetch(`search:person:${keyBase}`, () =>
            SearchPerson(trimmed),
          ),
        ]);

        if (currentReqId !== requestIdRef.current) return;

        setFormat(
          <CombinedSearch
            moviesData={moviesData}
            tvData={tvData}
            personData={personData}
          />,
        );
      } catch (error) {
        if (currentReqId !== requestIdRef.current) return;
        console.error("Search failed:", error);
        setFormat(
          <div className="p-4 text-center text-red-400 text-xs">
            Search failed. Please try again.
          </div>,
        );
      } finally {
        if (currentReqId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [saveRecentSearch],
  );

  // Debounced live search as user types
  useEffect(() => {
    if (!isOpen) return;
    const trimmed = title.trim();

    if (!trimmed) {
      requestIdRef.current++;
      setFormat(null);
      setIsLoading(false);
      return;
    }

    if (trimmed.length < 2) return;

    const timer = setTimeout(() => {
      executeSearch(trimmed, false);
    }, 350);

    return () => clearTimeout(timer);
  }, [title, isOpen, executeSearch]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && title.trim()) {
      executeSearch(title, true);
    }
  };

  const handleRemoveRecent = (e: React.MouseEvent, q: string) => {
    e.stopPropagation();
    const next = recentSearches.filter((item) => item !== q);
    setRecentSearches(next);
    writeRecentSearches(next);
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
    writeRecentSearches([]);
  };

  useHotkeys(["ctrl+k", "meta+k"], (event) => {
    event.preventDefault();
    setIsOpen(true);
  });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button
          className="relative h-9 px-3 rounded-md bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-[#94A3B8] hover:text-white transition-all flex items-center gap-2.5 cursor-pointer text-xs font-semibold"
          onClick={() => setIsOpen(true)}
        >
          <SearchIcon className="h-3.5 w-3.5 text-white/70" />
          <span className="hidden sm:inline-flex">Search catalog...</span>
          <kbd className="pointer-events-none hidden sm:flex h-4 select-none items-center gap-0.5 rounded bg-white/10 px-1.5 font-mono text-[9px] text-[#94A3B8]">
            ⌘K
          </kbd>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl p-0 gap-0 overflow-hidden bg-[#090A10]/95 backdrop-blur-2xl border-white/15 shadow-2xl rounded-xl text-white">
        <div className="p-5 md:p-6 space-y-4">
          <div className="relative flex items-center gap-3 bg-[#12151F] border border-white/15 rounded-lg px-4 py-2.5 focus-within:border-primary/60 transition-colors">
            <SearchIcon className="h-4 w-4 text-[#94A3B8]" />
            <Input
              className="flex-1 border-none bg-transparent shadow-none focus-visible:ring-0 text-sm md:text-base h-auto p-0 font-sans font-medium text-white placeholder:text-[#94A3B8]/60"
              placeholder="Search movies, TV shows, actors..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            {title && (
              <button
                type="button"
                onClick={() => setTitle("")}
                aria-label="Clear search"
                className="text-[#94A3B8] hover:text-white p-1 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <Button
              size="sm"
              className="h-8 rounded-md font-bold text-xs px-4 bg-primary hover:bg-primary/90 text-white cursor-pointer"
              onClick={() => executeSearch(title, true)}
              disabled={isLoading || !title.trim()}
            >
              {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Search"}
            </Button>
          </div>

          <ScrollArea className="h-[52vh] pr-2">
            {isLoading && !format ? (
              <div className="flex h-[240px] items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : format ? (
              <div
                onClick={(e) => {
                  const anchor = (e.target as HTMLElement).closest("a");
                  if (anchor) {
                    if (title.trim()) saveRecentSearch(title.trim());
                    setIsOpen(false);
                    setTitle("");
                  }
                }}
                className="pb-2"
              >
                {format}
              </div>
            ) : (
              <div className="space-y-6 py-4">
                {recentSearches.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        Recent Searches
                      </span>
                      <button
                        type="button"
                        onClick={handleClearRecent}
                        className="text-[11px] font-semibold text-[#94A3B8] hover:text-white cursor-pointer"
                      >
                        Clear all
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((q) => (
                        <div
                          key={q}
                          onClick={() => {
                            setTitle(q);
                            executeSearch(q, true);
                          }}
                          className="group inline-flex items-center gap-1.5 bg-[#12151F] hover:bg-white/10 border border-white/10 rounded-full px-3 py-1.5 text-xs font-medium text-slate-200 cursor-pointer transition-colors"
                        >
                          <span>{q}</span>
                          <button
                            type="button"
                            onClick={(e) => handleRemoveRecent(e, q)}
                            aria-label={`Remove ${q}`}
                            className="text-[#94A3B8] hover:text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col items-center justify-center py-10 text-[#94A3B8]/60 space-y-2">
                  <Sparkles className="h-8 w-8 opacity-40 text-primary" />
                  <p className="text-xs font-medium">
                    Start typing a movie, series, or actor name (min. 2 characters)
                  </p>
                </div>
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Search;
