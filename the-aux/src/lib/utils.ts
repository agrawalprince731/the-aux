import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
}

export function timeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString();
}

export function getRandomEmoji(): string {
  const emojis = ["🔥", "💀", "😭", "✨", "💅", "🗑️", "🤝", "💜", "🎵", "🎧"];
  return emojis[Math.floor(Math.random() * emojis.length)];
}

export function generateAuraColors(genres: string[]): string[] {
  const genreColorMap: Record<string, string> = {
    pop: "#ec4899",
    "indie": "#10b981",
    rock: "#ef4444",
    "hip-hop": "#f97316",
    rap: "#f97316",
    electronic: "#06b6d4",
    jazz: "#8b5cf6",
    classical: "#6366f1",
    rnb: "#ec4899",
    country: "#eab308",
    metal: "#dc2626",
    folk: "#10b981",
    latin: "#f97316",
    kpop: "#d946ef",
    alternative: "#8b5cf6",
  };
  const colors = genres.map(
    (g) => genreColorMap[g.toLowerCase()] || "#8b5cf6"
  );
  return [...new Set(colors)].slice(0, 3);
}
