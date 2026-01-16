"use client";

import { Heart } from "lucide-react";
import { useUserStore } from "@/lib/store";
import { AnimeCard } from "@/components/anime-card";

export default function FavoritesPage() {
  const { favorites } = useUserStore();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Heart className="w-8 h-8 text-red-500 fill-red-500" />
        <h1 className="text-3xl md:text-4xl font-bold">My Favorites</h1>
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {favorites.map((item) => (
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
          <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
          <p className="text-muted-foreground mb-6">
            Start adding anime to your favorites to see them here
          </p>
        </div>
      )}
    </div>
  );
}
