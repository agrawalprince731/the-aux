"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, MoreHorizontal, Music, Send } from "lucide-react";
import { RatingDisplay } from "../ui/RatingInput";
import { EmojiReactions } from "../ui/EmojiReactions";
import { UserAvatar } from "../ui/UserCard";
import { VibeTag } from "../ui/VibeTag";
import { timeAgo, formatNumber } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import type { MockFeedItem } from "@/lib/mock-data";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function FeedCard({ item, index }: { item: MockFeedItem; index: number }) {
  const { reactToItem, userReactions } = useStore();

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="glass rounded-2xl p-4 card-hover"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <UserAvatar user={item.user} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/profile/${item.user.username}`}
              className="text-sm font-semibold text-text-primary hover:text-accent-purple transition-colors"
            >
              {item.user.displayName}
            </Link>
            <span className="text-xs text-text-muted">
              @{item.user.username}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <TypeBadge type={item.type} />
            <span className="text-xs text-text-muted">
              {timeAgo(item.timestamp)}
            </span>
          </div>
        </div>
        <button className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
          <MoreHorizontal size={16} className="text-text-muted" />
        </button>
      </div>

      {/* Content */}
      <div className="mb-3">{renderContent(item)}</div>

      {/* Reactions & Comments */}
      <div className="flex items-center justify-between">
        <EmojiReactions
          items={item.reactions}
          userReactions={userReactions[item.id] || []}
          onReact={(emoji) => reactToItem(item.id, emoji)}
        />
        <button className="flex items-center gap-1 text-xs text-text-muted hover:text-text-secondary transition-colors">
          <MessageCircle size={14} />
          <span>{item.comments}</span>
        </button>
      </div>
    </motion.div>
  );
}

function TypeBadge({ type }: { type: MockFeedItem["type"] }) {
  const badges = {
    rating: { emoji: "🎵", label: "rated" },
    shout: { emoji: "🗣️", label: "shouted" },
    songDrop: { emoji: "💌", label: "sent a drop" },
    songWar: { emoji: "⚔️", label: "started a war" },
    list: { emoji: "📋", label: "created a list" },
    nowPlaying: { emoji: "🎧", label: "is listening" },
  };

  const badge = badges[type];

  return (
    <span className="text-xs text-text-muted">
      {badge.emoji} {badge.label}
    </span>
  );
}

function renderContent(item: MockFeedItem) {
  switch (item.type) {
    case "rating":
      return <RatingContent item={item} />;
    case "shout":
      return <ShoutContent item={item} />;
    case "songDrop":
      return <SongDropContent item={item} />;
    case "songWar":
      return <SongWarContent item={item} />;
    case "list":
      return <ListContent item={item} />;
    case "nowPlaying":
      return <NowPlayingContent item={item} />;
    default:
      return null;
  }
}

function RatingContent({ item }: { item: MockFeedItem }) {
  const song = item.content.song!;
  return (
    <div>
      <Link href={`/music/${song.id}`} className="flex items-center gap-3 mb-2">
        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
          <Image
            src={song.albumArt}
            alt={song.album}
            width={64}
            height={64}
            className="object-cover w-full h-full"
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-text-primary">{song.title}</p>
          <p className="text-xs text-text-secondary">{song.artist}</p>
          <div className="mt-1">
            <RatingDisplay rating={item.content.rating!} size="sm" />
          </div>
        </div>
      </Link>
      {item.content.review && (
        <p className="text-sm text-text-secondary leading-relaxed">
          {item.content.review}
        </p>
      )}
    </div>
  );
}

function ShoutContent({ item }: { item: MockFeedItem }) {
  return (
    <p className="text-sm text-text-primary leading-relaxed">
      {item.content.shoutText}
    </p>
  );
}

function SongDropContent({ item }: { item: MockFeedItem }) {
  const song = item.content.song!;
  const target = item.content.targetUser!;

  return (
    <div>
      <p className="text-sm text-text-secondary mb-2">
        <Send size={12} className="inline mr-1" />
        sent to{" "}
        <Link
          href={`/profile/${target.username}`}
          className="text-accent-purple hover:underline"
        >
          @{target.username}
        </Link>
      </p>
      <Link
        href={`/music/${song.id}`}
        className="flex items-center gap-3 glass rounded-xl p-3"
      >
        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
          <Image
            src={song.albumArt}
            alt={song.album}
            width={48}
            height={48}
            className="object-cover w-full h-full"
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-text-primary">{song.title}</p>
          <p className="text-xs text-text-secondary">{song.artist}</p>
        </div>
        <Music size={16} className="ml-auto text-accent-purple" />
      </Link>
    </div>
  );
}

function SongWarContent({ item }: { item: MockFeedItem }) {
  const songA = item.content.warSongA!;
  const songB = item.content.warSongB!;
  const votesA = item.content.votesA || 0;
  const votesB = item.content.votesB || 0;
  const total = votesA + votesB;
  const pctA = total > 0 ? Math.round((votesA / total) * 100) : 50;
  const pctB = 100 - pctA;

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        {[
          { song: songA, votes: votesA, pct: pctA },
          { song: songB, votes: votesB, pct: pctB },
        ].map((side, i) => (
          <motion.button
            key={side.song.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="glass rounded-xl p-3 text-center group"
          >
            <div className="w-full aspect-square rounded-lg overflow-hidden mb-2">
              <Image
                src={side.song.albumArt}
                alt={side.song.album}
                width={200}
                height={200}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform"
              />
            </div>
            <p className="text-xs font-semibold text-text-primary truncate">
              {side.song.title}
            </p>
            <p className="text-[10px] text-text-secondary truncate">
              {side.song.artist}
            </p>
            <div className="mt-2 bg-white/5 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  i === 0
                    ? "bg-accent-purple"
                    : "bg-accent-pink"
                }`}
                style={{ width: `${side.pct}%` }}
              />
            </div>
            <p className="text-[10px] font-mono text-text-muted mt-1">
              {side.pct}% ({formatNumber(side.votes)})
            </p>
          </motion.button>
        ))}
      </div>
      <p className="text-xs text-text-muted text-center">
        ⚔️ {formatNumber(total)} votes
      </p>
    </div>
  );
}

function ListContent({ item }: { item: MockFeedItem }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-text-primary mb-2">
        📋 {item.content.listTitle}
      </h3>
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {item.content.listItems?.map((song) => (
          <Link key={song.id} href={`/music/${song.id}`}>
            <div className="w-16 flex-shrink-0">
              <div className="w-16 h-16 rounded-lg overflow-hidden mb-1">
                <Image
                  src={song.albumArt}
                  alt={song.album}
                  width={64}
                  height={64}
                  className="object-cover w-full h-full"
                />
              </div>
              <p className="text-[10px] text-text-secondary truncate">
                {song.title}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function NowPlayingContent({ item }: { item: MockFeedItem }) {
  const song = item.content.song!;
  return (
    <Link
      href={`/music/${song.id}`}
      className="flex items-center gap-3 glass rounded-xl p-3"
    >
      <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
        <Image
          src={song.albumArt}
          alt={song.album}
          width={48}
          height={48}
          className="object-cover w-full h-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex gap-0.5">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                animate={{ height: [3, 10, 3] }}
                transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                className="w-0.5 bg-accent-green rounded-full"
              />
            ))}
          </div>
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-text-primary">{song.title}</p>
        <p className="text-xs text-text-secondary">{song.artist}</p>
      </div>
      <span className="ml-auto text-xs text-accent-green font-medium">
        🎧 Playing rn
      </span>
    </Link>
  );
}
