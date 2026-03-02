"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { GlassCard, GlowButton, SectionHeader } from "@/components/ui/GlassCard";
import { UserAvatar } from "@/components/ui/UserCard";
import { AlbumCard } from "@/components/ui/AlbumCard";
import { mockCircles } from "@/lib/mock-data";
import { circleApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { useState, useEffect } from "react";

export default function CirclesPage() {
  const { isAuthenticated } = useStore();
  const [circles, setCircles] = useState(mockCircles);

  useEffect(() => {
    if (!isAuthenticated) return;
    circleApi.browse().then((res) => {
      if (res.data?.data?.length) setCircles(res.data.data);
    }).catch(() => {});
  }, [isAuthenticated]);
  return (
    <AppShell>
      <TopBar title="Music Circles 🫂" />

      <div className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold font-display text-text-primary">
            Music Circles 🫂
          </h1>
          <GlowButton size="sm">
            <Plus size={14} className="inline mr-1" /> Create
          </GlowButton>
        </div>

        <p className="text-sm text-text-secondary mb-6">
          join a circle, listen together, discuss picks weekly. it&apos;s like a book club but actually fun.
        </p>

        <div className="space-y-4">
          {circles.map((circle: any, i: number) => (
            <motion.div
              key={circle.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassCard>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-base font-bold text-text-primary">
                      {circle.name}
                    </h3>
                    <p className="text-xs text-text-secondary mt-1">
                      {circle.vibe}
                    </p>
                  </div>
                  <div className="glass px-2 py-1 rounded-full flex items-center gap-1">
                    <Users size={12} className="text-text-muted" />
                    <span className="text-xs text-text-muted">
                      {circle.members.length}/{circle.maxMembers}
                    </span>
                  </div>
                </div>

                {/* Current Pick */}
                <div className="glass rounded-xl p-3 mb-3">
                  <p className="text-[10px] text-accent-purple uppercase font-medium mb-2">
                    🎵 Current Pick
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={circle.currentPick.albumArt}
                        alt={circle.currentPick.title}
                        width={48}
                        height={48}
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary">
                        {circle.currentPick.title}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {circle.currentPick.artist}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Members */}
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {circle.members.slice(0, 5).map((member: any) => (
                      <div
                        key={member.id}
                        className="w-7 h-7 rounded-full overflow-hidden border-2 border-bg-secondary"
                      >
                        <Image
                          src={member.avatar}
                          alt={member.displayName}
                          width={28}
                          height={28}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    ))}
                  </div>
                  <GlowButton variant="secondary" size="sm">
                    Join Circle
                  </GlowButton>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
