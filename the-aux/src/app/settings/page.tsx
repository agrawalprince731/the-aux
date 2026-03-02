"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { GlassCard, GlowButton, SectionHeader } from "@/components/ui/GlassCard";
import { mockUsers } from "@/lib/mock-data";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import {
  User,
  Music,
  Bell,
  Palette,
  Shield,
  Trash2,
  LogOut,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

export default function SettingsPage() {
  const [accentColor, setAccentColor] = useState("#8b5cf6");
  const { currentUser, logout } = useStore();
  // Use real user if authenticated, otherwise fall back to mock
  const user = currentUser
    ? {
        displayName: currentUser.displayName || "User",
        username: currentUser.username,
        bio: currentUser.bio || "",
        pronouns: currentUser.pronouns || "",
        avatar: currentUser.avatarUrl || "/default-avatar.png",
      }
    : mockUsers[0];

  const accentOptions = [
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#10b981",
    "#f97316",
    "#ef4444",
    "#6366f1",
    "#d946ef",
  ];

  return (
    <AppShell>
      <TopBar title="Settings" />

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-6">
        <h1 className="text-xl font-bold font-display text-text-primary">
          Settings ⚙️
        </h1>

        {/* Profile Section */}
        <section>
          <SectionHeader title="Profile" emoji="👤" />
          <GlassCard>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full overflow-hidden glow-purple">
                <Image
                  src={user.avatar}
                  alt=""
                  width={64}
                  height={64}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="flex-1">
                <p className="font-bold text-text-primary">{user.displayName}</p>
                <p className="text-xs text-text-secondary">@{user.username}</p>
              </div>
              <GlowButton variant="secondary" size="sm">
                Edit
              </GlowButton>
            </div>

            <div className="space-y-3">
              {[
                { label: "Display Name", value: user.displayName },
                { label: "Username", value: user.username },
                { label: "Bio", value: user.bio },
                { label: "Pronouns", value: user.pronouns },
              ].map((field) => (
                <div
                  key={field.label}
                  className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
                >
                  <span className="text-sm text-text-secondary">
                    {field.label}
                  </span>
                  <span className="text-sm text-text-primary">{field.value}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>

        {/* Spotify */}
        <section>
          <SectionHeader title="Spotify Connection" emoji="🎧" />
          <GlassCard>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#1DB954]/20 flex items-center justify-center">
                <Music size={18} className="text-[#1DB954]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-text-primary">
                  Spotify Connected
                </p>
                <p className="text-xs text-text-secondary">
                  Last synced 2 minutes ago
                </p>
              </div>
              <GlowButton variant="ghost" size="sm">
                <ExternalLink size={14} className="inline mr-1" /> Reconnect
              </GlowButton>
            </div>
          </GlassCard>
        </section>

        {/* Theme */}
        <section>
          <SectionHeader title="Theme" emoji="🎨" />
          <GlassCard>
            <p className="text-sm text-text-secondary mb-3">Accent Color</p>
            <div className="flex gap-2 flex-wrap">
              {accentOptions.map((color) => (
                <motion.button
                  key={color}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setAccentColor(color)}
                  className={`w-8 h-8 rounded-full transition-all ${
                    accentColor === color
                      ? "ring-2 ring-white ring-offset-2 ring-offset-bg-secondary"
                      : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </GlassCard>
        </section>

        {/* Privacy */}
        <section>
          <SectionHeader title="Privacy" emoji="🔒" />
          <GlassCard className="space-y-3">
            {[
              { label: "Private Profile", desc: "Only followers can see your activity" },
              { label: "Hide Now Playing", desc: "Don't show what you're listening to" },
              { label: "Hide Ratings", desc: "Keep your ratings private" },
            ].map((setting) => (
              <div
                key={setting.label}
                className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
              >
                <div>
                  <p className="text-sm text-text-primary">{setting.label}</p>
                  <p className="text-xs text-text-muted">{setting.desc}</p>
                </div>
                <div className="w-10 h-5 bg-white/10 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-text-muted rounded-full absolute top-0.5 left-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </GlassCard>
        </section>

        {/* Notifications */}
        <section>
          <SectionHeader title="Notifications" emoji="🔔" />
          <GlassCard className="space-y-3">
            {[
              { label: "Song Drops", desc: "When someone sends you a song" },
              { label: "Reactions", desc: "When someone reacts to your content" },
              { label: "New Followers", desc: "When someone follows you" },
              { label: "Song Wars", desc: "War results and new battles" },
              { label: "Music Circles", desc: "New picks and discussions" },
            ].map((setting) => (
              <div
                key={setting.label}
                className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
              >
                <div>
                  <p className="text-sm text-text-primary">{setting.label}</p>
                  <p className="text-xs text-text-muted">{setting.desc}</p>
                </div>
                <div className="w-10 h-5 bg-accent-purple/30 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-accent-purple rounded-full absolute top-0.5 right-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </GlassCard>
        </section>

        {/* Danger Zone */}
        <section>
          <SectionHeader title="Account" emoji="⚠️" />
          <div className="space-y-2">
            <button onClick={logout} className="w-full">
              <GlassCard className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <LogOut size={18} className="text-text-secondary" />
                  <span className="text-sm text-text-primary">Log Out</span>
                </div>
                <ChevronRight size={16} className="text-text-muted" />
              </GlassCard>
            </button>
            <GlassCard className="flex items-center justify-between border-accent-red/20">
              <div className="flex items-center gap-3">
                <Trash2 size={18} className="text-accent-red" />
                <span className="text-sm text-accent-red">Delete Account</span>
              </div>
              <ChevronRight size={16} className="text-accent-red/50" />
            </GlassCard>
          </div>
        </section>

        <p className="text-center text-xs text-text-muted py-4">
          The Aux v1.0.0 · Made with 💜 and questionable music taste
        </p>
      </div>
    </AppShell>
  );
}
