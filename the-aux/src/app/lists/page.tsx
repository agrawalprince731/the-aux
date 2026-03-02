"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { GlassCard, GlowButton, SectionHeader } from "@/components/ui/GlassCard";
import { mockLists } from "@/lib/mock-data";
import { listApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useState, useEffect } from "react";

export default function ListsPage() {
  const { isAuthenticated } = useStore();
  const [lists, setLists] = useState(mockLists);

  useEffect(() => {
    if (!isAuthenticated) return;
    listApi.browse().then((res) => {
      if (res.data?.data?.length) setLists(res.data.data);
    }).catch(() => {});
  }, [isAuthenticated]);
  return (
    <AppShell>
      <TopBar title="Lists 📋" />

      <div className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold font-display text-text-primary">
            Community Lists 📋
          </h1>
          <GlowButton size="sm">
            <Plus size={14} className="inline mr-1" /> Create
          </GlowButton>
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
          {["All", "Staff Picks ⭐", "Trending 🔥", "Friends'", "By Vibe 🏷️"].map(
            (cat, i) => (
              <button
                key={cat}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  i === 0
                    ? "bg-accent-purple/20 text-accent-purple border border-accent-purple/30"
                    : "glass text-text-secondary hover:text-text-primary"
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        {/* Lists */}
        <div className="space-y-4">
          {lists.map((list: any, i: number) => (
            <motion.div
              key={list.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link href={`/lists/${list.id}`}>
                <GlassCard>
                  <h3 className="text-base font-bold text-text-primary mb-1">
                    {list.title}
                  </h3>
                  <p className="text-xs text-text-secondary mb-3">
                    {list.description}
                  </p>

                  <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3">
                    {list.items.map((song: any) => (
                      <div
                        key={song.id}
                        className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0"
                      >
                        <Image
                          src={song.albumArt}
                          alt={song.title}
                          width={56}
                          height={56}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    ))}
                    {list.items.length > 4 && (
                      <div className="w-14 h-14 rounded-lg glass flex items-center justify-center flex-shrink-0">
                        <span className="text-xs text-text-muted">
                          +{list.items.length - 4}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-text-muted">
                    <span>❤️ {formatNumber(list.likes)}</span>
                    <span>📌 {formatNumber(list.saves)}</span>
                    <span className="ml-auto">by @{list.creator.username}</span>
                  </div>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
