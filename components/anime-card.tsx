"use client";

import Image from "next/image";
import Link from "next/link";
import { Play, Star, Heart, Plus, Check } from "lucide-react";
import { VidKingMedia } from "@/lib/types";
import { getImageURL } from "@/lib/api/tmdb";
import { useUserStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AnimeCardProps {
  anime: VidKingMedia;
  variant?: "default" | "horizontal" | "featured";
  showProgress?: boolean;
  className?: string;
}

export function AnimeCard({
  anime,
  variant = "default",
  showProgress,
  className,
}: AnimeCardProps) {
  const {
    isFavorite,
    addToFavorites,
    removeFromFavorites,
    isInWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    getWatchProgress,
  } = useUserStore();

  const mediaType = anime.media_type || "movie";
  const title = anime.title || anime.name || "Untitled";
  const year = anime.release_date || anime.first_air_date;
  const isFav = isFavorite(anime.id, mediaType);
  const isWatchlist = isInWatchlist(anime.id, mediaType);
  const progress = showProgress ? getWatchProgress(anime.id, mediaType) : 0;

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isFav) {
      removeFromFavorites(anime.id, mediaType);
    } else {
      addToFavorites({
        id: anime.id,
        type: mediaType,
        title,
        poster_path: anime.poster_path,
      });
    }
  };

  const handleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWatchlist) {
      removeFromWatchlist(anime.id, mediaType);
    } else {
      addToWatchlist({
        id: anime.id,
        type: mediaType,
        title,
        poster_path: anime.poster_path,
      });
    }
  };

  if (variant === "horizontal") {
    return (
      <Link
        href={`/anime/${mediaType}/${anime.id}`}
        className={cn(
          "group/card flex gap-4 rounded-lg bg-card hover:bg-accent transition-colors p-3",
          className
        )}
      >
        <div className="relative w-24 h-36 shrink-0 rounded-md overflow-hidden">
          <Image
            src={getImageURL(anime.poster_path)}
            alt={title}
            fill
            className="object-cover"
            sizes="96px"
          />
          {progress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
              <div
                className="h-full bg-primary"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base line-clamp-2 mb-1">{title}</h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            {year && <span>{new Date(year).getFullYear()}</span>}
            {anime.vote_average > 0 && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span>{anime.vote_average.toFixed(1)}</span>
                </div>
              </>
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {anime.overview}
          </p>
        </div>
      </Link>
    );
  }

  if (variant === "featured") {
    return (
      <Link
        href={`/anime/${mediaType}/${anime.id}`}
        className={cn(
          "group/card relative h-[400px] md:h-[500px] rounded-xl overflow-hidden",
          className
        )}
      >
        <div className="absolute inset-0">
          <Image
            src={getImageURL(
              anime.backdrop_path || anime.poster_path,
              "original"
            )}
            alt={title}
            fill
            className="object-cover group-hover/card:scale-105 transition-transform duration-500"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <Badge className="mb-3">
            {mediaType === "tv" ? "TV Anime" : "Movie"}
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold mb-3 line-clamp-2">
            {title}
          </h2>
          <div className="flex items-center gap-4 text-sm md:text-base mb-4">
            {year && <span>{new Date(year).getFullYear()}</span>}
            {anime.vote_average > 0 && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span>{anime.vote_average.toFixed(1)}</span>
                </div>
              </>
            )}
          </div>
          <p className="text-sm md:text-base text-gray-300 line-clamp-3 max-w-2xl mb-6">
            {anime.overview}
          </p>
          <div className="flex gap-3">
            <Button size="lg" className="gap-2">
              <Play className="w-5 h-5" />
              Watch Now
            </Button>
            <Button size="lg" variant="secondary" onClick={handleFavorite}>
              <Heart
                className={cn("w-5 h-5", isFav && "fill-red-500 text-red-500")}
              />
            </Button>
            <Button size="lg" variant="secondary" onClick={handleWatchlist}>
              {isWatchlist ? (
                <Check className="w-5 h-5" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/anime/${mediaType}/${anime.id}`}
      className={cn(
        "group/card relative block rounded-lg overflow-hidden bg-card transition-all-custom hover:ring-2 hover:ring-primary hover:shadow-2xl hover:shadow-primary/20 gpu-accelerated",
        className
      )}
    >
      <div className="relative aspect-2/3 overflow-hidden bg-muted">
        <Image
          src={getImageURL(anime.poster_path)}
          alt={title}
          fill
          className="object-cover image-zoom-hover"
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
        />

        {/* Progress Bar */}
        {progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700/50">
            <div
              className="h-full bg-primary"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Overlay on Hover */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/card:opacity-100 transition-all-custom flex items-center justify-center gpu-accelerated">
          <Play className="w-12 h-12 text-white" />
        </div>

        {/* Quick Actions */}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/card:opacity-100 transition-all-custom gpu-accelerated">
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7 rounded-full"
            onClick={handleFavorite}
          >
            <Heart
              className={cn(
                "w-3.5 h-3.5",
                isFav && "fill-red-500 text-red-500"
              )}
            />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7 rounded-full"
            onClick={handleWatchlist}
          >
            {isWatchlist ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>

        {/* Rating Badge */}
        {anime.vote_average > 0 && (
          <div className="absolute top-2 left-2">
            <Badge
              variant="secondary"
              className="gap-1 bg-black/70 hover:bg-black/70 px-1.5 h-5 text-[10px]"
            >
              <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
              {anime.vote_average.toFixed(1)}
            </Badge>
          </div>
        )}
      </div>

      <div className="p-2">
        <h3 className="font-medium text-sm line-clamp-1 group-hover/card:text-primary transition-colors">
          {title}
        </h3>
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
          {year && <span>{new Date(year).getFullYear()}</span>}
          <span>•</span>
          <span className="capitalize">{mediaType}</span>
        </div>
      </div>
    </Link>
  );
}
