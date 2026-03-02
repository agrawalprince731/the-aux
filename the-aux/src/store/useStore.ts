"use client";

import { create } from "zustand";
import {
  authApi,
  notificationApi,
  socialApi,
  clearTokens,
  getAccessToken,
  setTokens,
  type ApiUser,
} from "@/lib/api";

// Lightweight song shape for the audio player (works with both mock & API data)
export interface PlayableSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumArt: string;
  previewUrl?: string;
  duration?: number;
}

interface AppState {
  // Auth
  currentUser: ApiUser | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  login: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;

  // Feed
  activeTab: "forYou" | "following" | "trending";
  setActiveTab: (tab: "forYou" | "following" | "trending") => void;

  // Audio
  currentlyPlaying: PlayableSong | null;
  isPlaying: boolean;
  playSong: (song: PlayableSong) => void;
  pauseSong: () => void;
  stopSong: () => void;

  // UI
  isFabOpen: boolean;
  setFabOpen: (open: boolean) => void;
  activeModal: string | null;
  setActiveModal: (modal: string | null) => void;

  // Reactions
  reactToItem: (itemId: string, emoji: string, targetType?: string) => void;
  userReactions: Record<string, string[]>;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;

  // Notifications
  unreadCount: number;
  setUnreadCount: (count: number) => void;
  fetchUnreadCount: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  // ── Auth ───────────────────────────────────────────────────
  currentUser: null,
  isAuthenticated: false,
  authLoading: true,

  login: async (accessToken, refreshToken) => {
    setTokens(accessToken, refreshToken);
    try {
      const res = await authApi.getMe();
      set({
        currentUser: res.data.data,
        isAuthenticated: true,
        authLoading: false,
      });
    } catch {
      clearTokens();
      set({ currentUser: null, isAuthenticated: false, authLoading: false });
    }
  },

  logout: () => {
    authApi.logout().catch(() => {});
    clearTokens();
    set({ currentUser: null, isAuthenticated: false });
    if (typeof window !== "undefined") {
      window.location.href = "/auth/login";
    }
  },

  loadUser: async () => {
    const token = getAccessToken();
    if (!token) {
      set({ authLoading: false });
      return;
    }
    try {
      const res = await authApi.getMe();
      set({
        currentUser: res.data.data,
        isAuthenticated: true,
        authLoading: false,
      });
      // Also fetch unread notification count
      get().fetchUnreadCount();
    } catch {
      clearTokens();
      set({ currentUser: null, isAuthenticated: false, authLoading: false });
    }
  },

  // ── Feed ───────────────────────────────────────────────────
  activeTab: "forYou",
  setActiveTab: (tab) => set({ activeTab: tab }),

  // ── Audio ──────────────────────────────────────────────────
  currentlyPlaying: null,
  isPlaying: false,
  playSong: (song) => set({ currentlyPlaying: song, isPlaying: true }),
  pauseSong: () => set({ isPlaying: false }),
  stopSong: () => set({ currentlyPlaying: null, isPlaying: false }),

  // ── UI ─────────────────────────────────────────────────────
  isFabOpen: false,
  setFabOpen: (open) => set({ isFabOpen: open }),
  activeModal: null,
  setActiveModal: (modal) => set({ activeModal: modal }),

  // ── Reactions ──────────────────────────────────────────────
  userReactions: {},
  reactToItem: (itemId, emoji, targetType = "feedItem") => {
    set((state) => {
      const existing = state.userReactions[itemId] || [];
      const hasReacted = existing.includes(emoji);
      return {
        userReactions: {
          ...state.userReactions,
          [itemId]: hasReacted
            ? existing.filter((e) => e !== emoji)
            : [...existing, emoji],
        },
      };
    });
    // Fire the API call in the background
    const existing = get().userReactions[itemId] || [];
    if (existing.includes(emoji)) {
      socialApi.removeReaction(targetType, itemId, emoji).catch(() => {});
    } else {
      socialApi.react(targetType, itemId, emoji).catch(() => {});
    }
  },

  // ── Search ─────────────────────────────────────────────────
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),
  recentSearches: [],
  addRecentSearch: (query) =>
    set((state) => ({
      recentSearches: [
        query,
        ...state.recentSearches.filter((s) => s !== query),
      ].slice(0, 8),
    })),

  // ── Notifications ──────────────────────────────────────────
  unreadCount: 0,
  setUnreadCount: (count) => set({ unreadCount: count }),
  fetchUnreadCount: async () => {
    try {
      const res = await notificationApi.getUnreadCount();
      set({ unreadCount: res.data.data.count });
    } catch {
      // silently ignore
    }
  },
}));
