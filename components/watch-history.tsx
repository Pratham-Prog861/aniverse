"use client";

import { useUserStore } from "@/lib/store";
import { Carousel } from "./carousel";
import { AnimeCard } from "./anime-card";
import { VidKingMedia } from "@/lib/types";
import { cn } from "@/lib/utils";

export function WatchHistory() {
  const { watchHistory } = useUserStore();

  if (!watchHistory || watchHistory.length === 0) return null;

  // Sort by timestamp descending
  const sortedHistory = [...watchHistory].sort(
    (a, b) => b.timestamp - a.timestamp
  );

  return (
    <section className="container mx-auto px-4">
      <Carousel title="🕒 Continue Watching">
        <div
          className={cn(
            "grid grid-flow-col gap-3",
            sortedHistory.length > 6 ? "grid-rows-2" : "grid-rows-1"
          )}
        >
          {sortedHistory.slice(0, 20).map((item) => {
            const anime: VidKingMedia = {
              id: item.id,
              title: item.title,
              name: item.title,
              poster_path: item.poster_path,
              media_type: item.type,
              overview: "",
              vote_average: 0,
              vote_count: 0,
              popularity: 0,
              original_language: "en",
              backdrop_path: null,
            };

            return (
              <div
                key={`${item.id}-${item.type}-${item.season}-${item.episode}`}
                className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
              >
                <AnimeCard anime={anime} showProgress />
                {item.type === "tv" && item.season && item.episode && (
                  <p className="text-xs text-muted-foreground mt-1 px-1">
                    S{item.season} E{item.episode}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Carousel>
    </section>
  );
}
