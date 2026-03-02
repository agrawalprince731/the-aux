"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { SongWarBattle } from "@/components/features/SongWarBattle";
import { GlowButton, SectionHeader, GlassCard } from "@/components/ui/GlassCard";
import { mockWars, mockSongs } from "@/lib/mock-data";
import { warApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Plus, Trophy } from "lucide-react";

export default function WarsPage() {
  const [tab, setTab] = useState<"active" | "create" | "hall">("active");
  const { isAuthenticated } = useStore();
  const [wars, setWars] = useState(mockWars);

  useEffect(() => {
    if (!isAuthenticated) return;
    warApi.browse().then((res) => {
      if (res.data?.data?.length) setWars(res.data.data);
    }).catch(() => {});
  }, [isAuthenticated]);

  return (
    <AppShell>
      <TopBar title="Song Wars ⚔️" />

      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Header */}
        <div className="text-center mb-6">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold font-display gradient-text mb-2"
          >
            Song Wars ⚔️
          </motion.h1>
          <p className="text-sm text-text-secondary">
            pit your favorites against each other. let the people decide.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 justify-center">
          {[
            { id: "active" as const, label: "Active Wars", emoji: "⚔️" },
            { id: "create" as const, label: "Create", emoji: "➕" },
            { id: "hall" as const, label: "Hall of Fame", emoji: "🏆" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                tab === t.id
                  ? "bg-accent-purple/20 text-accent-purple border border-accent-purple/30"
                  : "glass text-text-secondary hover:text-text-primary"
              }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === "active" && (
          <div className="space-y-6">
            {wars.map((war: any) => (
              <SongWarBattle key={war.id} war={war} />
            ))}
          </div>
        )}

        {tab === "create" && (
          <GlassCard className="text-center py-8">
            <span className="text-4xl block mb-4">⚔️</span>
            <h3 className="text-lg font-bold font-display text-text-primary mb-2">
              Start a New War
            </h3>
            <p className="text-sm text-text-secondary mb-6 max-w-sm mx-auto">
              pick two songs and let the community battle it out. chaos encouraged.
            </p>

            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-6">
              <motion.button
                whileHover={{ scale: 1.02 }}
                className="aspect-square glass rounded-2xl flex flex-col items-center justify-center gap-2 border-2 border-dashed border-accent-purple/30 hover:border-accent-purple/60 transition-colors"
              >
                <Plus size={24} className="text-accent-purple" />
                <span className="text-xs text-text-secondary">Pick Song A</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                className="aspect-square glass rounded-2xl flex flex-col items-center justify-center gap-2 border-2 border-dashed border-accent-pink/30 hover:border-accent-pink/60 transition-colors"
              >
                <Plus size={24} className="text-accent-pink" />
                <span className="text-xs text-text-secondary">Pick Song B</span>
              </motion.button>
            </div>

            <GlowButton size="lg" disabled>
              Start War ⚔️
            </GlowButton>
          </GlassCard>
        )}

        {tab === "hall" && (
          <div className="space-y-3">
            <SectionHeader title="Greatest Wars" emoji="🏆" />
            {[
              { a: mockSongs[3], b: mockSongs[9], winner: "A", votes: 5678 },
              { a: mockSongs[0], b: mockSongs[4], winner: "B", votes: 4321 },
              { a: mockSongs[1], b: mockSongs[6], winner: "A", votes: 3456 },
            ].map((war, i) => (
              <GlassCard key={i} className="flex items-center gap-3">
                <div className="text-lg font-bold font-mono text-text-muted w-8">
                  #{i + 1}
                </div>
                <div className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-12 h-12 rounded-lg overflow-hidden ${
                      war.winner === "A" ? "ring-2 ring-yellow-400" : ""
                    }`}
                  >
                    <Image
                      src={war.a.albumArt}
                      alt=""
                      width={48}
                      height={48}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <span className="text-xs font-bold text-text-muted">VS</span>
                  <div
                    className={`w-12 h-12 rounded-lg overflow-hidden ${
                      war.winner === "B" ? "ring-2 ring-yellow-400" : ""
                    }`}
                  >
                    <Image
                      src={war.b.albumArt}
                      alt=""
                      width={48}
                      height={48}
                      className="object-cover w-full h-full"
                    />
                  </div>
                </div>
                <div className="text-right">
                  <Trophy size={14} className="text-yellow-400 inline" />
                  <span className="text-xs font-mono text-text-secondary ml-1">
                    {war.votes.toLocaleString()} votes
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
