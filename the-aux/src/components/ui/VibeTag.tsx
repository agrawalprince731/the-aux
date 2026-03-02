"use client";

import { motion } from "framer-motion";

const vibeColors: Record<string, string> = {
  "sad girl autumn": "from-blue-500/20 to-purple-500/20 border-blue-400/30 text-blue-300",
  "main character energy": "from-yellow-500/20 to-orange-500/20 border-yellow-400/30 text-yellow-300",
  "3am thoughts": "from-indigo-500/20 to-purple-500/20 border-indigo-400/30 text-indigo-300",
  "gym arc": "from-red-500/20 to-orange-500/20 border-red-400/30 text-red-300",
  "unhinged roadtrip": "from-green-500/20 to-yellow-500/20 border-green-400/30 text-green-300",
  "cottagecore": "from-emerald-500/20 to-green-500/20 border-emerald-400/30 text-emerald-300",
  "villain era": "from-purple-500/20 to-red-500/20 border-purple-400/30 text-purple-300",
  "golden hour": "from-amber-500/20 to-yellow-500/20 border-amber-400/30 text-amber-300",
  "late night drive": "from-cyan-500/20 to-blue-500/20 border-cyan-400/30 text-cyan-300",
  "existential crisis": "from-gray-500/20 to-purple-500/20 border-gray-400/30 text-gray-300",
  "hot girl walk": "from-pink-500/20 to-rose-500/20 border-pink-400/30 text-pink-300",
  "healing era": "from-teal-500/20 to-cyan-500/20 border-teal-400/30 text-teal-300",
  "euphoric": "from-violet-500/20 to-fuchsia-500/20 border-violet-400/30 text-violet-300",
  "nostalgic": "from-amber-500/20 to-orange-500/20 border-amber-400/30 text-amber-300",
  "dreamy": "from-purple-500/20 to-pink-500/20 border-purple-400/30 text-purple-300",
  "groovy": "from-orange-500/20 to-yellow-500/20 border-orange-400/30 text-orange-300",
  "cathartic": "from-red-500/20 to-pink-500/20 border-red-400/30 text-red-300",
  "atmospheric": "from-slate-500/20 to-blue-500/20 border-slate-400/30 text-slate-300",
  "transcendent": "from-violet-500/20 to-indigo-500/20 border-violet-400/30 text-violet-300",
  "intimate": "from-rose-500/20 to-pink-500/20 border-rose-400/30 text-rose-300",
  "bright": "from-yellow-500/20 to-lime-500/20 border-yellow-400/30 text-yellow-300",
  "empowering": "from-fuchsia-500/20 to-pink-500/20 border-fuchsia-400/30 text-fuchsia-300",
  "unhinged": "from-red-500/20 to-orange-500/20 border-red-400/30 text-red-300",
  "aggressive": "from-red-600/20 to-red-500/20 border-red-500/30 text-red-300",
  "storytelling": "from-amber-500/20 to-yellow-500/20 border-amber-400/30 text-amber-300",
  "timeless": "from-gray-500/20 to-slate-500/20 border-gray-400/30 text-gray-300",
  "epic": "from-violet-500/20 to-purple-500/20 border-violet-400/30 text-violet-300",
  "melancholy": "from-blue-600/20 to-indigo-500/20 border-blue-500/30 text-blue-300",
  "warm": "from-orange-500/20 to-amber-500/20 border-orange-400/30 text-orange-300",
  "longing": "from-pink-500/20 to-purple-500/20 border-pink-400/30 text-pink-300",
  "soft": "from-rose-400/20 to-pink-400/20 border-rose-300/30 text-rose-300",
  "carefree": "from-lime-500/20 to-green-500/20 border-lime-400/30 text-lime-300",
  "default": "from-purple-500/20 to-pink-500/20 border-purple-400/30 text-purple-300",
};

export function VibeTag({
  vibe,
  size = "sm",
  onClick,
}: {
  vibe: string;
  size?: "sm" | "md";
  onClick?: () => void;
}) {
  const cleanVibe = vibe.replace(/[^\w\s]/g, "").trim().toLowerCase();
  const colorClass = vibeColors[cleanVibe] || vibeColors.default;

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`inline-flex items-center bg-gradient-to-r ${colorClass} border rounded-full font-medium transition-all ${
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm"
      }`}
    >
      {vibe}
    </motion.button>
  );
}

export function GenrePill({ genre }: { genre: string }) {
  const colors = [
    "bg-accent-purple/20 text-accent-purple border-accent-purple/30",
    "bg-accent-pink/20 text-accent-pink border-accent-pink/30",
    "bg-accent-cyan/20 text-accent-cyan border-accent-cyan/30",
    "bg-accent-green/20 text-accent-green border-accent-green/30",
    "bg-accent-orange/20 text-accent-orange border-accent-orange/30",
  ];
  const hash = genre.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const color = colors[hash % colors.length];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${color}`}
    >
      {genre}
    </span>
  );
}
