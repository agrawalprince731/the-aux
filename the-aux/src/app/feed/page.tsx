"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { FeedCard } from "@/components/feed/FeedCard";
import { GlowButton } from "@/components/ui/GlassCard";
import { mockFeedItems } from "@/lib/mock-data";
import { feedApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

const tabs = [
  { id: "forYou" as const, label: "For You", emoji: "✨" },
  { id: "following" as const, label: "Following", emoji: "👥" },
  { id: "trending" as const, label: "Trending", emoji: "🔥" },
];

export default function FeedPage() {
  const { activeTab, setActiveTab, isAuthenticated } = useStore();
  const [feedItems, setFeedItems] = useState(mockFeedItems);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchFeed = async () => {
      setLoading(true);
      try {
        const endpoint =
          activeTab === "trending"
            ? feedApi.getTrending("day")
            : feedApi.getFeed({ tab: activeTab });
        const res = await endpoint;
        if (res.data?.data && res.data.data.length > 0) {
          setFeedItems(res.data.data);
        }
      } catch {
        // Keep mock data on error
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, [activeTab, isAuthenticated]);

  return (
    <AppShell>
      <TopBar title="Feed" />

      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Feed Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? "bg-accent-purple/20 text-accent-purple border border-accent-purple/30"
                  : "glass text-text-secondary hover:text-text-primary"
              }`}
            >
              <span>{tab.emoji}</span>
              {tab.label}
            </motion.button>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
          {[
            { label: "Rate 🎵", href: "/search" },
            { label: "Shout 🗣️", href: "#" },
            { label: "Song Drop 💌", href: "#" },
            { label: "War ⚔️", href: "/wars" },
          ].map((action) => (
            <GlowButton
              key={action.label}
              variant="secondary"
              size="sm"
            >
              {action.label}
            </GlowButton>
          ))}
        </div>

        {/* Feed Items */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex flex-col items-center py-12">
              <div className="w-8 h-8 border-2 border-accent-purple/30 border-t-accent-purple rounded-full animate-spin mb-3" />
              <p className="text-sm text-text-muted">loading vibes...</p>
            </div>
          ) : (
            feedItems.map((item: any, index: number) => (
              <FeedCard key={item.id} item={item} index={index} />
            ))
          )}
        </div>

        {/* Load More */}
        <div className="flex justify-center py-8">
          <GlowButton variant="ghost">
            loading more vibes... ✨
          </GlowButton>
        </div>
      </div>
    </AppShell>
  );
}
