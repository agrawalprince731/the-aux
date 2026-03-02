"use client";

import { motion } from "framer-motion";
import { useState } from "react";

const reactions = ["🔥", "💀", "😭", "🤝", "💅", "🗑️"];

interface EmojiReactionsProps {
  items: { emoji: string; count: number }[];
  onReact?: (emoji: string) => void;
  userReactions?: string[];
}

export function EmojiReactions({
  items,
  onReact,
  userReactions = [],
}: EmojiReactionsProps) {
  const [showAll, setShowAll] = useState(false);

  const mergedReactions = reactions.map((emoji) => {
    const existing = items.find((r) => r.emoji === emoji);
    return {
      emoji,
      count: existing?.count || 0,
      active: userReactions.includes(emoji),
    };
  });

  const displayed = showAll
    ? mergedReactions
    : mergedReactions.filter((r) => r.count > 0).slice(0, 4);

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {displayed.map((reaction) => (
        <motion.button
          key={reaction.emoji}
          whileTap={{ scale: 1.3 }}
          whileHover={{ scale: 1.1 }}
          onClick={() => onReact?.(reaction.emoji)}
          className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-all ${
            reaction.active
              ? "bg-accent-purple/20 border border-accent-purple/40"
              : "bg-white/5 border border-white/10 hover:border-white/20"
          }`}
        >
          <span>{reaction.emoji}</span>
          {reaction.count > 0 && (
            <span className="font-mono text-text-secondary">
              {reaction.count}
            </span>
          )}
        </motion.button>
      ))}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowAll(!showAll)}
        className="px-2 py-1 rounded-full text-xs bg-white/5 border border-white/10 hover:border-white/20 text-text-muted transition-all"
      >
        {showAll ? "−" : "+"}
      </motion.button>
    </div>
  );
}
