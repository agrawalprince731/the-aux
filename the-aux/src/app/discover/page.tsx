"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { AlbumCard, SongCard } from "@/components/ui/AlbumCard";
import { SectionHeader, GlowButton, GlassCard } from "@/components/ui/GlassCard";
import { VibeTag } from "@/components/ui/VibeTag";
import { SongWarBattle } from "@/components/features/SongWarBattle";
import { BlindListen, MusicRoulette } from "@/components/features/DiscoverFeatures";
import { mockSongs, mockWars, vibeOptions, mockLists } from "@/lib/mock-data";
import { discoverApi, warApi, listApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function DiscoverPage() {
  const { isAuthenticated } = useStore();
  const [trending, setTrending] = useState(mockSongs.slice(0, 6));
  const [wars, setWars] = useState(mockWars);
  const [lists, setLists] = useState(mockLists);
  const [spotlight, setSpotlight] = useState(mockSongs[5]);
  const [horoscope, setHoroscope] = useState<any>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    
    const load = async () => {
      try {
        const [trendRes, warRes, listRes] = await Promise.allSettled([
          discoverApi.getTrending(),
          warApi.browse(),
          listApi.browse(),
        ]);
        if (trendRes.status === "fulfilled" && trendRes.value.data?.data?.length) {
          setTrending(trendRes.value.data.data);
        }
        if (warRes.status === "fulfilled" && warRes.value.data?.data?.length) {
          setWars(warRes.value.data.data);
        }
        if (listRes.status === "fulfilled" && listRes.value.data?.data?.length) {
          setLists(listRes.value.data.data);
        }
      } catch {
        // keep mock data
      }

      try {
        const hRes = await discoverApi.getHoroscope();
        if (hRes.data?.data) setHoroscope(hRes.data.data);
      } catch {
        // ignore
      }
    };
    load();
  }, [isAuthenticated]);
  return (
    <AppShell>
      <TopBar title="Discover" />

      <div className="max-w-4xl mx-auto px-4 py-4 space-y-8">
        {/* Trending in Community */}
        <section>
          <SectionHeader
            title="Trending in Community"
            emoji="🔥"
            action={
              <Link href="#" className="text-xs text-accent-purple hover:underline">
                See all
              </Link>
            }
          />
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {trending.map((song: any) => (
              <AlbumCard key={song.id} song={song} size="md" />
            ))}
          </div>
        </section>

        {/* Music Roulette & Blind Listen */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MusicRoulette songs={mockSongs} />
          <BlindListen song={mockSongs[Math.floor(Math.random() * mockSongs.length)]} />
        </div>

        {/* Song Wars */}
        <section>
          <SectionHeader
            title="Song Wars"
            emoji="⚔️"
            action={
              <Link href="/wars" className="text-xs text-accent-purple hover:underline">
                All wars →
              </Link>
            }
          />
          <SongWarBattle war={wars[0]} />
        </section>

        {/* Browse by Vibe */}
        <section>
          <SectionHeader title="Browse by Vibe" emoji="🏷️" />
          <div className="flex flex-wrap gap-2">
            {vibeOptions.map((vibe) => (
              <VibeTag key={vibe} vibe={vibe} size="md" />
            ))}
          </div>
        </section>

        {/* Music Horoscope */}
        <section>
          <GlassCard className="text-center py-8">
            <span className="text-4xl mb-4 block">🔮</span>
            <h3 className="text-lg font-bold font-display text-text-primary mb-2">
              Your Music Horoscope
            </h3>
            <p className="text-sm text-text-secondary mb-4 max-w-sm mx-auto">
              based on your recent listens, the stars say you need more bass in your life. 
              try some drum & bass today. trust the process.
            </p>
            <div className="flex justify-center gap-3">
              <SongCard song={mockSongs[1]} />
            </div>
          </GlassCard>
        </section>

        {/* Spotlight of the Week */}
        <section>
          <SectionHeader title="Spotlight of the Week" emoji="🏆" />
          <GlassCard className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-40 h-40 rounded-2xl overflow-hidden flex-shrink-0 glow-purple">
              <Image
                src={spotlight.albumArt}
                alt={spotlight.album}
                width={160}
                height={160}
                className="object-cover w-full h-full"
              />
            </div>
            <div className="flex-1 text-center md:text-left">
              <span className="text-xs text-accent-cyan font-medium uppercase tracking-wider">
                Hidden Gem
              </span>
              <h3 className="text-xl font-bold font-display text-text-primary mt-1">
                {spotlight.title}
              </h3>
              <p className="text-sm text-text-secondary">
                {spotlight.artist} · {spotlight.album}
              </p>
              <p className="text-sm text-text-secondary mt-2">
                &ldquo;this song is the auditory equivalent of staring at the ceiling at 3am 
                while questioning every life decision. absolute perfection.&rdquo;
              </p>
              <div className="flex gap-2 mt-3 justify-center md:justify-start flex-wrap">
                {(spotlight.vibes || []).map((v: string) => (
                  <VibeTag key={v} vibe={v} size="sm" />
                ))}
              </div>
            </div>
          </GlassCard>
        </section>

        {/* Community Lists */}
        <section>
          <SectionHeader
            title="Community Lists"
            emoji="📋"
            action={
              <Link href="/lists" className="text-xs text-accent-purple hover:underline">
                Browse all →
              </Link>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lists.map((list: any) => (
              <Link key={list.id} href={`/lists/${list.id}`}>
                <GlassCard>
                  <h4 className="text-sm font-bold text-text-primary mb-2">
                    {list.title}
                  </h4>
                  <p className="text-xs text-text-secondary mb-3">
                    {list.description}
                  </p>
                  <div className="flex gap-2 overflow-hidden">
                    {list.items.slice(0, 4).map((song: any) => (
                      <div key={song.id} className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                        <Image
                          src={song.albumArt}
                          alt={song.title}
                          width={48}
                          height={48}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 mt-3 text-xs text-text-muted">
                    <span>❤️ {list.likes}</span>
                    <span>📌 {list.saves}</span>
                    <span>by @{list.creator.username}</span>
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
