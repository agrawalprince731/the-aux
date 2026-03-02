import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/**
 * Axios instance pre-configured for The Aux API
 */
export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Token helpers ──────────────────────────────────────────────
export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("aux_access_token");
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("aux_refresh_token");
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem("aux_access_token", access);
  localStorage.setItem("aux_refresh_token", refresh);
}

export function clearTokens() {
  localStorage.removeItem("aux_access_token");
  localStorage.removeItem("aux_refresh_token");
}

// ── Request interceptor — attach JWT ───────────────────────────
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor — auto-refresh on 401 ────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((p) => {
    if (error) {
      p.reject(error);
    } else {
      p.resolve(token);
    }
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Only attempt refresh on 401 and if we haven't already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearTokens();
        if (typeof window !== "undefined") {
          window.location.href = "/auth/login";
        }
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });
        const newAccess = data.data.accessToken;
        const newRefresh = data.data.refreshToken;
        setTokens(newAccess, newRefresh);
        processQueue(null, newAccess);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearTokens();
        if (typeof window !== "undefined") {
          window.location.href = "/auth/login";
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ── Generic API response type ──────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  success: false;
  error: string;
  details?: unknown;
}

// ── Auth endpoints ─────────────────────────────────────────────
export const authApi = {
  getSpotifyUrl: () =>
    api.get<ApiResponse<{ authUrl: string }>>("/auth/spotify"),

  exchangeCode: (code: string) =>
    api.post<ApiResponse<{ accessToken: string; refreshToken: string }>>("/auth/spotify/exchange", { code }),

  refresh: (refreshToken: string) =>
    api.post<ApiResponse<{ accessToken: string; refreshToken: string; user: ApiUser }>>("/auth/refresh", { refreshToken }),

  logout: () => api.post("/auth/logout"),

  getMe: () => api.get<ApiResponse<ApiUser>>("/auth/me"),
};

// ── User endpoints ─────────────────────────────────────────────
export const userApi = {
  getProfile: (username: string) =>
    api.get<ApiResponse<ApiUser>>(`/users/${username}`),

  updateProfile: (data: Partial<UpdateProfilePayload>) =>
    api.put<ApiResponse<ApiUser>>("/users/me", data),

  getStats: (username: string) =>
    api.get<ApiResponse<UserStats>>(`/users/${username}/stats`),

  getRatings: (username: string, params?: Record<string, string>) =>
    api.get(`/users/${username}/ratings`, { params }),

  getReviews: (username: string, params?: Record<string, string>) =>
    api.get(`/users/${username}/reviews`, { params }),

  getLists: (username: string) =>
    api.get(`/users/${username}/lists`),

  getFollowers: (username: string, params?: Record<string, string>) =>
    api.get(`/users/${username}/followers`, { params }),

  getFollowing: (username: string, params?: Record<string, string>) =>
    api.get(`/users/${username}/following`, { params }),

  getBadges: (username: string) =>
    api.get(`/users/${username}/badges`),
};

// ── Social endpoints ───────────────────────────────────────────
export const socialApi = {
  follow: (userId: string) =>
    api.post(`/social/follow/${userId}`),

  unfollow: (userId: string) =>
    api.delete(`/social/follow/${userId}`),

  react: (targetType: string, targetId: string, emoji: string) =>
    api.post("/social/react", { targetType, targetId, emoji }),

  removeReaction: (targetType: string, targetId: string, emoji: string) =>
    api.delete("/social/react", { data: { targetType, targetId, emoji } }),
};

// ── Feed endpoints ─────────────────────────────────────────────
export const feedApi = {
  getFeed: (params?: Record<string, string>) =>
    api.get("/feed", { params }),

  getTrending: (period?: string) =>
    api.get("/feed/trending", { params: { period } }),
};

// ── Music endpoints ────────────────────────────────────────────
export const musicApi = {
  search: (q: string, type = "track", limit = 20) =>
    api.get("/music/search", { params: { q, type, limit } }),

  getBySpotifyId: (spotifyId: string) =>
    api.get(`/music/${spotifyId}`),

  getRatings: (spotifyId: string, params?: Record<string, string>) =>
    api.get(`/music/${spotifyId}/ratings`, { params }),

  getReviews: (spotifyId: string, params?: Record<string, string>) =>
    api.get(`/music/${spotifyId}/reviews`, { params }),

  getVibeTags: (spotifyId: string) =>
    api.get(`/music/${spotifyId}/vibe-tags`),

  addVibeTag: (spotifyId: string, tag: string) =>
    api.post(`/music/${spotifyId}/vibe-tags`, { tag }),

  getSimilar: (spotifyId: string) =>
    api.get(`/music/${spotifyId}/similar`),
};

// ── Rating endpoints ───────────────────────────────────────────
export const ratingApi = {
  create: (data: { musicItemId: string; score: number; review?: string }) =>
    api.post("/ratings", data),

  remove: (musicItemId: string) =>
    api.delete(`/ratings/${musicItemId}`),
};

