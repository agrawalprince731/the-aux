"use client";

import AppShell from "@/components/layout/AppShell";
import { AlbumCard } from "@/components/ui/AlbumCard";
import { GlowButton, GlassCard, SectionHeader } from "@/components/ui/GlassCard";
import { RatingInput, RatingDisplay } from "@/components/ui/RatingInput";
import { EmojiReactions } from "@/components/ui/EmojiReactions";
import { GenrePill, VibeTag } from "@/components/ui/VibeTag";
import { UserAvatar } from "@/components/ui/UserCard";
import { mockSongs, mockUsers } from "@/lib/mock-data";
import { musicApi, ratingApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { use, useState, useEffect } from "react";
import { ArrowLeft, Play, ExternalLink, ListPlus, Send, Star } from "lucide-react";

export default function MusicDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { isAuthenticated } = useStore();
  const mockSong = mockSongs.find((s) => s.id === id) || mockSongs[0];
  const [song, setSong] = useState<any>(mockSong);
  const [userRating, setUserRating] = useState(0);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [similar, setSimilar] = useState<any[]>(mockSongs.filter((s) => s.id !== id).slice(0, 5));

  useEffect(() => {
    if (!isAuthenticated) return;
    // Load music item from API
    musicApi.getBySpotifyId(id).then((res) => {
      if (res.data?.data) {
        const m = res.data.data;
        setSong({
          ...mockSong,
          ...m,
          albumArt: (m as any).imageUrl || mockSong.albumArt,
          title: (m as any).name || mockSong.title,
          artist: (m as any).artistName || mockSong.artist,
        });
      }
    }).catch(() => {});

    // Load reviews
    musicApi.getReviews(id).then((res) => {
      if (res.data?.data?.length) setReviews(res.data.data);
    }).catch(() => {});

    // Load similar
    musicApi.getSimilar(id).then((res) => {
      if (res.data?.data?.length) setSimilar(res.data.data);
    }).catch(() => {});
  }, [id, isAuthenticated]);

  const handleSubmitRating = async () => {
    if (userRating <= 0) return;
    setSubmitting(true);
    try {
      await ratingApi.create({
        musicItemId: id,
        score: userRating,
        review: review || undefined,
      });
    } catch {
      // show error
    } finally {
      setSubmitting(false);
    }
  };

  const ratingDistribution = [
    { stars: 5, pct: 45 },
    { stars: 4, pct: 30 },
    { stars: 3, pct: 15 },
    { stars: 2, pct: 7 },
    { stars: 1, pct: 3 },
  ];

  const mockReviews = [
    {
      id: "rv1",
      user: mockUsers[0],
      rating: 5,
      text: "this song rewired my brain chemistry. i am not the same person i was before listening to this.",
      reactions: [{ emoji: "🔥", count: 34 }, { emoji: "🤝", count: 18 }],
      timestamp: "2h ago",
    },
    {
      id: "rv2",
      user: mockUsers[3],
      rating: 4.5,
      text: "objectively perfect but i'm deducting half a star because it made me feel too many emotions at once.",
      reactions: [{ emoji: "😭", count: 45 }, { emoji: "💀", count: 12 }],
      timestamp: "5h ago",
    },
    {
      id: "rv3",
      user: mockUsers[4],
      rating: 4,
      text: "played this for my cat and even she vibed. if that's not a perfect review idk what is.",
      reactions: [{ emoji: "💅", count: 23 }],
      timestamp: "1d ago",
    },
  ];

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto">
        {/* Hero */}
        <div className="relative">
          <div className="absolute inset-0 h-80 overflow-hidden">
            <Image
              src={song.albumArt}
              alt=""
              width={800}
              height={320}
              className="object-cover w-full h-full blur-3xl opacity-30 scale-125"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-bg-primary" />
          </div>

          <div className="relative px-4 pt-4 pb-6">
            <Link
              href="/discover"
              className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-6"
            >
              <ArrowLeft size={16} />
              Back
            </Link>

            <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-48 h-48 md:w-56 md:h-56 rounded-2xl overflow-hidden glow-purple flex-shrink-0"
              >
                <Image
                  src={song.albumArt}
                  alt={song.album}
                  width={224}
                  height={224}
                  className="object-cover w-full h-full"
                />
              </motion.div>

              <div className="text-center md:text-left flex-1">
                <p className="text-xs text-accent-purple font-medium uppercase tracking-wider mb-1">
                  Song
                </p>
                <h1 className="text-2xl md:text-3xl font-bold font-display text-text-primary mb-1">
                  {song.title}
                </h1>
                <p className="text-base text-text-secondary mb-2">{song.artist}</p>
                <p className="text-sm text-text-muted mb-3">
                  {song.album} · {song.releaseDate}
                </p>

                <div className="flex flex-wrap gap-2 mb-4 justify-center md:justify-start">
                  {song.genres.map((g: any) => (
                    <GenrePill key={g} genre={g} />
                  ))}
                  {song.vibes.map((v: any) => (
                    <VibeTag key={v} vibe={v} size="sm" />
                  ))}
                </div>

                <div className="flex gap-2 justify-center md:justify-start">
                  <GlowButton>
                    <Play size={16} className="inline mr-1" /> Preview
                  </GlowButton>
                  <GlowButton variant="secondary">
                    <ExternalLink size={16} className="inline mr-1" /> Spotify
                  </GlowButton>
                  <GlowButton variant="ghost">
                    <ListPlus size={16} />
                  </GlowButton>
                  <GlowButton variant="ghost">
                    <Send size={16} />
                  </GlowButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 space-y-6 pb-8">
          {/* Your Rating */}
          <GlassCard>
            <h3 className="text-sm font-bold font-display text-text-primary mb-3">
              Your Rating ⭐
            </h3>
            <RatingInput value={userRating} onChange={setUserRating} size="lg" />
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="drop your take... (optional)"
              className="w-full mt-3 p-3 glass rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-purple/30 resize-none h-20"
            />
            {userRating > 0 && (
              <GlowButton className="mt-3 w-full" onClick={handleSubmitRating} disabled={submitting}>
                {submitting ? "Saving..." : "Submit Rating 🎵"}
              </GlowButton>
            )}
          </GlassCard>

          {/* Community Stats */}
          <GlassCard>
            <h3 className="text-sm font-bold font-display text-text-primary mb-4">
              Community Stats 📊
            </h3>
            <div className="flex items-center gap-6 mb-4">
              <div className="text-center">
                <p className="text-3xl font-bold font-mono gradient-text">
                  {song.avgRating}
                </p>
                <RatingDisplay rating={song.avgRating} size="sm" />
              </div>
              <div className="flex-1 space-y-1.5">
                {ratingDistribution.map((d) => (
                  <div key={d.stars} className="flex items-center gap-2">
                    <span className="text-xs text-text-muted w-3">{d.stars}</span>
                    <Star size={10} className="text-yellow-400 fill-yellow-400" />
                    <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-full bg-yellow-400 rounded-full"
                        style={{ width: `${d.pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-text-muted font-mono w-8 text-right">
                      {d.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-text-muted text-center">
              {formatNumber(song.totalRatings)} ratings
            </p>
          </GlassCard>

          {/* Reviews */}
          <section>
            <SectionHeader title="Community Reviews" emoji="✍️" />
            <div className="space-y-3">
              {mockReviews.map((rv) => (
                <GlassCard key={rv.id}>
                  <div className="flex items-center gap-3 mb-2">
                    <UserAvatar user={rv.user} size="sm" />
                    <div className="flex-1">
                      <Link
                        href={`/profile/${rv.user.username}`}
                        className="text-sm font-semibold text-text-primary hover:text-accent-purple"
                      >
                        {rv.user.displayName}
                      </Link>
                      <div className="flex items-center gap-2">
                        <RatingDisplay rating={rv.rating} size="sm" />
                        <span className="text-xs text-text-muted">{rv.timestamp}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-text-secondary mb-2">{rv.text}</p>
                  <EmojiReactions items={rv.reactions} />
                </GlassCard>
              ))}
            </div>
          </section>

          {/* Similar Songs */}
          <section>
            <SectionHeader title="You might also like" emoji="✨" />
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {mockSongs
                .filter((s) => s.id !== song.id)
                .slice(0, 5)
                .map((s) => (
                  <AlbumCard key={s.id} song={s} size="sm" />
                ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
