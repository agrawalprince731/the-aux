"use client";

import AppShell from "@/components/layout/AppShell";
import { GlassCard, GlowButton } from "@/components/ui/GlassCard";
import { GenrePill } from "@/components/ui/VibeTag";
import { mockUsers, mockSongs } from "@/lib/mock-data";
import { wrappedApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Share2, Download } from "lucide-react";

const wrappedSlides = [
  {
    title: "Your Year in Music 🎵",
    subtitle: "2025 Wrapped",
    bg: "from-purple-900 via-pink-900 to-purple-900",
    content: (
      <div className="text-center">
        <motion.p
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-7xl font-bold font-mono gradient-text mb-4"
        >
          342
        </motion.p>
        <p className="text-xl text-text-secondary">songs rated this year</p>
        <p className="text-sm text-text-muted mt-2">
          that&apos;s almost one per day. touch grass bestie 🌱
        </p>
      </div>
    ),
  },
  {
    title: "Your Top Genre 🎸",
    subtitle: "What defined your year",
    bg: "from-cyan-900 via-blue-900 to-purple-900",
    content: (
      <div className="text-center">
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-4xl font-bold font-display gradient-text-cyan mb-4"
        >
          Indie
        </motion.p>
        <p className="text-sm text-text-secondary mb-6">
          you are chronically indie. we get it. you&apos;re different.
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {["Indie", "Alternative", "Dream Pop", "Shoegaze", "Folk"].map((g) => (
            <GenrePill key={g} genre={g} />
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Your #1 Song 🏆",
    subtitle: "Most played all year",
    bg: "from-orange-900 via-red-900 to-pink-900",
    content: (
      <div className="text-center">
        <motion.div
          initial={{ rotate: -10, scale: 0.8 }}
          animate={{ rotate: 0, scale: 1 }}
          className="w-40 h-40 rounded-2xl overflow-hidden mx-auto mb-4 glow-purple"
        >
          <Image
            src="https://picsum.photos/seed/album1/300/300"
            alt=""
            width={160}
            height={160}
            className="object-cover w-full h-full"
          />
        </motion.div>
        <p className="text-xl font-bold text-text-primary">Pink + White</p>
        <p className="text-sm text-text-secondary">Frank Ocean</p>
        <p className="text-xs text-text-muted mt-2">
          played 247 times · you ok?
        </p>
      </div>
    ),
  },
  {
    title: "Your Music Personality 🧬",
    subtitle: "Based on your taste",
    bg: "from-violet-900 via-purple-900 to-indigo-900",
    content: (
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring" }}
          className="text-6xl mb-4"
        >
          🌿
        </motion.div>
        <p className="text-2xl font-bold font-display gradient-text mb-2">
          The Indie Wanderer
        </p>
        <p className="text-sm text-text-secondary max-w-xs mx-auto">
          you discover music like you discover coffee shops — 
          obsessively, with great taste, and no one asked.
        </p>
      </div>
    ),
  },
  {
    title: "Your Aura ✨",
    subtitle: "This is your energy",
    bg: "from-purple-900 via-pink-900 to-cyan-900",
    content: (
      <div className="text-center">
        <motion.div
          animate={{
            background: [
              "radial-gradient(circle, #8b5cf640, #ec489940, #06b6d440)",
              "radial-gradient(circle, #06b6d440, #8b5cf640, #ec489940)",
              "radial-gradient(circle, #ec489940, #06b6d440, #8b5cf640)",
            ],
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="w-48 h-48 rounded-full mx-auto mb-6"
        />
        <p className="text-lg font-bold text-text-primary mb-2">
          Purple · Pink · Cyan
        </p>
        <p className="text-sm text-text-secondary">
          your aura says &quot;i cry at concerts and i&apos;m not sorry about it&quot;
        </p>
      </div>
    ),
  },
];

export default function WrappedPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { isAuthenticated, currentUser } = useStore();
  const [wrappedData, setWrappedData] = useState<any>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    wrappedApi.get().then((res) => {
      if (res.data?.data) setWrappedData(res.data.data);
    }).catch(() => {});
  }, [isAuthenticated]);

  const nextSlide = () =>
    setCurrentSlide((prev) => Math.min(prev + 1, wrappedSlides.length - 1));
  const prevSlide = () => setCurrentSlide((prev) => Math.max(prev - 1, 0));

  const slide = wrappedSlides[currentSlide];

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Progress Bar */}
      <div className="flex gap-1 px-4 pt-4 z-10 relative">
        {wrappedSlides.map((_, i) => (
          <div
            key={i}
            className="flex-1 h-1 rounded-full overflow-hidden bg-white/10"
          >
            <motion.div
              className="h-full bg-white/60"
              initial={{ width: "0%" }}
              animate={{ width: i <= currentSlide ? "100%" : "0%" }}
              transition={{ duration: 0.3 }}
            />
          </div>
        ))}
      </div>

      {/* Slide Content */}
      <div className="flex-1 flex items-center justify-center px-6 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md"
          >
            <div className="text-center mb-8">
              <p className="text-xs text-accent-purple font-medium uppercase tracking-wider mb-2">
                {slide.subtitle}
              </p>
              <h2 className="text-2xl font-bold font-display text-text-primary">
                {slide.title}
              </h2>
            </div>

            <div className="glass rounded-3xl p-8">
              {slide.content}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <button
          onClick={prevSlide}
          disabled={currentSlide === 0}
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full glass disabled:opacity-20 hover:bg-white/10 transition-colors"
        >
          <ChevronLeft size={20} className="text-text-primary" />
        </button>
        <button
          onClick={nextSlide}
          disabled={currentSlide === wrappedSlides.length - 1}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full glass disabled:opacity-20 hover:bg-white/10 transition-colors"
        >
          <ChevronRight size={20} className="text-text-primary" />
        </button>
      </div>

      {/* Bottom Actions */}
      <div className="flex gap-3 justify-center p-6">
        <GlowButton variant="secondary" size="sm">
          <Share2 size={14} className="inline mr-1" /> Share
        </GlowButton>
        <GlowButton size="sm">
          <Download size={14} className="inline mr-1" /> Save Card
        </GlowButton>
      </div>
    </div>
  );
}
