"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Star,
  Heart,
  Plus,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { VidKingMedia } from "@/lib/types";
import { getImageURL } from "@/lib/api/tmdb";
import { useUserStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface HeroSectionProps {
  anime: VidKingMedia[];
}

export function HeroSection({ anime }: HeroSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const {
    isFavorite,
    addToFavorites,
    removeFromFavorites,
    isInWatchlist,
    addToWatchlist,
    removeFromWatchlist,
  } = useUserStore();

  const current = anime[currentIndex];
  const mediaType = current.media_type || "movie";
  const title = current.title || current.name || "Untitled";
  const year = current.release_date || current.first_air_date;
  const isFav = isFavorite(current.id, mediaType);
  const isWatchlistItem = isInWatchlist(current.id, mediaType);

  useEffect(() => {
    if (!anime || anime.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % anime.length);
    }, 8000);

    return () => clearInterval(interval);
  }, [anime]);

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isFav) {
      removeFromFavorites(current.id, mediaType);
    } else {
      addToFavorites({
        id: current.id,
        type: mediaType,
        title,
        poster_path: current.poster_path,
      });
    }
  };

  const handleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isWatchlistItem) {
      removeFromWatchlist(current.id, mediaType);
    } else {
      addToWatchlist({
        id: current.id,
        type: mediaType,
        title,
        poster_path: current.poster_path,
      });
    }
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + anime.length) % anime.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % anime.length);
  };

  return (
    <div className="relative h-[450px] md:h-[550px] rounded-xl overflow-hidden group bg-black">
      <AnimatePresence>
        <motion.div
          key={current.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1] }}
          className="absolute inset-0 gpu-accelerated"
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <Image
              src={getImageURL(
                current.backdrop_path || current.poster_path,
                "original"
              )}
              alt={title}
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent" />
            <div className="absolute inset-0 bg-linear-to-r from-background/80 via-background/40 to-transparent" />
          </div>

          {/* Content */}
          <div className="absolute inset-0 flex items-end">
            <div className="container mx-auto px-4 pb-8 md:pb-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="gpu-accelerated"
              >
                <Badge className="mb-3 text-sm">
                  {mediaType === "tv" ? "TV Anime" : "Movie"}
                </Badge>

                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 line-clamp-2 max-w-3xl">
                  {title}
                </h1>

                <div className="flex items-center gap-4 text-sm md:text-base mb-4">
                  {year && (
                    <span className="font-medium">
                      {new Date(year).getFullYear()}
                    </span>
                  )}
                  {current.vote_average > 0 && (
                    <>
                      <span>•</span>
                      <div className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 md:w-5 md:h-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">
                          {current.vote_average.toFixed(1)}
                        </span>
                      </div>
                    </>
                  )}
                  {current.original_language && (
                    <>
                      <span>•</span>
                      <span className="uppercase">
                        {current.original_language}
                      </span>
                    </>
                  )}
                </div>

                <p className="text-sm md:text-base text-gray-300 line-clamp-3 max-w-2xl mb-6">
                  {current.overview}
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link href={`/anime/${mediaType}/${current.id}`}>
                    <Button size="lg" className="gap-2 text-base">
                      <Play className="w-5 h-5" />
                      Watch Now
                    </Button>
                  </Link>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={handleFavorite}
                  >
                    <Heart
                      className={cn(
                        "w-5 h-5",
                        isFav && "fill-red-500 text-red-500"
                      )}
                    />
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={handleWatchlist}
                  >
                    {isWatchlistItem ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Plus className="w-5 h-5" />
                    )}
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      <Button
        variant="secondary"
        size="icon"
        className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full opacity-0 group-hover:opacity-100 transition-all-custom gpu-accelerated z-10"
        onClick={goToPrevious}
      >
        <ChevronLeft className="w-6 h-6" />
      </Button>

      <Button
        variant="secondary"
        size="icon"
        className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full opacity-0 group-hover:opacity-100 transition-all-custom gpu-accelerated z-10"
        onClick={goToNext}
      >
        <ChevronRight className="w-6 h-6" />
      </Button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {anime.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={cn(
              "w-2 h-2 rounded-full transition-all-custom gpu-accelerated",
              index === currentIndex
                ? "bg-primary w-8"
                : "bg-white/50 hover:bg-white/75"
            )}
          />
        ))}
      </div>
    </div>
  );
}
