"use client";

import { use } from "react";
import Image from "next/image";
import Link from "next/link";
import useSWR from "swr";
import {
  Play,
  Star,
  Heart,
  Plus,
  Check,
  Calendar,
  Clock,
  Tv,
} from "lucide-react";
import { MovieDetail, TVDetail, VidKingMedia, Episode } from "@/lib/types";
import {
  getDetail,
  getSimilar,
  getEpisodes,
  getImageURL,
} from "@/lib/api/tmdb";
import { useUserStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel } from "@/components/carousel";
import { AnimeCard } from "@/components/anime-card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{
    type: "movie" | "tv";
    id: string;
  }>;
}

export default function AnimeDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const { type, id } = resolvedParams;
  const animeId = parseInt(id);

  const { data: anime, isLoading } = useSWR<MovieDetail | TVDetail>(
    `detail-${type}-${id}`,
    () => getDetail(animeId, type)
  );

  const { data: similar } = useSWR<VidKingMedia[]>(
    `similar-${type}-${id}`,
    () => getSimilar(animeId, type)
  );

  const { data: episodes } = useSWR<Episode[]>(
    type === "tv" ? `episodes-${id}` : null,
    () => getEpisodes(animeId)
  );

  const {
    isFavorite,
    addToFavorites,
    removeFromFavorites,
    isInWatchlist,
    addToWatchlist,
    removeFromWatchlist,
  } = useUserStore();

  if (isLoading || !anime) {
    return <DetailSkeleton />;
  }

  const title = anime.title || (anime as TVDetail).name || "Untitled";
  const year = anime.release_date || (anime as TVDetail).first_air_date;
  const isFav = isFavorite(anime.id, type);
  const isWatchlistItem = isInWatchlist(anime.id, type);

  const handleFavorite = () => {
    if (isFav) {
      removeFromFavorites(anime.id, type);
    } else {
      addToFavorites({
        id: anime.id,
        type,
        title,
        poster_path: anime.poster_path,
      });
    }
  };

  const handleWatchlist = () => {
    if (isWatchlistItem) {
      removeFromWatchlist(anime.id, type);
    } else {
      addToWatchlist({
        id: anime.id,
        type,
        title,
        poster_path: anime.poster_path,
      });
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative h-100 md:h-125">
        <div className="absolute inset-0">
          <Image
            src={getImageURL(
              anime.backdrop_path || anime.poster_path,
              "original"
            )}
            alt={title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-linear-to-t from-background via-background/80 to-background/30" />
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 -mt-32 relative z-10">
        <div className="grid md:grid-cols-[300px_1fr] gap-8">
          {/* Poster */}
          <div className="hidden md:block">
            <div className="relative aspect-2/3 rounded-lg overflow-hidden shadow-2xl">
              <Image
                src={getImageURL(anime.poster_path)}
                alt={title}
                fill
                className="object-cover"
                sizes="300px"
              />
            </div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <Badge className="mb-3">
                {type === "tv" ? "TV Anime" : "Movie"}
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm md:text-base mb-4">
                {year && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(year).getFullYear()}</span>
                  </div>
                )}

                {anime.vote_average > 0 && (
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">
                      {anime.vote_average.toFixed(1)}
                    </span>
                    <span className="text-muted-foreground">
                      ({anime.vote_count} votes)
                    </span>
                  </div>
                )}

                {type === "movie" && (anime as MovieDetail).runtime > 0 && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{(anime as MovieDetail).runtime} min</span>
                  </div>
                )}

                {type === "tv" && (anime as TVDetail).number_of_episodes && (
                  <div className="flex items-center gap-2">
                    <Tv className="w-4 h-4" />
                    <span>
                      {(anime as TVDetail).number_of_episodes} Episodes
                    </span>
                  </div>
                )}
              </div>

              {anime.genres && anime.genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {anime.genres.map((genre) => (
                    <Link key={genre.id} href={`/genre/${genre.id}`}>
                      <Badge variant="secondary">{genre.name}</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/watch/${type}/${anime.id}${
                  type === "tv" && episodes && episodes.length > 0 ? `/1/1` : ""
                }`}
              >
                <Button size="lg" className="gap-2">
                  <Play className="w-5 h-5" />
                  Watch Now
                </Button>
              </Link>
              <Button size="lg" variant="secondary" onClick={handleFavorite}>
                <Heart
                  className={cn(
                    "w-5 h-5 mr-2",
                    isFav && "fill-red-500 text-red-500"
                  )}
                />
                {isFav ? "Remove from Favorites" : "Add to Favorites"}
              </Button>
              <Button size="lg" variant="secondary" onClick={handleWatchlist}>
                {isWatchlistItem ? (
                  <Check className="w-5 h-5 mr-2" />
                ) : (
                  <Plus className="w-5 h-5 mr-2" />
                )}
                {isWatchlistItem ? "In Watchlist" : "Add to Watchlist"}
              </Button>
            </div>

            {/* Synopsis */}
            <div>
              <h2 className="text-2xl font-bold mb-3">Synopsis</h2>
              <p className="text-muted-foreground leading-relaxed">
                {anime.overview}
              </p>
            </div>

            {/* Additional Info */}
            <div className="grid sm:grid-cols-2 gap-4">
              <InfoCard label="Status" value={anime.status} />
              {type === "movie" && (anime as MovieDetail).runtime && (
                <InfoCard
                  label="Runtime"
                  value={`${(anime as MovieDetail).runtime} minutes`}
                />
              )}
              {type === "tv" && (anime as TVDetail).number_of_seasons && (
                <InfoCard
                  label="Seasons"
                  value={(anime as TVDetail).number_of_seasons}
                />
              )}
              {anime.production_companies &&
                anime.production_companies.length > 0 && (
                  <InfoCard
                    label="Studio"
                    value={anime.production_companies
                      .map((c) => c.name)
                      .join(", ")}
                  />
                )}
            </div>
          </div>
        </div>

        {/* Episodes Section for TV Shows */}
        {type === "tv" && episodes && episodes.length > 0 && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold mb-6">Episodes</h2>
            <div className="grid gap-4">
              {episodes.slice(0, 10).map((episode) => (
                <Link
                  key={episode.id}
                  href={`/watch/tv/${anime.id}/${episode.season_number}/${episode.episode_number}`}
                >
                  <Card className="hover:bg-accent transition-colors">
                    <CardContent className="p-4 flex gap-4">
                      <div className="relative w-32 h-20 shrink-0 rounded overflow-hidden bg-muted">
                        {episode.still_path && (
                          <Image
                            src={getImageURL(episode.still_path)}
                            alt={episode.name}
                            fill
                            className="object-cover"
                            sizes="128px"
                          />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-1">
                          <h3 className="font-semibold">
                            Episode {episode.episode_number}: {episode.name}
                          </h3>
                          {episode.runtime && (
                            <span className="text-sm text-muted-foreground">
                              {episode.runtime}m
                            </span>
                          )}
                        </div>
                        {episode.overview && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {episode.overview}
                          </p>
                        )}
                        {episode.air_date && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Aired:{" "}
                            {new Date(episode.air_date).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Similar Anime */}
        {similar && similar.length > 0 && (
          <div className="mt-12">
            <Carousel title="Similar Anime">
              {similar.map((item) => (
                <div
                  key={`${item.id}-${item.media_type}`}
                  className="w-45 md:w-50 shrink-0"
                >
                  <AnimeCard anime={item} />
                </div>
              ))}
            </Carousel>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground mb-1">{label}</p>
        <p className="font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen">
      <Skeleton className="h-100 md:h-125 w-full" />
      <div className="container mx-auto px-4 -mt-32 relative z-10">
        <div className="grid md:grid-cols-[300px_1fr] gap-8">
          <Skeleton className="hidden md:block aspect-2/3 rounded-lg" />
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <div className="flex gap-3">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-48" />
              <Skeleton className="h-12 w-40" />
            </div>
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
