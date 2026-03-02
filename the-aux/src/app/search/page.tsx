"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { SongCard } from "@/components/ui/AlbumCard";
import { UserCard } from "@/components/ui/UserCard";
import { EmptyState } from "@/components/ui/GlassCard";
import { mockSongs, mockUsers, trendingSearches } from "@/lib/mock-data";
import { musicApi, searchApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion, AnimatePresence } from "framer-motion";
import { Search as SearchIcon, X, TrendingUp, Clock } from "lucide-react";
import { useState, useEffect, useRef } from "react";

export default function SearchPage() {
  const { searchQuery, setSearchQuery, recentSearches, addRecentSearch, isAuthenticated } = useStore();
  const [activeTab, setActiveTab] = useState<"songs" | "albums" | "artists" | "users" | "lists">("songs");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [userResults, setUserResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>(null);

  // Search API with debounce
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setUserResults([]);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      if (!isAuthenticated) {
        // Fall back to mock local search
        setSearchResults(
          mockSongs.filter(
            (s) =>
              s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              s.artist.toLowerCase().includes(searchQuery.toLowerCase())
          )
        );
        setUserResults(
          mockUsers.filter(
            (u) =>
              u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
              u.displayName.toLowerCase().includes(searchQuery.toLowerCase())
          )
        );
        return;
      }

      setSearchLoading(true);
      try {
        const [musicRes, globalRes] = await Promise.allSettled([
          musicApi.search(searchQuery, activeTab === "users" ? "track" : "track"),
          searchApi.search(searchQuery),
        ]);
        if (musicRes.status === "fulfilled" && musicRes.value.data?.data) {
          setSearchResults(musicRes.value.data.data.items || musicRes.value.data.data || []);
        }
        if (globalRes.status === "fulfilled" && globalRes.value.data?.data?.users) {
          setUserResults(globalRes.value.data.data.users || []);
        }
      } catch {
        // Fall back to mock search
        setSearchResults(
          mockSongs.filter(
            (s) =>
              s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              s.artist.toLowerCase().includes(searchQuery.toLowerCase())
          )
        );
      } finally {
        setSearchLoading(false);
      }
    }, 400);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchQuery, activeTab, isAuthenticated]);

  const filteredSongs = searchResults.length > 0 ? searchResults : (searchQuery ? mockSongs.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.album.toLowerCase().includes(searchQuery.toLowerCase())
  ) : []);

  const filteredUsers = userResults.length > 0 ? userResults : (searchQuery ? mockUsers.filter(
    (u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  ) : []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) addRecentSearch(query.trim());
  };

  return (
    <AppShell>
      <TopBar title="Search" />

      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Search Bar */}
        <div className="relative mb-6">
          <SearchIcon
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch(searchQuery)}
            placeholder="search songs, albums, artists, people..."
            className="w-full pl-11 pr-10 py-3 glass rounded-2xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-purple/30 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {searchQuery ? (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Tabs */}
              <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar">
                {(["songs", "albums", "artists", "users", "lists"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize whitespace-nowrap transition-all ${
                      activeTab === tab
                        ? "bg-accent-purple/20 text-accent-purple border border-accent-purple/30"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Results */}
              {activeTab === "songs" || activeTab === "albums" || activeTab === "artists" ? (
                <div className="space-y-2">
                  {filteredSongs.length > 0 ? (
                    filteredSongs.map((song: any) => (
                      <SongCard key={song.id} song={song} />
                    ))
                  ) : (
                    <EmptyState
                      emoji="💀"
                      title="nothing found"
                      description="even Spotify couldn't find that one 💀"
                    />
                  )}
                </div>
              ) : activeTab === "users" ? (
                <div className="space-y-2">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user: any) => (
                      <UserCard key={user.id} user={user} showCompat compat={Math.floor(Math.random() * 40) + 60} />
                    ))
                  ) : (
                    <EmptyState
                      emoji="👀"
                      title="no people found"
                      description="they might be lurking... or they don't exist"
                    />
                  )}
                </div>
              ) : (
                <EmptyState
                  emoji="📋"
                  title="no lists found"
                  description="try a different search bestie"
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock size={14} className="text-text-muted" />
                    <span className="text-sm font-medium text-text-secondary">
                      Recent
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((query) => (
                      <button
                        key={query}
                        onClick={() => handleSearch(query)}
                        className="px-3 py-1.5 glass rounded-full text-xs text-text-secondary hover:text-text-primary transition-colors"
                      >
                        {query}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending Searches */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp size={14} className="text-accent-pink" />
                  <span className="text-sm font-medium text-text-secondary">
                    Trending
                  </span>
                </div>
                <div className="space-y-1">
                  {trendingSearches.map((query, i) => (
                    <motion.button
                      key={query}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => handleSearch(query)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left"
                    >
                      <span className="text-xs font-mono text-text-muted w-5">
                        {i + 1}
                      </span>
                      <span className="text-sm text-text-primary">
                        {query}
                      </span>
                      {i < 3 && (
                        <span className="text-xs">🔥</span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
