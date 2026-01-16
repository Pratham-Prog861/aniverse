export interface VidKingMedia {
  id: number;
  title: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  popularity: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: "movie" | "tv";
  genre_ids?: number[];
  genres?: Genre[];
  original_language: string;
  origin_country?: string[];
  adult?: boolean;
}

export interface MovieDetail extends VidKingMedia {
  runtime: number;
  budget: number;
  revenue: number;
  status: string;
  tagline: string;
  production_companies: ProductionCompany[];
  production_countries: ProductionCountry[];
  spoken_languages: SpokenLanguage[];
}

export interface TVDetail extends VidKingMedia {
  number_of_episodes: number;
  number_of_seasons: number;
  episode_run_time: number[];
  status: string;
  type: string;
  last_air_date: string;
  next_episode_to_air?: Episode;
  seasons?: Season[];
  production_companies: ProductionCompany[];
  created_by: Creator[];
  networks: Network[];
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date: string;
  still_path: string | null;
  vote_average: number;
  vote_count: number;
  runtime?: number;
}

export interface Season {
  id: number;
  name: string;
  overview: string;
  season_number: number;
  episode_count: number;
  air_date: string;
  poster_path: string | null;
}

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  iso_639_1: string;
  name: string;
}

export interface Network {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface Creator {
  id: number;
  name: string;
  profile_path: string | null;
}

export interface SearchResult {
  page: number;
  results: VidKingMedia[];
  total_pages: number;
  total_results: number;
}

export interface WatchHistory {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  progress: number;
  timestamp: number;
  episode?: number;
  season?: number;
  duration?: number;
}

export interface Favorite {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  addedAt: number;
}

export interface PlayerEvent {
  type: "PLAYER_EVENT";
  data: {
    event: "timeupdate" | "play" | "pause" | "ended" | "seeked";
    currentTime: number;
    duration: number;
    progress: number;
    id: string;
    mediaType: "movie" | "tv";
    season?: number;
    episode?: number;
    timestamp: number;
  };
}
