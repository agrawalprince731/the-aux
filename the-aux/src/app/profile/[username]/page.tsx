"use client";

import AppShell from "@/components/layout/AppShell";
import { AlbumCard } from "@/components/ui/AlbumCard";
import { GlowButton, GlassCard, SectionHeader } from "@/components/ui/GlassCard";
import { RatingDisplay } from "@/components/ui/RatingInput";
import { GenrePill } from "@/components/ui/VibeTag";
import { mockUsers, mockSongs, mockFeedItems } from "@/lib/mock-data";
import { userApi, socialApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { use, useState, useEffect } from "react";
import {
  ArrowLeft,
  Settings,
  Music,
  Star,
  MessageSquare,
  List,
  BarChart3,
  Award,
  UserPlus,
  UserCheck,
} from "lucide-react";

const profileTabs = [
  { id: "ratings", label: "Ratings", icon: Star, emoji: "🎵" },
  { id: "reviews", label: "Reviews", icon: MessageSquare, emoji: "✍️" },
  { id: "lists", label: "Lists", icon: List, emoji: "📋" },
  { id: "shouts", label: "Shouts", icon: MessageSquare, emoji: "🗣️" },
  { id: "stats", label: "Stats", icon: BarChart3, emoji: "📊" },
  { id: "badges", label: "Badges", icon: Award, emoji: "🏅" },
];

const tasteRadarData = [
  { label: "Energy", value: 78 },
  { label: "Dance", value: 65 },
  { label: "Valence", value: 45 },
  { label: "Acoustic", value: 30 },
  { label: "Instrumental", value: 20 },
  { label: "Tempo", value: 70 },
];

const mockBadges = [
  { emoji: "🎵", title: "First Rate", desc: "Rated your first song" },
  { emoji: "🔥", title: "Hot Takes", desc: "10 reviews with 50+ reactions" },
  { emoji: "⚔️", title: "War Lord", desc: "Won 5 song wars" },
  { emoji: "👑", title: "Taste Maker", desc: "100+ followers" },
  { emoji: "🌙", title: "Night Owl", desc: "Active at 3am" },
  { emoji: "💀", title: "Roast Master", desc: "Best roaster of the week" },
  { emoji: "🎧", title: "Listener", desc: "1000+ songs played" },
  { emoji: "📋", title: "Curator", desc: "Created 10 lists" },
];

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const { currentUser, isAuthenticated } = useStore();
  const mockUser = mockUsers.find((u) => u.username === username) || mockUsers[0];

  // Profile data state — starts with mock, gets replaced by API data
  const [user, setUser] = useState<any>(mockUser);
  const [activeTab, setActiveTab] = useState("ratings");
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    userApi.getProfile(username)
      .then((res) => {
        if (res.data?.data) {
          const p = res.data.data;
          setUser({
            ...p,
            avatar: p.avatarUrl || mockUser.avatar,
            displayName: p.displayName || p.username,
            bio: p.bio || "",
            pronouns: p.pronouns || "",
            auraColors: p.auraColors?.length ? p.auraColors : mockUser.auraColors,
            musicPersonality: p.musicPersonality || mockUser.musicPersonality,
            topGenres: p.favoriteGenres?.length ? p.favoriteGenres : mockUser.topGenres,
            followers: p._count?.followers ?? mockUser.followers,
            following: p._count?.following ?? mockUser.following,
            ratings: p._count?.ratings ?? mockUser.ratings,
            reviews: p._count?.reviews ?? mockUser.reviews,
            nowPlaying: (p as any).nowPlaying || null,
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [username, isAuthenticated]);

  const handleFollowToggle = async () => {
    setIsFollowing(!isFollowing);
    try {
      if (isFollowing) {
        await socialApi.unfollow(user.id);
      } else {
        await socialApi.follow(user.id);
      }
    } catch {
      setIsFollowing(isFollowing); // revert
    }
  };

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto">
        {/* Header Background */}
        <div className="relative h-48 md:h-56 overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${user.auraColors[0]}40, ${user.auraColors[1] || user.auraColors[0]}40, ${user.auraColors[2] || user.auraColors[0]}20)`,
            }}
          />
          <motion.div
            animate={{
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
            }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute inset-0 opacity-50"
            style={{
              background: `radial-gradient(circle at 30% 50%, ${user.auraColors[0]}30, transparent 60%), radial-gradient(circle at 70% 50%, ${user.auraColors[1] || user.auraColors[0]}20, transparent 60%)`,
              backgroundSize: "200% 200%",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-bg-primary" />

          <div className="absolute top-4 left-4 right-4 flex justify-between z-10">
            <Link
              href="/feed"
              className="p-2 glass rounded-xl text-text-secondary hover:text-text-primary"
            >
              <ArrowLeft size={18} />
            </Link>
            {isOwnProfile && (
              <Link
                href="/settings"
                className="p-2 glass rounded-xl text-text-secondary hover:text-text-primary"
              >
                <Settings size={18} />
              </Link>
            )}
          </div>
        </div>

        {/* Profile Info */}
        <div className="px-4 -mt-16 relative z-10">
          <div className="flex flex-col items-center md:items-start md:flex-row gap-4">
            {/* Avatar */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-28 h-28 rounded-full overflow-hidden border-4 border-bg-primary flex-shrink-0"
              style={{
                boxShadow: `0 0 30px ${user.auraColors[0]}40`,
              }}
            >
              <Image
                src={user.avatar}
                alt={user.displayName}
                width={112}
                height={112}
                className="object-cover w-full h-full"
              />
            </motion.div>

            <div className="flex-1 text-center md:text-left mt-2 md:mt-8">
              <h1 className="text-xl font-bold font-display text-text-primary">
                {user.displayName}
              </h1>
              <p className="text-sm text-text-secondary">
                @{user.username} · {user.pronouns}
              </p>
              <p className="text-sm text-text-secondary mt-1 max-w-md">
                {user.bio}
              </p>

              {/* Now Playing */}
              {user.nowPlaying && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 glass rounded-full"
                >
                  <div className="flex gap-0.5">
                    {[1, 2, 3].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [3, 8, 3] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                        className="w-0.5 bg-accent-green rounded-full"
                      />
                    ))}
                  </div>
                  <span className="text-xs text-text-secondary">
                    {user.nowPlaying.song} · {user.nowPlaying.artist}
                  </span>
                </motion.div>
              )}
            </div>

            {/* Action Button */}
            <div className="mt-4 md:mt-8">
              {isOwnProfile ? (
                <Link href="/settings">
                  <GlowButton variant="secondary" size="sm">
                    Edit Profile
                  </GlowButton>
                </Link>
              ) : (
                <GlowButton
                  variant={isFollowing ? "ghost" : "primary"}
                  size="sm"
                  onClick={handleFollowToggle}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck size={14} className="inline mr-1" /> Following
                    </>
                  ) : (
                    <>
                      <UserPlus size={14} className="inline mr-1" /> Follow
                    </>
                  )}
                </GlowButton>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="flex justify-center md:justify-start gap-6 mt-4 py-3">
            {[
              { value: user.ratings, label: "ratings" },
              { value: user.reviews, label: "reviews" },
              { value: user.followers, label: "followers" },
              { value: user.following, label: "following" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-base font-bold font-mono text-text-primary">
                  {formatNumber(stat.value)}
                </p>
                <p className="text-xs text-text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Music DNA */}
        <div className="px-4 mt-6">
          <GlassCard>
            <h3 className="text-sm font-bold font-display text-text-primary mb-3 flex items-center gap-2">
              🧬 Music DNA
            </h3>
            <div className="flex items-center gap-4 mb-3">
              <div
                className="px-3 py-1.5 rounded-full text-sm font-semibold"
                style={{
                  background: `linear-gradient(135deg, ${user.auraColors[0]}30, ${user.auraColors[1] || user.auraColors[0]}30)`,
                  color: user.auraColors[0],
                }}
              >
                {user.musicPersonality}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {user.topGenres.map((genre: any) => (
                <GenrePill key={genre} genre={genre} />
              ))}
            </div>

            {/* Taste Radar */}
            <div className="grid grid-cols-3 gap-3">
              {tasteRadarData.map((d) => (
                <div key={d.label} className="text-center">
                  <div className="relative w-full h-2 bg-white/5 rounded-full overflow-hidden mb-1">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${d.value}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-accent-purple to-accent-pink"
                    />
                  </div>
                  <p className="text-[10px] text-text-muted">{d.label}</p>
                  <p className="text-xs font-mono text-text-secondary">{d.value}%</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Tabs */}
        <div className="px-4 mt-6">
          <div className="flex gap-1 overflow-x-auto no-scrollbar border-b border-white/5 pb-0">
            {profileTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-all ${
                  activeTab === tab.id
                    ? "border-accent-purple text-accent-purple"
                    : "border-transparent text-text-muted hover:text-text-secondary"
                }`}
              >
                <span>{tab.emoji}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="px-4 py-4 pb-8">
          {activeTab === "ratings" && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {mockSongs.map((song) => (
                <Link key={song.id} href={`/music/${song.id}`}>
                  <motion.div whileHover={{ scale: 1.03 }} className="group">
                    <div className="aspect-square rounded-xl overflow-hidden mb-1.5">
                      <Image
                        src={song.albumArt}
                        alt={song.album}
                        width={200}
                        height={200}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <p className="text-xs font-medium text-text-primary truncate">
                      {song.title}
                    </p>
                    <RatingDisplay
                      rating={Math.round((Math.random() * 2 + 3) * 2) / 2}
                      size="sm"
                    />
                  </motion.div>
                </Link>
              ))}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-3">
              {mockFeedItems
                .filter((i) => i.type === "rating" && i.content.review)
                .map((item) => (
                  <GlassCard key={item.id}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-10 h-10 rounded-lg overflow-hidden">
                        <Image
                          src={item.content.song!.albumArt}
                          alt=""
                          width={40}
                          height={40}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-primary">
                          {item.content.song!.title}
                        </p>
                        <RatingDisplay rating={item.content.rating!} size="sm" />
                      </div>
                    </div>
                    <p className="text-sm text-text-secondary">
                      {item.content.review}
                    </p>
                  </GlassCard>
                ))}
            </div>
          )}

          {activeTab === "shouts" && (
            <div className="space-y-3">
              {mockFeedItems
                .filter((i) => i.type === "shout")
                .map((item) => (
                  <GlassCard key={item.id}>
                    <p className="text-sm text-text-primary">
                      {item.content.shoutText}
                    </p>
                    <p className="text-xs text-text-muted mt-2">
                      {item.reactions.reduce((a, r) => a + r.count, 0)} reactions
                    </p>
                  </GlassCard>
                ))}
            </div>
          )}

          {activeTab === "stats" && (
            <div className="space-y-4">
              <GlassCard className="text-center">
                <p className="text-4xl font-bold font-mono gradient-text">
                  {user.ratings}
                </p>
                <p className="text-sm text-text-secondary">songs rated</p>
              </GlassCard>
              <div className="grid grid-cols-2 gap-4">
                <GlassCard className="text-center">
                  <p className="text-2xl font-bold font-mono text-accent-cyan">4.2</p>
                  <p className="text-xs text-text-secondary">avg rating given</p>
                </GlassCard>
                <GlassCard className="text-center">
                  <p className="text-2xl font-bold font-mono text-accent-pink">87%</p>
                  <p className="text-xs text-text-secondary">positive ratings</p>
                </GlassCard>
              </div>
              <GlassCard>
                <h4 className="text-sm font-bold text-text-primary mb-3">Top Genres</h4>
                {user.topGenres.slice(0, 5).map((genre: any, i: number) => (
                  <div key={genre} className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono text-text-muted w-4">{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-text-primary">{genre}</span>
                        <span className="text-xs font-mono text-text-muted">
                          {Math.round(100 / (i + 1))}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-accent-purple to-accent-pink rounded-full"
                          style={{ width: `${100 / (i + 1)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </GlassCard>
            </div>
          )}

          {activeTab === "badges" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {mockBadges.map((badge) => (
                <GlassCard key={badge.title} className="text-center py-5">
                  <span className="text-3xl block mb-2">{badge.emoji}</span>
                  <p className="text-xs font-bold text-text-primary">
                    {badge.title}
                  </p>
                  <p className="text-[10px] text-text-muted mt-1">
                    {badge.desc}
                  </p>
                </GlassCard>
              ))}
            </div>
          )}

          {activeTab === "lists" && (
            <div className="text-center py-12">
              <span className="text-4xl block mb-3">📋</span>
              <p className="text-sm text-text-secondary">
                no lists yet. create one bestie 💅
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
