"use client";

import AppShell from "@/components/layout/AppShell";
import { GlassCard, GlowButton, SectionHeader } from "@/components/ui/GlassCard";
import { SongCard } from "@/components/ui/AlbumCard";
import { UserAvatar } from "@/components/ui/UserCard";
import { EmojiReactions } from "@/components/ui/EmojiReactions";
import { mockLists } from "@/lib/mock-data";
import { listApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { use, useState, useEffect } from "react";
import { ArrowLeft, Heart, Bookmark, Share2 } from "lucide-react";

export default function ListDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { isAuthenticated } = useStore();
  const fallback = mockLists.find((l) => l.id === id) || mockLists[0];
  const [list, setList] = useState(fallback);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    listApi.getById(id).then((res) => {
      const d = res.data?.data;
      if (d) {
        setList({
          ...fallback,
          id: d.id,
          title: d.title || fallback.title,
          description: d.description || fallback.description,
          creator: d.user ? {
            id: d.user.id,
            username: d.user.username,
            displayName: d.user.displayName || d.user.username,
            avatar: d.user.avatarUrl || fallback.creator.avatar,
            musicPersonality: "",
            topGenres: [],
            bio: "",
            pronouns: "",
            auraColors: [],
            followers: 0,
            following: 0,
            ratings: 0,
            reviews: 0,
          } : fallback.creator,
          items: Array.isArray(d.items) && d.items.length > 0
            ? d.items.map((item: any) => ({
                id: item.musicItem?.spotifyId || item.id,
                title: item.musicItem?.title || "Unknown",
                artist: item.musicItem?.artist || "Unknown",
                album: item.musicItem?.album || "",
                albumArt: item.musicItem?.albumArt || "https://picsum.photos/seed/song/300/300",
                averageRating: item.musicItem?.averageRating || 0,
                totalRatings: item.musicItem?._count?.ratings || 0,
              }))
            : fallback.items,
          likes: d._count?.likes || fallback.likes,
        });
      }
    }).catch(() => {});
  }, [id, isAuthenticated]);

  const handleLike = async () => {
    try {
      if (liked) {
        await listApi.unlike(id);
        setLiked(false);
      } else {
        await listApi.like(id);
        setLiked(true);
      }
    } catch { /* ignore */ }
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-4 py-4">
        <Link
          href="/lists"
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4"
        >
          <ArrowLeft size={16} />
          Back to Lists
        </Link>

        {/* Header */}
        <GlassCard className="mb-6">
          <h1 className="text-xl font-bold font-display text-text-primary mb-2">
            {list.title}
          </h1>
          <p className="text-sm text-text-secondary mb-4">
            {list.description}
          </p>

          <div className="flex items-center gap-3 mb-4">
            <UserAvatar user={list.creator} size="sm" />
            <div>
              <Link
                href={`/profile/${list.creator.username}`}
                className="text-sm font-semibold text-text-primary hover:text-accent-purple"
              >
                {list.creator.displayName}
              </Link>
              <p className="text-xs text-text-muted">
                {list.items.length} songs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <GlowButton variant="secondary" size="sm" onClick={handleLike}>
              <Heart size={14} className={`inline mr-1 ${liked ? "fill-current text-accent-pink" : ""}`} /> {formatNumber(list.likes)}
            </GlowButton>
            <GlowButton variant="ghost" size="sm">
              <Bookmark size={14} className="inline mr-1" /> Save
            </GlowButton>
            <GlowButton variant="ghost" size="sm">
              <Share2 size={14} className="inline mr-1" /> Share
            </GlowButton>
          </div>
        </GlassCard>

        {/* Songs */}
        <div className="space-y-2 mb-6">
          {list.items.map((song, i) => (
            <motion.div
              key={song.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3"
            >
              <span className="text-sm font-mono text-text-muted w-6 text-center">
                {i + 1}
              </span>
              <div className="flex-1">
                <SongCard song={song} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Comments Section */}
        <SectionHeader title="Comments" emoji="💬" />
        <GlassCard>
          <textarea
            placeholder="what do you think about this list? 👀"
            className="w-full p-3 glass rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-purple/30 resize-none h-20 mb-3"
          />
          <GlowButton size="sm">Comment</GlowButton>
        </GlassCard>
      </div>
    </AppShell>
  );
}
