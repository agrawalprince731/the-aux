"use client";

import { motion } from "framer-motion";

export function GlassCard({
  children,
  className = "",
  hover = true,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}) {
  return (
    <motion.div
      whileHover={hover ? { y: -2 } : {}}
      onClick={onClick}
      className={`glass rounded-2xl p-4 ${hover ? "card-hover" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function GlowButton({
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
  disabled = false,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const variants = {
    primary:
      "bg-gradient-to-r from-accent-purple to-accent-pink text-white hover:glow-purple",
    secondary:
      "glass border-accent-purple/30 text-accent-purple hover:bg-accent-purple/10",
    ghost: "text-text-secondary hover:text-text-primary hover:bg-white/5",
    danger: "bg-accent-red/20 text-accent-red border border-accent-red/30 hover:bg-accent-red/30",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      disabled={disabled}
      onClick={onClick}
      className={`font-semibold rounded-xl transition-all ${variants[variant]} ${sizes[size]} disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function SectionHeader({
  title,
  emoji,
  action,
}: {
  title: string;
  emoji?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-bold font-display text-text-primary flex items-center gap-2">
        {emoji && <span>{emoji}</span>}
        {title}
      </h2>
      {action}
    </div>
  );
}

export function EmptyState({
  emoji,
  title,
  description,
}: {
  emoji: string;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <span className="text-5xl mb-4">{emoji}</span>
      <h3 className="text-lg font-bold font-display text-text-primary mb-2">
        {title}
      </h3>
      <p className="text-sm text-text-secondary max-w-xs">{description}</p>
    </motion.div>
  );
}

export function SkeletonCard() {
  return (
    <div className="glass rounded-2xl p-4 animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-white/10" />
        <div className="flex-1">
          <div className="h-3 bg-white/10 rounded w-24 mb-1.5" />
          <div className="h-2.5 bg-white/10 rounded w-16" />
        </div>
      </div>
      <div className="h-3 bg-white/10 rounded w-full mb-2" />
      <div className="h-3 bg-white/10 rounded w-3/4 mb-3" />
      <div className="flex gap-2">
        <div className="h-6 bg-white/10 rounded-full w-12" />
        <div className="h-6 bg-white/10 rounded-full w-12" />
        <div className="h-6 bg-white/10 rounded-full w-12" />
      </div>
    </div>
  );
}
