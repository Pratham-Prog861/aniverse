import {
  VidKingMedia,
  MovieDetail,
  TVDetail,
  SearchResult,
  Episode,
  Genre,
} from "@/lib/types";

const TMDB_CONFIG = {
  baseURL:
    process.env.NEXT_PUBLIC_TMDB_BASE_URL || "https://api.themoviedb.org/3",
  apiKey: process.env.NEXT_PUBLIC_TMDB_API_KEY || "",
  imageBaseURL: "https://image.tmdb.org/t/p/",
};

const ANIME_GENRES = [16];
const ANIME_KEYWORDS = ["anime", "manga", "ova", "special"];
const ANIME_ORIGIN_COUNTRY = "JP";

function buildURL(path: string, params?: Record<string, unknown>): string {
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  const cleanBaseURL = TMDB_CONFIG.baseURL.endsWith("/")
    ? TMDB_CONFIG.baseURL
    : `${TMDB_CONFIG.baseURL}/`;
  const url = new URL(cleanPath, cleanBaseURL);
  url.searchParams.append("api_key", TMDB_CONFIG.apiKey);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

export function isAnime(media: VidKingMedia): boolean {
  const hasAnimeGenre =
    media.genre_ids?.some((id) => ANIME_GENRES.includes(id)) ||
    media.genres?.some((g) => ANIME_GENRES.includes(g.id));

  const isJapanese =
    media.origin_country?.includes(ANIME_ORIGIN_COUNTRY) ||
    media.original_language === "ja";

  const title = (media.title || media.name || "").toLowerCase();
  const hasAnimeKeyword = ANIME_KEYWORDS.some((keyword) =>
    title.includes(keyword)
  );

  return hasAnimeGenre || isJapanese || hasAnimeKeyword;
}

function filterAnime(results: VidKingMedia[]): VidKingMedia[] {
  return results.filter(isAnime);
}

export async function search(
  query: string,
  type?: "movie" | "tv",
  page: number = 1
): Promise<SearchResult> {
  try {
    const endpoint = type ? `/search/${type}` : "/search/multi";
    const url = buildURL(endpoint, { query, page });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Search failed");
    const data: SearchResult = await response.json();

    return {
      ...data,
      results: filterAnime(data.results),
    };
  } catch (error) {
    console.error("Search error:", error);
    throw error;
  }
}

export async function searchSuggestions(
  query: string
): Promise<VidKingMedia[]> {
  try {
    const url = buildURL("/search/multi", { query, page: 1 });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Search suggestions failed");
    const data: SearchResult = await response.json();
    return filterAnime(data.results).slice(0, 5);
  } catch (error) {
    console.error("Search suggestions error:", error);
    return [];
  }
}

export async function getDetail(
  id: number,
  type: "movie" | "tv"
): Promise<MovieDetail | TVDetail> {
  try {
    const url = buildURL(`/${type}/${id}`, {
      append_to_response: "videos,credits",
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get detail failed");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Get detail error:", error);
    throw error;
  }
}

export async function getSimilar(
  id: number,
  type: "movie" | "tv",
  page: number = 1
): Promise<VidKingMedia[]> {
  try {
    const url = buildURL(`/${type}/${id}/similar`, { page });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get similar failed");
    const data: SearchResult = await response.json();
    return filterAnime(data.results);
  } catch (error) {
    console.error("Get similar error:", error);
    return [];
  }
}

export async function getTrending(
  type: "movie" | "tv" | "all" = "all",
  page: number = 1
): Promise<VidKingMedia[]> {
  try {
    if (type === "all") {
      const [movies, tvShows] = await Promise.all([
        getTrending("movie", page),
        getTrending("tv", page),
      ]);
      return [...movies, ...tvShows].sort(
        (a, b) => b.popularity - a.popularity
      );
    }

    // Use discover with anime genre and popularity sort for "trending" anime
    const url = buildURL(`/discover/${type}`, {
      page,
      with_genres: ANIME_GENRES.join(","),
      sort_by: "popularity.desc",
      "vote_count.gte": 50,
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get trending failed");
    const data: SearchResult = await response.json();
    return data.results.map((item) => ({ ...item, media_type: type }));
  } catch (error) {
    console.error("Get trending error:", error);
    return [];
  }
}

export async function getTopRated(
  type: "movie" | "tv" | "all" = "all",
  page: number = 1
): Promise<VidKingMedia[]> {
  try {
    if (type === "all") {
      const [movies, tvShows] = await Promise.all([
        getTopRated("movie", page),
        getTopRated("tv", page),
      ]);
      return [...movies, ...tvShows].sort(
        (a, b) => b.vote_average - a.vote_average
      );
    }

    const url = buildURL(`/discover/${type}`, {
      page,
      with_genres: ANIME_GENRES.join(","),
      sort_by: "vote_average.desc",
      "vote_count.gte": 100,
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get top rated failed");
    const data: SearchResult = await response.json();
    return data.results.map((item) => ({ ...item, media_type: type }));
  } catch (error) {
    console.error("Get top rated error:", error);
    return [];
  }
}

export async function getRecent(
  type: "movie" | "tv" | "all" = "all",
  page: number = 1
): Promise<VidKingMedia[]> {
  try {
    if (type === "all") {
      const [movies, tvShows] = await Promise.all([
        getRecent("movie", page),
        getRecent("tv", page),
      ]);
      return [...movies, ...tvShows].sort((a, b) => {
        const dateA = new Date(
          a.release_date || a.first_air_date || 0
        ).getTime();
        const dateB = new Date(
          b.release_date || b.first_air_date || 0
        ).getTime();
        return dateB - dateA;
      });
    }

    const sortBy =
      type === "movie" ? "release_date.desc" : "first_air_date.desc";
    const url = buildURL(`/discover/${type}`, {
      page,
      with_genres: ANIME_GENRES.join(","),
      sort_by: sortBy,
      "vote_count.gte": 10,
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get recent failed");
    const data: SearchResult = await response.json();
    return data.results.map((item) => ({ ...item, media_type: type }));
  } catch (error) {
    console.error("Get recent error:", error);
    return [];
  }
}

export async function getByGenre(
  genre: string | number,
  type: "movie" | "tv" | "all" = "all",
  page: number = 1
): Promise<VidKingMedia[]> {
  try {
    if (type === "all") {
      const [movies, tvShows] = await Promise.all([
        getByGenre(genre, "movie", page),
        getByGenre(genre, "tv", page),
      ]);
      return [...movies, ...tvShows];
    }

    const url = buildURL(`/discover/${type}`, {
      page,
      with_genres: genre,
      sort_by: "popularity.desc",
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get by genre failed");
    const data: SearchResult = await response.json();
    return filterAnime(data.results);
  } catch (error) {
    console.error("Get by genre error:", error);
    return [];
  }
}

export async function getEpisodes(
  id: number,
  seasonNumber: number = 1
): Promise<Episode[]> {
  try {
    const url = buildURL(`/tv/${id}/season/${seasonNumber}`);
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get episodes failed");
    const data = await response.json();
    return data.episodes || [];
  } catch (error) {
    console.error("Get episodes error:", error);
    return [];
  }
}

export async function getAllEpisodes(id: number): Promise<Episode[]> {
  try {
    const detailUrl = buildURL(`/tv/${id}`);
    const detailResponse = await fetch(detailUrl);
    if (!detailResponse.ok) throw new Error("Get TV details failed");
    const tvDetail: TVDetail = await detailResponse.json();

    const seasonPromises = Array.from(
      { length: tvDetail.number_of_seasons },
      (_, i) => getEpisodes(id, i + 1)
    );

    const seasons = await Promise.all(seasonPromises);
    return seasons.flat();
  } catch (error) {
    console.error("Get all episodes error:", error);
    return [];
  }
}

export async function getGenres(
  type: "movie" | "tv" = "movie"
): Promise<Genre[]> {
  try {
    const url = buildURL(`/genre/${type}/list`);
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get genres failed");
    const data = await response.json();
    return data.genres || [];
  } catch (error) {
    console.error("Get genres error:", error);
    return [];
  }
}

export function generatePlayerURL(
  id: number,
  type: "movie" | "tv",
  options?: {
    season?: number;
    episode?: number;
    color?: string;
    autoPlay?: boolean;
    nextEpisode?: boolean;
    episodeSelector?: boolean;
    progress?: number;
  }
): string {
  let url = `https://www.vidking.net/embed/${type}/${id}`;

  if (type === "tv" && options?.season && options?.episode) {
    url += `/${options.season}/${options.episode}`;
  }

  const params = new URLSearchParams();
  if (options?.color) params.append("color", options.color.replace("#", ""));
  if (options?.autoPlay) params.append("autoPlay", "true");
  if (options?.nextEpisode && type === "tv")
    params.append("nextEpisode", "true");
  if (options?.episodeSelector && type === "tv")
    params.append("episodeSelector", "true");
  if (options?.progress) params.append("progress", String(options.progress));

  const queryString = params.toString();
  return queryString ? `${url}?${queryString}` : url;
}

export function getImageURL(
  path: string | null,
  size: "w500" | "w780" | "original" = "w500"
): string {
  if (!path) return "/placeholder.png";
  return `${TMDB_CONFIG.imageBaseURL}${size}${path}`;
}