// ── Review endpoints ───────────────────────────────────────────
export const reviewApi = {
  create: (data: { musicItemId: string; content: string; rating?: number }) =>
    api.post("/reviews", data),

  update: (id: string, data: { content?: string; rating?: number }) =>
    api.put(`/reviews/${id}`, data),

  remove: (id: string) =>
    api.delete(`/reviews/${id}`),
};

// ── List endpoints ─────────────────────────────────────────────
export const listApi = {
  browse: (params?: Record<string, string>) =>
    api.get("/lists", { params }),

  getById: (id: string) =>
    api.get(`/lists/${id}`),

  create: (data: { title: string; description?: string; isPublic?: boolean; items?: string[] }) =>
    api.post("/lists", data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/lists/${id}`, data),

  remove: (id: string) =>
    api.delete(`/lists/${id}`),

  like: (id: string) =>
    api.post(`/lists/${id}/like`),

  unlike: (id: string) =>
    api.delete(`/lists/${id}/like`),
};

// ── War endpoints ──────────────────────────────────────────────
export const warApi = {
  browse: (params?: Record<string, string>) =>
    api.get("/wars", { params }),

  getById: (id: string) =>
    api.get(`/wars/${id}`),

  create: (data: { songASpotifyId: string; songBSpotifyId: string; duration?: number }) =>
    api.post("/wars", data),

  vote: (id: string, winner: "A" | "B") =>
    api.post(`/wars/${id}/vote`, { winner }),
};

// ── Circle endpoints ───────────────────────────────────────────
export const circleApi = {
  browse: (params?: Record<string, string>) =>
    api.get("/circles", { params }),

  getById: (id: string) =>
    api.get(`/circles/${id}`),

  create: (data: { name: string; description?: string; vibe?: string; maxMembers?: number }) =>
    api.post("/circles", data),

  join: (id: string) =>
    api.post(`/circles/${id}/join`),

  leave: (id: string) =>
    api.post(`/circles/${id}/leave`),
};

// ── Notification endpoints ─────────────────────────────────────
export const notificationApi = {
  getAll: (params?: Record<string, string>) =>
    api.get("/notifications", { params }),

  markRead: (id: string) =>
    api.post(`/notifications/${id}/read`),

  markAllRead: () =>
    api.post("/notifications/read-all"),

  getUnreadCount: () =>
    api.get<ApiResponse<{ count: number }>>("/notifications/unread-count"),
};

// ── Discover endpoints ─────────────────────────────────────────
export const discoverApi = {
  getTrending: () =>
    api.get("/discover/trending"),

  getRoulette: () =>
    api.get("/discover/roulette"),

  getBlindListen: () =>
    api.get("/discover/blind-listen"),

  revealBlindListen: (id: string) =>
    api.post(`/discover/blind-listen/${id}/reveal`),

  getByVibe: (tag: string, params?: Record<string, string>) =>
    api.get(`/discover/vibe/${tag}`, { params }),

  getAllVibeTags: () =>
    api.get("/discover/vibe-tags"),

  getDaily: () =>
    api.get("/discover/daily"),

  getHoroscope: () =>
    api.get("/discover/horoscope"),
};

// ── Shout endpoints ────────────────────────────────────────────
export const shoutApi = {
  browse: (params?: Record<string, string>) =>
    api.get("/shouts", { params }),

  create: (data: { content: string; targetUserId?: string }) =>
    api.post("/shouts", data),
};

// ── Search endpoints ───────────────────────────────────────────
export const searchApi = {
  search: (q: string, params?: Record<string, string>) =>
    api.get("/search", { params: { q, ...params } }),
};

// ── Party endpoints ────────────────────────────────────────────
export const partyApi = {
  getById: (id: string) =>
    api.get(`/party/${id}`),

  create: (data: { name: string }) =>
    api.post("/party", data),
};

// ── Wrapped endpoints ──────────────────────────────────────────
export const wrappedApi = {
  get: () =>
    api.get("/users/me/wrapped"),
};

// ── Types ──────────────────────────────────────────────────────
export interface ApiUser {
  id: string;
  spotifyId: string;
  username: string;
  displayName: string | null;
  email: string | null;
  avatarUrl: string | null;
  bio: string | null;
  pronouns: string | null;
  favoriteGenres: string[];
  vibes: string[];
  auraColors: string[];
  musicPersonality: string | null;
  isOnboardingComplete: boolean;
  isPremium: boolean;
  lastActiveAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  badges?: Array<{ badge: { id: string; name: string; icon: string; description: string } }>;
  _count?: {
    ratings: number;
    reviews: number;
    followers: number;
    following: number;
    lists: number;
  };
}

export interface UpdateProfilePayload {
  displayName: string;
  bio: string;
  pronouns: string;
  favoriteGenres: string[];
  vibes: string[];
}

export interface UserStats {
  totalRatings: number;
  totalReviews: number;
  averageRating: number;
  topGenres: Array<{ genre: string; count: number }>;
  ratingsOverTime: Array<{ date: string; count: number }>;
}
