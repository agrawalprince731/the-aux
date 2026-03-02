"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { GlowButton, GlassCard, SectionHeader } from "@/components/ui/GlassCard";
import { UserAvatar } from "@/components/ui/UserCard";
import { GenrePill } from "@/components/ui/VibeTag";
import { mockUsers, mockRoasts } from "@/lib/mock-data";
import { shoutApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Flame, ArrowUp, Crown, Shield } from "lucide-react";

export default function RoastPage() {
  const [tab, setTab] = useState<"browse" | "submit" | "leaderboard">("browse");
  const { currentUser, isAuthenticated } = useStore();
  const [roasts, setRoasts] = useState<any[]>(mockRoasts);
  const [submitting, setSubmitting] = useState(false);
  const [roastText, setRoastText] = useState("");

  // Fetch shouts from API as roasts
  useEffect(() => {
    if (!isAuthenticated) return;
    shoutApi.browse().then((res) => {
      const data = res.data?.data;
      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map((s: any) => ({
          id: s.id,
          target: {
            id: s.user?.id || "",
            username: s.user?.username || "unknown",
            displayName: s.user?.displayName || "Unknown",
            avatar: s.user?.avatarUrl || "/default-avatar.png",
            topGenres: [],
            musicPersonality: "",
          },
          roaster: s.user ? {
            id: s.user.id,
            username: s.user.username,
            displayName: s.user.displayName || "Unknown",
            avatar: s.user.avatarUrl || "/default-avatar.png",
            topGenres: [],
          } : mockRoasts[0].roaster,
          text: s.content,
          upvotes: s._count?.reactions || 0,
          timestamp: new Date(s.createdAt),
        }));
        setRoasts(mapped);
      }
    }).catch(() => {});
  }, [isAuthenticated]);

  const handleSubmitRoast = async () => {
    if (!roastText.trim()) return;
    setSubmitting(true);
    try {
      await shoutApi.create({ content: roastText });
      setRoastText("");
      // Refresh list
      const res = await shoutApi.browse();
      if (res.data?.data) {
        setRoasts(res.data.data.map((s: any) => ({
          id: s.id,
          target: { id: s.user?.id, username: s.user?.username, displayName: s.user?.displayName, avatar: s.user?.avatarUrl || "/default-avatar.png", topGenres: [], musicPersonality: "" },
          roaster: { id: s.user?.id, username: s.user?.username, displayName: s.user?.displayName, avatar: s.user?.avatarUrl || "/default-avatar.png", topGenres: [] },
          text: s.content,
          upvotes: s._count?.reactions || 0,
          timestamp: new Date(s.createdAt),
        })));
      }
    } catch { /* ignore */ }
    setSubmitting(false);
  };

  // Use current user for "submit" tab preview
  const previewUser = currentUser ? {
    avatar: currentUser.avatarUrl || "/default-avatar.png",
    displayName: currentUser.displayName || currentUser.username,
    musicPersonality: currentUser.musicPersonality || "Music Lover",
    topGenres: currentUser.favoriteGenres || [],
  } : {
    avatar: mockUsers[0].avatar,
    displayName: mockUsers[0].displayName,
    musicPersonality: mockUsers[0].musicPersonality,
    topGenres: mockUsers[0].topGenres,
  };

  return (
    <AppShell>
      <TopBar title="Roast My Taste 🔥" />

      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Header */}
        <div className="text-center mb-6">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold font-display mb-2"
          >
            <span className="gradient-text">Roast My Taste</span> 🔥
          </motion.h1>
          <p className="text-sm text-text-secondary">
            submit your profile and prepare to be emotionally destroyed
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 justify-center">
          {[
            { id: "browse" as const, label: "Fresh Roasts", emoji: "🔥" },
            { id: "submit" as const, label: "Get Roasted", emoji: "🎯" },
            { id: "leaderboard" as const, label: "Leaderboard", emoji: "👑" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                tab === t.id
                  ? "bg-accent-pink/20 text-accent-pink border border-accent-pink/30"
                  : "glass text-text-secondary hover:text-text-primary"
              }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>

        {tab === "browse" && (
          <div className="space-y-4">
            {roasts.map((roast, i) => (
              <motion.div
                key={roast.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <GlassCard>
                  {/* Target */}
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-white/5">
                    <UserAvatar user={roast.target} size="sm" />
                    <div>
                      <p className="text-xs text-text-muted">🎯 roasting</p>
                      <Link
                        href={`/profile/${roast.target.username}`}
                        className="text-sm font-semibold text-text-primary hover:text-accent-purple"
                      >
                        {roast.target.displayName}
                      </Link>
                    </div>
                    <div className="ml-auto flex gap-1">
                      {roast.target.topGenres.slice(0, 2).map((g: any) => (
                        <GenrePill key={g} genre={g} />
                      ))}
                    </div>
                  </div>

                  {/* Roast */}
                  <p className="text-sm text-text-primary mb-3 leading-relaxed">
                    {roast.text}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserAvatar user={roast.roaster} size="sm" />
                      <span className="text-xs text-text-secondary">
                        @{roast.roaster.username}
                      </span>
                    </div>
                    <motion.button
                      whileTap={{ scale: 1.2 }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-full glass hover:bg-accent-orange/10 transition-colors"
                    >
                      <ArrowUp size={14} className="text-accent-orange" />
                      <span className="text-xs font-mono text-accent-orange">
                        {roast.upvotes}
                      </span>
                    </motion.button>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}

        {tab === "submit" && (
          <GlassCard className="text-center py-8">
            <span className="text-5xl block mb-4">🎯</span>
            <h3 className="text-lg font-bold font-display text-text-primary mb-2">
              Ready to be roasted?
            </h3>
            <p className="text-sm text-text-secondary mb-6 max-w-sm mx-auto">
              your profile will be shown to the community with your top genres and listening habits. 
              brace yourself.
            </p>

            <div className="glass rounded-2xl p-6 max-w-sm mx-auto mb-6">
              <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-3 glow-pink">
                <Image
                  src={previewUser.avatar}
                  alt=""
                  width={80}
                  height={80}
                  className="object-cover w-full h-full"
                />
              </div>
              <p className="font-bold text-text-primary">{previewUser.displayName}</p>
              <p className="text-xs text-text-secondary mb-3">
                {previewUser.musicPersonality}
              </p>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {previewUser.topGenres.map((g: string) => (
                  <GenrePill key={g} genre={g} />
                ))}
              </div>
            </div>

            <textarea
              value={roastText}
              onChange={(e) => setRoastText(e.target.value)}
              placeholder="drop your hottest take... 🔥"
              maxLength={280}
              className="w-full max-w-sm mx-auto block p-3 glass rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-pink/30 resize-none h-24 mb-4"
            />

            <GlowButton size="lg" onClick={handleSubmitRoast} disabled={submitting || !roastText.trim()}>
              <Flame size={18} className="inline mr-2" />
              {submitting ? "Posting..." : "Submit for Roasting 🔥"}
            </GlowButton>

            <p className="text-xs text-text-muted mt-4">
              by submitting, you accept that your taste will be absolutely demolished 💀
            </p>
          </GlassCard>
        )}

        {tab === "leaderboard" && (
          <div className="space-y-4">
            <SectionHeader title="Most Roasted 🎯" emoji="" />
            {mockUsers.slice(0, 4).map((user, i) => (
              <GlassCard key={user.id} className="flex items-center gap-3">
                <span className="text-lg font-bold font-mono text-text-muted w-8">
                  #{i + 1}
                </span>
                <UserAvatar user={user} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary">
                    {user.displayName}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {user.musicPersonality}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold font-mono text-accent-pink">
                    {Math.floor(Math.random() * 50 + 10)} roasts
                  </p>
                </div>
              </GlassCard>
            ))}

            <SectionHeader title="Best Roasters 👑" emoji="" />
            {mockUsers.slice(2, 6).map((user, i) => (
              <GlassCard key={user.id} className="flex items-center gap-3">
                <span className="text-lg font-bold font-mono text-text-muted w-8">
                  #{i + 1}
                </span>
                <UserAvatar user={user} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary">
                    {user.displayName}
                  </p>
                  <p className="text-xs text-text-secondary">@{user.username}</p>
                </div>
                <div className="text-right flex items-center gap-1">
                  <Crown size={14} className="text-yellow-400" />
                  <p className="text-sm font-bold font-mono text-yellow-400">
                    {Math.floor(Math.random() * 1000 + 200)}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
