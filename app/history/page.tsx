"use client";

import { Clock, Trash2 } from "lucide-react";
import { useUserStore } from "@/lib/store";
import { AnimeCard } from "@/components/anime-card";
import { Button } from "@/components/ui/button";

export default function HistoryPage() {
  const { watchHistory, clearWatchHistory } = useUserStore();

  // Sort by most recent
  const sortedHistory = [...watchHistory].sort(
    (a, b) => b.timestamp - a.timestamp
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Clock className="w-8 h-8 text-primary" />
          <h1 className="text-3xl md:text-4xl font-bold">Watch History</h1>
        </div>

        {watchHistory.length > 0 && (
          <Button
            variant="destructive"
            onClick={clearWatchHistory}
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear History
          </Button>
        )}
      </div>

      {sortedHistory.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {sortedHistory.map((item) => (
            <AnimeCard
              key={`${item.id}-${item.type}-${item.episode || 0}`}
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
              showProgress
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Clock className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No watch history</h3>
          <p className="text-muted-foreground mb-6">
            Anime you watch will appear here
          </p>
        </div>
      )}
    </div>
  );
}
