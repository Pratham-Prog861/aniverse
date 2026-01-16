import {
  VidKingMedia,
  MovieDetail,
  TVDetail,
  SearchResult,
  Episode,
  Genre,
} from "@/lib/types";

const VIDKING_CONFIG = {
  baseURL: "https://api.vidking.net/api",
  defaultParams: {
    page: 1,
    limit: 20,
  },
};

const ANIME_GENRES = [16];
const ANIME_KEYWORDS = ["anime", "manga", "ova", "special"];
const ANIME_ORIGIN_COUNTRY = "JP";

function buildURL(path: string, params?: Record<string, unknown>): string {
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  const cleanBaseURL = VIDKING_CONFIG.baseURL.endsWith("/")
    ? VIDKING_CONFIG.baseURL
    : `${VIDKING_CONFIG.baseURL}/`;
  const url = new URL(cleanPath, cleanBaseURL);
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
    const url = buildURL("/search", { query, type, page });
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
    const url = buildURL("/search/suggest", { query });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Search suggestions failed");
    const data = await response.json();
    return filterAnime(data.results || data);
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
    const url = buildURL("/detail", { id, type });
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
    const url = buildURL("/similar", { id, type, page });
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
    const url = buildURL("/list/trending", {
      type: type === "all" ? undefined : type,
      page,
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get trending failed");
    const data: SearchResult = await response.json();
    return filterAnime(data.results);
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
    const url = buildURL("/list/top", {
      type: type === "all" ? undefined : type,
      page,
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get top rated failed");
    const data: SearchResult = await response.json();
    return filterAnime(data.results);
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
    const url = buildURL("/list/recent", {
      type: type === "all" ? undefined : type,
      page,
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get recent failed");
    const data: SearchResult = await response.json();
    return filterAnime(data.results);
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
    const url = buildURL("/list", {
      type: type === "all" ? undefined : type,
      genre,
      page,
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

export async function getEpisodes(id: number): Promise<Episode[]> {
  try {
    const url = buildURL("/episodes", { id });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get episodes failed");
    const data = await response.json();
    return data.episodes || data;
  } catch (error) {
    console.error("Get episodes error:", error);
    return [];
  }
}

export async function getGenres(): Promise<Genre[]> {
  try {
    const url = buildURL("/genres");
    const response = await fetch(url);
    if (!response.ok) throw new Error("Get genres failed");
    const data = await response.json();
    return data.genres || data;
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
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
