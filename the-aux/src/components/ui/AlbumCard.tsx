"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Play, Pause } from "lucide-react";
import { RatingDisplay } from "./RatingInput";
import type { MockSong } from "@/lib/mock-data";
import { useStore } from "@/store/useStore";

interface AlbumCardProps {
  song: MockSong;
  size?: "sm" | "md" | "lg";
  showRating?: boolean;
  showPlayButton?: boolean;
}

export function AlbumCard({
  song,
  size = "md",
  showRating = true,
  showPlayButton = true,
}: AlbumCardProps) {
  const { currentlyPlaying, isPlaying, playSong, pauseSong } = useStore();
  const isCurrentSong = currentlyPlaying?.id === song.id;

  const sizeClasses = {
    sm: "w-32",
    md: "w-40",
    lg: "w-52",
  };

  const imgSizes = {
    sm: 128,
    md: 160,
    lg: 208,
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`${sizeClasses[size]} flex-shrink-0 group`}
    >
      <Link href={`/music/${song.id}`}>
        <div className="relative aspect-square rounded-xl overflow-hidden mb-2">
          <Image
            src={song.albumArt}
            alt={song.album}
            width={imgSizes[size]}
            height={imgSizes[size]}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          />
          {/* Glow overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          {/* Now playing indicator */}
          {isCurrentSong && isPlaying && (
            <div className="absolute bottom-2 left-2 flex gap-0.5">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  animate={{ height: [4, 12, 4] }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: i * 0.15,
                  }}
                  className="w-1 bg-accent-green rounded-full"
                />
              ))}
            </div>
          )}

          {/* Play button */}
          {showPlayButton && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              whileHover={{ scale: 1.1 }}
              className="absolute bottom-2 right-2 p-2 rounded-full bg-accent-purple shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (isCurrentSong && isPlaying) {
                  pauseSong();
                } else {
                  playSong(song);
                }
              }}
            >
              {isCurrentSong && isPlaying ? (
                <Pause size={14} className="text-white" fill="white" />
              ) : (
                <Play size={14} className="text-white" fill="white" />
              )}
            </motion.button>
          )}
        </div>
      </Link>

      <div className="space-y-0.5 px-0.5">
        <p className="text-sm font-medium text-text-primary truncate">
          {song.title}
        </p>
        <p className="text-xs text-text-secondary truncate">{song.artist}</p>
        {showRating && song.avgRating > 0 && (
          <RatingDisplay rating={song.avgRating} size="sm" />
        )}
      </div>
    </motion.div>
  );
}

export function SongCard({ song }: { song: MockSong }) {
  const { currentlyPlaying, isPlaying, playSong, pauseSong } = useStore();
  const isCurrentSong = currentlyPlaying?.id === song.id;

  return (
    <motion.div
      whileHover={{ x: 4 }}
      className="flex items-center gap-3 p-3 rounded-xl glass card-hover group"
    >
      <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
        <Image
          src={song.albumArt}
          alt={song.album}
          width={48}
          height={48}
          className="object-cover w-full h-full"
        />
        <button
          onClick={() => {
            if (isCurrentSong && isPlaying) pauseSong();
            else playSong(song);
          }}
          className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {isCurrentSong && isPlaying ? (
            <Pause size={16} className="text-white" fill="white" />
          ) : (
            <Play size={16} className="text-white" fill="white" />
          )}
        </button>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">
          {song.title}
        </p>
        <p className="text-xs text-text-secondary truncate">
          {song.artist} • {song.album}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <RatingDisplay rating={song.avgRating} size="sm" />
      </div>
    </motion.div>
  );
}

export function MiniAlbumCard({ song }: { song: MockSong }) {
  return (
    <Link href={`/music/${song.id}`} className="flex-shrink-0">
      <motion.div whileHover={{ scale: 1.05 }} className="w-16">
        <div className="w-16 h-16 rounded-lg overflow-hidden mb-1">
          <Image
            src={song.albumArt}
            alt={song.album}
            width={64}
            height={64}
            className="object-cover w-full h-full"
          />
        </div>
        <p className="text-[10px] text-text-secondary truncate text-center">
          {song.title}
        </p>
      </motion.div>
    </Link>
  );
}
