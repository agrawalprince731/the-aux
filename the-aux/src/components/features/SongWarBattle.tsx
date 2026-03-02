"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { GlowButton } from "../ui/GlassCard";
import type { MockWar } from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";
import { useState } from "react";

export function SongWarBattle({ war }: { war: MockWar }) {
  const [voted, setVoted] = useState<"A" | "B" | null>(null);
  const [votesA, setVotesA] = useState(war.votesA);
  const [votesB, setVotesB] = useState(war.votesB);
  const total = votesA + votesB;
  const pctA = total > 0 ? Math.round((votesA / total) * 100) : 50;
  const pctB = 100 - pctA;

  const vote = (side: "A" | "B") => {
    if (voted) return;
    setVoted(side);
    if (side === "A") setVotesA((v) => v + 1);
    else setVotesB((v) => v + 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-5 card-hover"
    >
      <div className="flex items-center justify-center mb-4">
        <span className="text-2xl">⚔️</span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center">
        {/* Song A */}
        <motion.button
          whileHover={{ scale: voted ? 1 : 1.03 }}
          whileTap={{ scale: voted ? 1 : 0.97 }}
          onClick={() => vote("A")}
          className={`text-center group ${
            voted === "A" ? "ring-2 ring-accent-purple rounded-xl" : ""
          }`}
        >
          <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
            <Image
              src={war.songA.albumArt}
              alt={war.songA.album}
              width={200}
              height={200}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform"
            />
            {voted === "A" && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute inset-0 flex items-center justify-center bg-accent-purple/30"
              >
                <span className="text-3xl">✓</span>
              </motion.div>
            )}
          </div>
          <p className="text-sm font-semibold text-text-primary truncate">
            {war.songA.title}
          </p>
          <p className="text-xs text-text-secondary truncate">
            {war.songA.artist}
          </p>
          {voted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-2"
            >
              <div className="bg-white/5 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pctA}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-accent-purple rounded-full"
                />
              </div>
              <p className="text-xs font-mono text-accent-purple mt-1">
                {pctA}%
              </p>
            </motion.div>
          )}
        </motion.button>

        {/* VS */}
        <div className="flex flex-col items-center">
          <span className="text-xl font-bold font-display gradient-text">VS</span>
          {voted && (
            <p className="text-[10px] text-text-muted mt-1 font-mono">
              {formatNumber(total + 1)} votes
            </p>
          )}
        </div>

        {/* Song B */}
        <motion.button
          whileHover={{ scale: voted ? 1 : 1.03 }}
          whileTap={{ scale: voted ? 1 : 0.97 }}
          onClick={() => vote("B")}
          className={`text-center group ${
            voted === "B" ? "ring-2 ring-accent-pink rounded-xl" : ""
          }`}
        >
          <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
            <Image
              src={war.songB.albumArt}
              alt={war.songB.album}
              width={200}
              height={200}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform"
            />
            {voted === "B" && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute inset-0 flex items-center justify-center bg-accent-pink/30"
              >
                <span className="text-3xl">✓</span>
              </motion.div>
            )}
          </div>
          <p className="text-sm font-semibold text-text-primary truncate">
            {war.songB.title}
          </p>
          <p className="text-xs text-text-secondary truncate">
            {war.songB.artist}
          </p>
          {voted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-2"
            >
              <div className="bg-white/5 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pctB}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-accent-pink rounded-full"
                />
              </div>
              <p className="text-xs font-mono text-accent-pink mt-1">
                {pctB}%
              </p>
            </motion.div>
          )}
        </motion.button>
      </div>

      {!voted && (
        <p className="text-xs text-text-muted text-center mt-4">
          tap to vote · ends in{" "}
          {Math.round((war.endsAt.getTime() - Date.now()) / 3600000)}h
        </p>
      )}
    </motion.div>
  );
}
