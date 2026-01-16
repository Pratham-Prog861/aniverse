"use client";

import useSWR from "swr";
import { VidKingMedia } from "@/lib/types";
import { getTrending, getTopRated, getRecent, getDetail } from "@/lib/api/tmdb";
import { AnimeCard } from "@/components/anime-card";
import { Carousel } from "@/components/carousel";
import { AnimeCardSkeleton, HeroSkeleton } from "@/components/skeletons";
import { HeroSection } from "@/components/hero-section";
import { WatchHistory } from "@/components/watch-history";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const { data: trending, isLoading: trendingLoading } = useSWR<VidKingMedia[]>(
    "trending",
    () => getTrending("all", 1)
  );

  const { data: topRatedMovies, isLoading: topMoviesLoading } = useSWR<
    VidKingMedia[]
  >("top-rated-movies", () => getTopRated("movie", 1));

  const { data: topRatedTV, isLoading: topTVLoading } = useSWR<VidKingMedia[]>(
    "top-rated-tv",
    () => getTopRated("tv", 1)
  );

  const { data: recentEpisodes, isLoading: recentLoading } = useSWR<
    VidKingMedia[]
  >("recent-episodes", () => getRecent("tv", 1));

  const { data: heroAnime, isLoading: heroLoading } = useSWR<VidKingMedia[]>(
    "hero-anime",
    async () => {
      const ids = [
        { id: 95479, type: "tv" }, 
        { id: 37854, type: "tv" },
        { id: 31910, type: "tv" },
        { id: 63926, type: "tv" },
        { id: 85937, type: "tv" },
        { id: 196161, type: "tv" },
        { id: 117465, type: "tv" },
        { id: 285166, type: "tv" },
        { id: 60863, type: "tv" },
      ];

      const results = await Promise.all(
        ids.map(async (item) => {
          try {
            const detail = await getDetail(
              item.id,
              item.type as "tv" | "movie"
            );
            return { ...detail, media_type: item.type } as VidKingMedia;
          } catch (error) {
            console.error(`Failed to fetch hero anime ${item.id}:`, error);
            return null;
          }
        })
      );

      return results.filter((item): item is VidKingMedia => item !== null);
    }
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-2">
        {heroLoading ? (
          <HeroSkeleton />
        ) : heroAnime && heroAnime.length > 0 ? (
          <HeroSection anime={heroAnime} />
        ) : null}
      </div>

      {/* Watch History */}
      <WatchHistory />

      {/* Trending Anime */}
      <section className="container mx-auto px-4">
        <Carousel title="🔥 Trending Anime" viewAllHref="/anime/all">
          {trendingLoading ? (
            <AnimeCardSkeleton
              count={20}
              className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
            />
          ) : (
            <div
              className={cn(
                "grid grid-flow-col gap-3",
                (trending?.length || 0) > 6 ? "grid-rows-2" : "grid-rows-1"
              )}
            >
              {trending?.slice(0, 20).map((anime) => (
                <div
                  key={`${anime.id}-${anime.media_type}`}
                  className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
                >
                  <AnimeCard anime={anime} showProgress />
                </div>
              ))}
            </div>
          )}
        </Carousel>
      </section>

      {/* Recent Episodes */}
      <section className="container mx-auto px-4">
        <Carousel title="🆕 Recent Anime Episodes" viewAllHref="/anime/tv">
          {recentLoading ? (
            <AnimeCardSkeleton
              count={20}
              className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
            />
          ) : (
            <div
              className={cn(
                "grid grid-flow-col gap-3",
                (recentEpisodes?.length || 0) > 6
                  ? "grid-rows-2"
                  : "grid-rows-1"
              )}
            >
              {recentEpisodes?.slice(0, 20).map((anime) => (
                <div
                  key={`${anime.id}-${anime.media_type}`}
                  className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
                >
                  <AnimeCard anime={anime} showProgress />
                </div>
              ))}
            </div>
          )}
        </Carousel>
      </section>

      {/* Top Rated TV Anime */}
      <section className="container mx-auto px-4">
        <Carousel title="📺 Top Airing TV Anime" viewAllHref="/anime/tv">
          {topTVLoading ? (
            <AnimeCardSkeleton
              count={20}
              className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
            />
          ) : (
            <div
              className={cn(
                "grid grid-flow-col gap-3",
                (topRatedTV?.length || 0) > 6 ? "grid-rows-2" : "grid-rows-1"
              )}
            >
              {topRatedTV?.slice(0, 20).map((anime) => (
                <div
                  key={`${anime.id}-${anime.media_type}`}
                  className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
                >
                  <AnimeCard anime={anime} />
                </div>
              ))}
            </div>
          )}
        </Carousel>
      </section>

      {/* Top Rated Movies */}
      <section className="container mx-auto px-4">
        <Carousel title="⭐ Top Rated Anime Movies" viewAllHref="/anime/movie">
          {topMoviesLoading ? (
            <AnimeCardSkeleton
              count={20}
              className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
            />
          ) : (
            <div
              className={cn(
                "grid grid-flow-col gap-3",
                (topRatedMovies?.length || 0) > 6
                  ? "grid-rows-2"
                  : "grid-rows-1"
              )}
            >
              {topRatedMovies?.slice(0, 20).map((anime) => (
                <div
                  key={`${anime.id}-${anime.media_type}`}
                  className="w-[140px] md:w-[170px] lg:w-[190px] shrink-0"
                >
                  <AnimeCard anime={anime} />
                </div>
              ))}
            </div>
          )}
        </Carousel>
      </section>
    </div>
  );
}
