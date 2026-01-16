"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { Filter, Grid3x3, List } from "lucide-react";
import {
  getTrending,
  getTopRated,
  getRecent,
  getByGenre,
} from "@/lib/api/tmdb";

import { AnimeCard } from "@/components/anime-card";
import { AnimeCardSkeleton } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUIStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { label: "Trending", value: "trending" },
  { label: "Top Rated", value: "top_rated" },
  { label: "Recently Added", value: "recent" },
];

const GENRES = [
  { id: 16, name: "Animation" },
  { id: 10759, name: "Action & Adventure" },
  { id: 35, name: "Comedy" },
  { id: 18, name: "Drama" },
  { id: 10765, name: "Sci-Fi & Fantasy" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
];

function AnimeCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type") as "movie" | "tv" | "all" | null;

  // Derive mediaType from URL parameter or default to 'all'
  const mediaType = typeParam || "all";
  const [sortBy, setSortBy] = useState("trending");
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [page, setPage] = useState(1);

  const { layout, setLayout } = useUIStore();

  const fetchAnime = async () => {
    if (selectedGenres.length > 0) {
      return getByGenre(selectedGenres[0], mediaType, page);
    }

    switch (sortBy) {
      case "top_rated":
        return getTopRated(mediaType, page);
      case "recent":
        return getRecent(mediaType, page);
      default:
        return getTrending(mediaType, page);
    }
  };

  const { data: anime, isLoading } = useSWR(
    `catalog-${mediaType}-${sortBy}-${selectedGenres.join(",")}-${page}`,
    fetchAnime
  );

  const toggleGenre = (genreId: number) => {
    setSelectedGenres((prev) =>
      prev.includes(genreId)
        ? prev.filter((id) => id !== genreId)
        : [...prev, genreId]
    );
    setPage(1);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {mediaType === "movie"
              ? "Anime Movies"
              : mediaType === "tv"
              ? "Anime TV Series"
              : "All Anime"}
          </h1>
          <p className="text-muted-foreground">
            Discover amazing anime content
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Layout Toggle */}
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={layout === "grid" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setLayout("grid")}
            >
              <Grid3x3 className="w-4 h-4" />
            </Button>
            <Button
              variant={layout === "list" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setLayout("list")}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>

          {/* Filters */}
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2">
              <Filter className="w-4 h-4" />
              Filters
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Sort By</DropdownMenuLabel>
              {SORT_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onClick={() => {
                    setSortBy(option.value);
                    setPage(1);
                  }}
                  className={cn(sortBy === option.value && "bg-accent")}
                >
                  {option.label}
                </DropdownMenuItem>
              ))}

              <DropdownMenuSeparator />

              <DropdownMenuLabel>Media Type</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => router.push("/anime")}
                className={cn(mediaType === "all" && "bg-accent")}
              >
                All
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/anime?type=movie")}
                className={cn(mediaType === "movie" && "bg-accent")}
              >
                Movies
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/anime?type=tv")}
                className={cn(mediaType === "tv" && "bg-accent")}
              >
                TV Series
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Genre Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        {GENRES.map((genre) => (
          <Badge
            key={genre.id}
            variant={
              selectedGenres.includes(genre.id) ? "default" : "secondary"
            }
            className="cursor-pointer"
            onClick={() => toggleGenre(genre.id)}
          >
            {genre.name}
          </Badge>
        ))}
        {selectedGenres.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedGenres([])}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Anime Grid/List */}
      {isLoading ? (
        <div
          className={cn(
            layout === "grid"
              ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
              : "space-y-4"
          )}
        >
          <AnimeCardSkeleton
            count={12}
            variant={layout === "list" ? "horizontal" : "default"}
          />
        </div>
      ) : anime && anime.length > 0 ? (
        <>
          <div
            className={cn(
              layout === "grid"
                ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
                : "space-y-4"
            )}
          >
            {anime.map((item) => (
              <AnimeCard
                key={`${item.id}-${item.media_type}`}
                anime={item}
                variant={layout === "list" ? "horizontal" : "default"}
                showProgress
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-center gap-2 mt-8">
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <Button variant="outline" disabled>
              Page {page}
            </Button>
            <Button variant="outline" onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold mb-2">No anime found</h3>
          <p className="text-muted-foreground">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}

export default function AnimeCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Loading...
              </h1>
              <p className="text-muted-foreground">Loading anime catalog</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            <AnimeCardSkeleton count={12} />
          </div>
        </div>
      }
    >
      <AnimeCatalogContent />
    </Suspense>
  );
}
