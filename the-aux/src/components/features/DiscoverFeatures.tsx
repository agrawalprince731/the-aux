"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { Eye, Play, SkipForward } from "lucide-react";
import { GlowButton } from "../ui/GlassCard";
import { RatingDisplay } from "../ui/RatingInput";
import type { MockSong } from "@/lib/mock-data";

export function BlindListen({ song }: { song: MockSong }) {
  const [revealed, setRevealed] = useState(false);
  const [isListening, setIsListening] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6 text-center"
    >
      <h3 className="text-lg font-bold font-display text-text-primary mb-4">
        🎭 Blind Date with a Song
      </h3>
      <p className="text-sm text-text-secondary mb-6">
        listen first, judge later 👀
      </p>

      <div className="relative w-48 h-48 mx-auto mb-6">
        <AnimatePresence>
          {!revealed ? (
            <motion.div
              key="blur"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="absolute inset-0 rounded-2xl overflow-hidden"
            >
              <Image
                src={song.albumArt}
                alt="Mystery Song"
                width={192}
                height={192}
                className="object-cover w-full h-full blur-3xl scale-125"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <span className="text-5xl">❓</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="reveal"
              initial={{ opacity: 0, scale: 0.8, rotateY: 180 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ type: "spring", duration: 0.8 }}
              className="absolute inset-0 rounded-2xl overflow-hidden glow-purple"
            >
              <Image
                src={song.albumArt}
                alt={song.album}
                width={192}
                height={192}
                className="object-cover w-full h-full"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {revealed ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <p className="text-lg font-bold text-text-primary">{song.title}</p>
          <p className="text-sm text-text-secondary">{song.artist}</p>
          <div className="flex justify-center">
            <RatingDisplay rating={song.avgRating} size="md" />
          </div>
        </motion.div>
      ) : (
        <div className="flex gap-3 justify-center">
          {!isListening ? (
            <GlowButton onClick={() => setIsListening(true)}>
              <Play size={16} className="inline mr-1" /> Listen First
            </GlowButton>
          ) : (
            <>
              <GlowButton variant="secondary" onClick={() => setRevealed(true)}>
                <Eye size={16} className="inline mr-1" /> Reveal
              </GlowButton>
              <GlowButton variant="ghost" onClick={() => setIsListening(false)}>
                <SkipForward size={16} className="inline mr-1" /> Skip
              </GlowButton>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
}

export function MusicRoulette({
  songs,
  onSpin,
}: {
  songs: MockSong[];
  onSpin?: (song: MockSong) => void;
}) {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<MockSong | null>(null);

  const spin = () => {
    setSpinning(true);
    setResult(null);
    setTimeout(() => {
      const randomSong = songs[Math.floor(Math.random() * songs.length)];
      setResult(randomSong);
      setSpinning(false);
      onSpin?.(randomSong);
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6 text-center"
    >
      <h3 className="text-lg font-bold font-display text-text-primary mb-2">
        🎲 Music Roulette
      </h3>
      <p className="text-sm text-text-secondary mb-6">
        feeling adventurous? let the community decide
      </p>

      <div className="relative w-40 h-40 mx-auto mb-6">
        <motion.div
          animate={spinning ? { rotate: 1440 } : { rotate: 0 }}
          transition={
            spinning
              ? { duration: 2, ease: [0.32, 0.72, 0, 1] }
              : { duration: 0 }
          }
          className="w-full h-full rounded-full border-4 border-dashed border-accent-purple/30 flex items-center justify-center"
        >
          {result ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-32 h-32 rounded-full overflow-hidden glow-purple"
            >
              <Image
                src={result.albumArt}
                alt={result.album}
                width={128}
                height={128}
                className="object-cover w-full h-full"
              />
            </motion.div>
          ) : (
            <span className="text-4xl">{spinning ? "🎰" : "🎲"}</span>
          )}
        </motion.div>
      </div>

      {result ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1 mb-4"
        >
          <p className="text-base font-bold text-text-primary">{result.title}</p>
          <p className="text-sm text-text-secondary">{result.artist}</p>
        </motion.div>
      ) : null}

      <GlowButton onClick={spin} disabled={spinning} size="lg">
        {spinning ? "Spinning... 🎰" : result ? "Spin Again 🔄" : "SPIN ✨"}
      </GlowButton>
    </motion.div>
  );
}
