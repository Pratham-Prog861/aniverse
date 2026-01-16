"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { MovieDetail, TVDetail, Episode, PlayerEvent } from "@/lib/types";
import { getDetail, getAllEpisodes, generatePlayerURL } from "@/lib/api/tmdb";
import { usePlayerStore, useUserStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

interface PageProps {
  params: Promise<{
    type: "movie" | "tv";
    id: string;
    season?: string;
    episode?: string;
  }>;
}

export default function WatchPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const {
    type,
    id,
    season: seasonParam,
    episode: episodeParam,
  } = resolvedParams;
  const animeId = parseInt(id);
  const [currentSeason, setCurrentSeason] = useState(
    seasonParam ? parseInt(seasonParam) : 1
  );
  const [currentEpisode, setCurrentEpisode] = useState(
    episodeParam ? parseInt(episodeParam) : 1
  );

  const { data: anime, isLoading } = useSWR<MovieDetail | TVDetail>(
    `detail-${type}-${id}`,
    () => getDetail(animeId, type)
  );

  const { data: episodes } = useSWR<Episode[]>(
    type === "tv" ? `episodes-${id}` : null,
    () => getAllEpisodes(animeId)
  );

  const { setCurrentMedia, handlePlayerEvent } = usePlayerStore();
  const { addToWatchHistory, getWatchProgress } = useUserStore();

  useEffect(() => {
    setCurrentMedia({
      id: animeId,
      type,
      season: type === "tv" ? currentSeason : undefined,
      episode: type === "tv" ? currentEpisode : undefined,
    });
  }, [animeId, type, currentSeason, currentEpisode, setCurrentMedia]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "PLAYER_EVENT") {
          handlePlayerEvent(data as PlayerEvent);

          if (
            anime &&
            (data.data.event === "timeupdate" || data.data.event === "pause")
          ) {
            const title = anime.title || (anime as TVDetail).name || "Untitled";
            addToWatchHistory({
              id: animeId,
              type,
              title,
              poster_path: anime.poster_path,
              progress: data.data.currentTime,
              duration: data.data.duration,
              season: type === "tv" ? currentSeason : undefined,
              episode: type === "tv" ? currentEpisode : undefined,
            });
          }
        }
      } catch (err) {
        console.error("Failed to parse message data:", err);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [
    anime,
    animeId,
    type,
    currentSeason,
    currentEpisode,
    handlePlayerEvent,
    addToWatchHistory,
  ]);

  if (isLoading || !anime) {
    return <WatchSkeleton />;
  }

  const title = anime.title || (anime as TVDetail).name || "Untitled";
  const progress = getWatchProgress(
    animeId,
    type,
    currentSeason,
    currentEpisode
  );

  const playerURL = generatePlayerURL(animeId, type, {
    season: type === "tv" ? currentSeason : undefined,
    episode: type === "tv" ? currentEpisode : undefined,
    color: "0dcaf0",
    autoPlay: true,
    nextEpisode: true,
    episodeSelector: type === "tv",
    progress: Math.floor(
      (progress / 100) * ((anime as MovieDetail).runtime || 0)
    ),
  });

  const currentEpisodeData = episodes?.find(
    (ep) =>
      ep.season_number === currentSeason && ep.episode_number === currentEpisode
  );

  const nextEpisode = episodes?.find(
    (ep) =>
      ep.season_number === currentSeason &&
      ep.episode_number === currentEpisode + 1
  );

  const handleNextEpisode = () => {
    if (nextEpisode) {
      setCurrentEpisode(nextEpisode.episode_number);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-4">
        <Link href={`/anime/${type}/${id}`}>
          <Button variant="ghost" className="mb-4 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Details
          </Button>
        </Link>

        <div className="aspect-video w-full max-w-6xl mx-auto rounded-lg overflow-hidden bg-black shadow-2xl">
          <iframe
            src={playerURL}
            className="w-full h-full"
            frameBorder="0"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        </div>

        {/* Video Info */}
        <div className="max-w-6xl mx-auto mt-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                {title}
                {type === "tv" && currentEpisodeData && (
                  <span className="text-muted-foreground ml-2">
                    - S{currentSeason}E{currentEpisode}:{" "}
                    {currentEpisodeData.name}
                  </span>
                )}
              </h1>
              {currentEpisodeData?.overview && (
                <p className="text-muted-foreground">
                  {currentEpisodeData.overview}
                </p>
              )}
            </div>

            {type === "tv" && (anime as TVDetail).number_of_seasons > 0 && (
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={cn(
                      buttonVariants({ variant: "secondary" }),
                      "gap-2"
                    )}
                  >
                    Season {currentSeason}
                    <ChevronDown className="w-4 h-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="max-h-100 overflow-y-auto">
                    {Array.from(
                      { length: (anime as TVDetail).number_of_seasons },
                      (_, i) => i + 1
                    ).map((s) => (
                      <DropdownMenuItem
                        key={s}
                        onClick={() => {
                          setCurrentSeason(s);
                          setCurrentEpisode(1);
                        }}
                      >
                        Season {s}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {episodes && (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      className={cn(
                        buttonVariants({ variant: "secondary" }),
                        "gap-2"
                      )}
                    >
                      Episode {currentEpisode}
                      <ChevronDown className="w-4 h-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="max-h-100 overflow-y-auto">
                      {episodes
                        .filter((ep) => ep.season_number === currentSeason)
                        .map((ep) => (
                          <DropdownMenuItem
                            key={ep.id}
                            onClick={() => {
                              setCurrentEpisode(ep.episode_number);
                            }}
                          >
                            E{ep.episode_number}: {ep.name}
                          </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
          </div>

          {/* Next Episode */}
          {nextEpisode && (
            <Card className="bg-card/50 backdrop-blur">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Up Next
                    </p>
                    <p className="font-semibold">
                      Episode {nextEpisode.episode_number}: {nextEpisode.name}
                    </p>
                  </div>
                  <Button onClick={handleNextEpisode}>Play Next</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {type === "tv" && episodes && episodes.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-bold text-white mb-4">
                Episodes - Season {currentSeason}
              </h2>
              <div className="grid gap-3">
                {episodes
                  .filter((ep) => ep.season_number === currentSeason)
                  .map((ep) => (
                    <button
                      key={ep.id}
                      onClick={() => {
                        setCurrentEpisode(ep.episode_number);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={`text-left p-4 rounded-lg transition-colors ${
                        ep.season_number === currentSeason &&
                        ep.episode_number === currentEpisode
                          ? "bg-primary text-primary-foreground"
                          : "bg-card hover:bg-accent"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="font-semibold mb-1">
                            Episode {ep.episode_number}: {ep.name}
                          </p>
                          {ep.overview && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {ep.overview}
                            </p>
                          )}
                        </div>
                        {ep.runtime && (
                          <span className="text-sm text-muted-foreground">
                            {ep.runtime}m
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function WatchSkeleton() {
  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-4">
        <Skeleton className="h-10 w-32 mb-4" />
        <Skeleton className="aspect-video w-full max-w-6xl mx-auto rounded-lg" />
        <div className="max-w-6xl mx-auto mt-6 space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    </div>
  );
}
