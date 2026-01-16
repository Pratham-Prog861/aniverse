import { create } from "zustand";
import { persist } from "zustand/middleware";
import { WatchHistory, Favorite, PlayerEvent } from "@/lib/types";

interface PlayerState {
  currentMedia: {
    id: number;
    type: "movie" | "tv";
    season?: number;
    episode?: number;
  } | null;
  progress: number;
  duration: number;
  isPlaying: boolean;
  setCurrentMedia: (media: PlayerState["currentMedia"]) => void;
  updateProgress: (progress: number, duration: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  handlePlayerEvent: (event: PlayerEvent) => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      currentMedia: null,
      progress: 0,
      duration: 0,
      isPlaying: false,

      setCurrentMedia: (media) => set({ currentMedia: media }),

      updateProgress: (progress, duration) => set({ progress, duration }),

      setIsPlaying: (isPlaying) => set({ isPlaying }),

      handlePlayerEvent: (event) => {
        const { data } = event;
        set({
          progress: data.currentTime,
          duration: data.duration,
          isPlaying: data.event === "play",
        });

        if (data.event === "timeupdate" || data.event === "pause") {
          const userStore = useUserStore.getState();
          userStore.updateWatchHistory({
            id: parseInt(data.id),
            type: data.mediaType,
            progress: data.currentTime,
            duration: data.duration,
            season: data.season,
            episode: data.episode,
          });
        }
      },
    }),
    {
      name: "player-storage",
    }
  )
);

interface UserState {
  watchHistory: WatchHistory[];
  favorites: Favorite[];
  watchlist: Favorite[];

  addToWatchHistory: (item: Omit<WatchHistory, "timestamp">) => void;
  updateWatchHistory: (update: {
    id: number;
    type: "movie" | "tv";
    progress: number;
    duration: number;
    season?: number;
    episode?: number;
  }) => void;
  getWatchProgress: (
    id: number,
    type: "movie" | "tv",
    season?: number,
    episode?: number
  ) => number;
  clearWatchHistory: () => void;

  addToFavorites: (item: Omit<Favorite, "addedAt">) => void;
  removeFromFavorites: (id: number, type: "movie" | "tv") => void;
  isFavorite: (id: number, type: "movie" | "tv") => boolean;

  addToWatchlist: (item: Omit<Favorite, "addedAt">) => void;
  removeFromWatchlist: (id: number, type: "movie" | "tv") => void;
  isInWatchlist: (id: number, type: "movie" | "tv") => boolean;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      watchHistory: [],
      favorites: [],
      watchlist: [],

      addToWatchHistory: (item) => {
        const state = get();
        const exists = state.watchHistory.findIndex(
          (h) => h.id === item.id && h.type === item.type
        );

        const newItem: WatchHistory = {
          ...item,
          timestamp: Date.now(),
        };

        if (exists >= 0) {
          const updated = [...state.watchHistory];
          updated[exists] = newItem;
          set({ watchHistory: updated });
        } else {
          set({ watchHistory: [newItem, ...state.watchHistory].slice(0, 50) });
        }
      },

      updateWatchHistory: (update) => {
        const state = get();
        const exists = state.watchHistory.find(
          (h) =>
            h.id === update.id &&
            h.type === update.type &&
            (update.season === undefined || h.season === update.season) &&
            (update.episode === undefined || h.episode === update.episode)
        );

        if (exists) {
          const updated = state.watchHistory.map((h) =>
            h.id === update.id &&
            h.type === update.type &&
            (update.season === undefined || h.season === update.season) &&
            (update.episode === undefined || h.episode === update.episode)
              ? {
                  ...h,
                  progress: update.progress,
                  duration: update.duration,
                  timestamp: Date.now(),
                }
              : h
          );
          set({ watchHistory: updated });
        }
      },

      getWatchProgress: (id, type, season, episode) => {
        const state = get();
        const item = state.watchHistory.find(
          (h) =>
            h.id === id &&
            h.type === type &&
            (season === undefined || h.season === season) &&
            (episode === undefined || h.episode === episode)
        );
        return item ? (item.progress / (item.duration || 1)) * 100 : 0;
      },

      clearWatchHistory: () => set({ watchHistory: [] }),

      addToFavorites: (item) => {
        const state = get();
        if (
          !state.favorites.some((f) => f.id === item.id && f.type === item.type)
        ) {
          set({
            favorites: [...state.favorites, { ...item, addedAt: Date.now() }],
          });
        }
      },

      removeFromFavorites: (id, type) => {
        const state = get();
        set({
          favorites: state.favorites.filter(
            (f) => !(f.id === id && f.type === type)
          ),
        });
      },

      isFavorite: (id, type) => {
        const state = get();
        return state.favorites.some((f) => f.id === id && f.type === type);
      },

      addToWatchlist: (item) => {
        const state = get();
        if (
          !state.watchlist.some((w) => w.id === item.id && w.type === item.type)
        ) {
          set({
            watchlist: [...state.watchlist, { ...item, addedAt: Date.now() }],
          });
        }
      },

      removeFromWatchlist: (id, type) => {
        const state = get();
        set({
          watchlist: state.watchlist.filter(
            (w) => !(w.id === id && w.type === type)
          ),
        });
      },

      isInWatchlist: (id, type) => {
        const state = get();
        return state.watchlist.some((w) => w.id === id && w.type === type);
      },
    }),
    {
      name: "user-storage",
    }
  )
);

interface UIState {
  theme: "light" | "dark";
  layout: "grid" | "list";
  sidebarOpen: boolean;
  searchOpen: boolean;

  toggleTheme: () => void;
  setLayout: (layout: "grid" | "list") => void;
  toggleSidebar: () => void;
  setSearchOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: "dark",
      layout: "grid",
      sidebarOpen: false,
      searchOpen: false,

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),

      setLayout: (layout) => set({ layout }),

      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setSearchOpen: (open) => set({ searchOpen: open }),
    }),
    {
      name: "ui-storage",
    }
  )
);
