"use client";

import { Bookmark } from "lucide-react";
import { useUserStore } from "@/lib/store";
import { AnimeCard } from "@/components/anime-card";

export default function WatchlistPage() {
  const { watchlist } = useUserStore();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Bookmark className="w-8 h-8 text-primary" />
        <h1 className="text-3xl md:text-4xl font-bold">My Watchlist</h1>
      </div>

      {watchlist.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {watchlist.map((item) => (
            <AnimeCard
              key={`${item.id}-${item.type}`}
              anime={{
                id: item.id,
                title: item.title,
                poster_path: item.poster_path,
                media_type: item.type,
                overview: "",
                backdrop_path: null,
                vote_average: 0,
                vote_count: 0,
                popularity: 0,
                original_language: "",
              }}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Bookmark className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No items in watchlist</h3>
          <p className="text-muted-foreground mb-6">
            Add anime to your watchlist to watch them later
          </p>
        </div>
      )}
    </div>
  );
}
