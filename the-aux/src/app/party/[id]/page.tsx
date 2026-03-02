"use client";

import AppShell from "@/components/layout/AppShell";
import { GlassCard, GlowButton } from "@/components/ui/GlassCard";
import { UserAvatar } from "@/components/ui/UserCard";
import { mockUsers, mockSongs } from "@/lib/mock-data";
import { partyApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { use, useState, useEffect } from "react";
import {
  ArrowLeft,
  Play,
  Pause,
  SkipForward,
  Send,
  Users,
  Music,
} from "lucide-react";

const defaultMessages = [
  { user: mockUsers[0], text: "this song goes SO hard 🔥🔥🔥", time: "2m" },
  { user: mockUsers[1], text: "ok who added this lmaooo 💀", time: "1m" },
  { user: mockUsers[2], text: "no skip!! let it play omg", time: "30s" },
  { user: mockUsers[3], text: "adding something spicy next 👀", time: "10s" },
];

export default function PartyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [isPlaying, setIsPlaying] = useState(true);
  const [message, setMessage] = useState("");
  const { isAuthenticated } = useStore();
  const [currentSong, setCurrentSong] = useState(mockSongs[0]);
  const [queue, setQueue] = useState(mockSongs.slice(1, 5));
  const [partyMessages, setPartyMessages] = useState(defaultMessages);
  const [members, setMembers] = useState(mockUsers.slice(0, 4));
  const [partyName, setPartyName] = useState("Listening Party 🎉");

  useEffect(() => {
    if (!isAuthenticated) return;
    partyApi.getById(id).then((res) => {
      const d = res.data?.data;
      if (d) {
        if (d.name) setPartyName(d.name);
        if (d.currentTrack) {
          setCurrentSong({
            ...mockSongs[0],
            title: d.currentTrack.title || mockSongs[0].title,
            artist: d.currentTrack.artist || mockSongs[0].artist,
            albumArt: d.currentTrack.albumArt || mockSongs[0].albumArt,
          });
        }
        if (Array.isArray(d.queue) && d.queue.length > 0) {
          setQueue(d.queue.map((s: any, i: number) => ({
            ...(mockSongs[i + 1] || mockSongs[0]),
            id: s.id || `q-${i}`,
            title: s.title || "Unknown",
            artist: s.artist || "Unknown",
            albumArt: s.albumArt || mockSongs[0].albumArt,
          })));
        }
        if (Array.isArray(d.members) && d.members.length > 0) {
          setMembers(d.members.map((m: any) => ({
            ...mockUsers[0],
            id: m.id,
            username: m.username,
            displayName: m.displayName || m.username,
            avatar: m.avatarUrl || mockUsers[0].avatar,
          })));
        }
      }
    }).catch(() => {});
    // TODO: Connect Socket.io for real-time party updates
  }, [id, isAuthenticated]);

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 glass">
        <Link
          href="/feed"
          className="p-2 rounded-full hover:bg-white/5 transition-colors"
        >
          <ArrowLeft size={20} className="text-text-primary" />
        </Link>
        <div className="text-center">
          <p className="text-sm font-bold text-text-primary">
            {partyName}
          </p>
          <p className="text-xs text-text-muted">
            {members.length} vibing right now
          </p>
        </div>
        <div className="flex -space-x-2">
          {members.slice(0, 3).map((u) => (
            <div
              key={u.id}
              className="w-6 h-6 rounded-full overflow-hidden border border-bg-secondary"
            >
              <Image
                src={u.avatar}
                alt=""
                width={24}
                height={24}
                className="object-cover w-full h-full"
              />
            </div>
          ))}
          <div className="w-6 h-6 rounded-full bg-accent-purple/30 flex items-center justify-center border border-bg-secondary">
            <span className="text-[8px] text-accent-purple">+1</span>
          </div>
        </div>
      </div>

      {/* Now Playing */}
      <div className="px-6 py-8 text-center">
        <motion.div
          animate={{ rotate: isPlaying ? 360 : 0 }}
          transition={{
            duration: 8,
            repeat: isPlaying ? Infinity : 0,
            ease: "linear",
          }}
          className="w-48 h-48 rounded-full overflow-hidden mx-auto mb-6 glow-purple border-4 border-white/10"
        >
          <Image
            src={currentSong.albumArt}
            alt={currentSong.title}
            width={192}
            height={192}
            className="object-cover w-full h-full"
          />
        </motion.div>

        <p className="text-lg font-bold text-text-primary">{currentSong.title}</p>
        <p className="text-sm text-text-secondary">{currentSong.artist}</p>

        {/* Progress Bar */}
        <div className="mt-4 mx-auto max-w-xs">
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-accent-purple rounded-full"
              initial={{ width: "30%" }}
              animate={{ width: isPlaying ? "100%" : "30%" }}
              transition={{ duration: 180, ease: "linear" }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-text-muted mt-1">
            <span>1:23</span>
            <span>3:45</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mt-4">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-14 h-14 rounded-full bg-accent-purple flex items-center justify-center glow-purple"
          >
            {isPlaying ? (
              <Pause size={24} className="text-white" />
            ) : (
              <Play size={24} className="text-white ml-1" />
            )}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="p-3 rounded-full glass"
          >
            <SkipForward size={18} className="text-text-secondary" />
          </motion.button>
        </div>
      </div>

      {/* Queue */}
      <div className="px-4 mb-3">
        <p className="text-[10px] text-accent-purple uppercase font-medium mb-2">
          Up Next
        </p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {queue.map((song) => (
            <div
              key={song.id}
              className="flex items-center gap-2 glass rounded-lg p-2 flex-shrink-0"
            >
              <div className="w-8 h-8 rounded overflow-hidden">
                <Image
                  src={song.albumArt}
                  alt=""
                  width={32}
                  height={32}
                  className="object-cover w-full h-full"
                />
              </div>
              <div>
                <p className="text-xs text-text-primary font-medium truncate max-w-[100px]">
                  {song.title}
                </p>
                <p className="text-[10px] text-text-muted">{song.artist}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 flex flex-col glass rounded-t-3xl">
        <div className="px-4 py-3 border-b border-white/5">
          <p className="text-xs font-medium text-text-secondary">
            Live Chat 💬
          </p>
        </div>
        
        <div className="flex-1 px-4 py-3 space-y-3 overflow-y-auto max-h-60">
          {partyMessages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-2"
            >
              <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0">
                <Image
                  src={msg.user.avatar}
                  alt=""
                  width={24}
                  height={24}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-accent-purple">
                    {msg.user.displayName}
                  </span>
                  <span className="text-[10px] text-text-muted">{msg.time}</span>
                </div>
                <p className="text-sm text-text-primary">{msg.text}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Message Input */}
        <div className="px-4 py-3 border-t border-white/5">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="say something..."
              className="flex-1 glass rounded-full px-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-purple/30"
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-full bg-accent-purple"
            >
              <Send size={16} className="text-white" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
