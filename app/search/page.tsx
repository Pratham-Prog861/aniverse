"use client";

import { useState, useEffect } from "react";
import { Search as SearchIcon, X } from "lucide-react";
import useSWR from "swr";
import { search, searchSuggestions } from "@/lib/api/tmdb";
import { VidKingMedia } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AnimeCard } from "@/components/anime-card";
import { AnimeCardSkeleton } from "@/components/skeletons";
import { Badge } from "@/components/ui/badge";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [suggestions, setSuggestions] = useState<VidKingMedia[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const searches = localStorage.getItem("recentSearches");
      if (searches) {
        try {
          return JSON.parse(searches);
        } catch {}
      }
    }
    return [];
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      if (query.trim()) {
        const searches = [...new Set([query, ...recentSearches])].slice(0, 5);
        setRecentSearches(searches);
        localStorage.setItem("recentSearches", JSON.stringify(searches));
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query, recentSearches]);

  useEffect(() => {
    if (query.length > 0 && query.length < 3) {
      let cancelled = false;
      searchSuggestions(query).then((results) => {
        if (!cancelled) {
          setSuggestions(results);
        }
      });
      return () => {
        cancelled = true;
      };
    }
  }, [query]);

  const showSuggestions =
    query.length > 0 && query.length < 3 && suggestions.length > 0;

  const { data: results, isLoading } = useSWR(
    debouncedQuery ? `search-${debouncedQuery}` : null,
    () => search(debouncedQuery)
  );

  const clearSearch = () => {
    setQuery("");
    setDebouncedQuery("");
  };

  const handleRecentSearch = (searchTerm: string) => {
    setQuery(searchTerm);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto mb-12">
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search for anime..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 pr-12 h-14 text-lg"
            autoFocus
          />
          {query && (
            <Button
              variant="ghost"
              size="icon"
              onClick={clearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2"
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>

        {showSuggestions && (
          <div className="mt-2 bg-card border rounded-lg shadow-lg">
            {suggestions.map((item) => (
              <button
                key={`${item.id}-${item.media_type}`}
                onClick={() => setQuery(item.title || item.name || "")}
                className="w-full p-3 hover:bg-accent text-left transition-colors"
              >
                {item.title || item.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {!debouncedQuery && recentSearches.length > 0 && (
        <div className="max-w-3xl mx-auto mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Recent Searches</h2>
            <Button variant="ghost" size="sm" onClick={clearRecentSearches}>
              Clear All
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((searchTerm) => (
              <Badge
                key={searchTerm}
                variant="secondary"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                onClick={() => handleRecentSearch(searchTerm)}
              >
                {searchTerm}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {debouncedQuery && (
        <div>
          <h2 className="text-2xl font-bold mb-6">
            Search Results for &quot;{debouncedQuery}&quot;
            {results && ` (${results.total_results} found)`}
          </h2>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              <AnimeCardSkeleton count={12} />
            </div>
          ) : results && results.results.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {results.results.map((anime) => (
                <AnimeCard
                  key={`${anime.id}-${anime.media_type}`}
                  anime={anime}
                  showProgress
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <SearchIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No results found</h3>
              <p className="text-muted-foreground">
                Try searching with different keywords
              </p>
            </div>
          )}
        </div>
      )}

      {!debouncedQuery && recentSearches.length === 0 && (
        <div className="text-center py-12">
          <SearchIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Search for Anime</h3>
          <p className="text-muted-foreground">
            Find your favorite anime movies and TV series
          </p>
        </div>
      )}
    </div>
  );
}
