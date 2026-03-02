"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Compass,
  Search,
  User,
  Bell,
  Plus,
  X,
  Star,
  MessageCircle,
  Swords,
  Music,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/store/useStore";
import { useMemo } from "react";

function useNavItems() {
  const currentUser = useStore((s) => s.currentUser);
  const profileHref = currentUser
    ? `/profile/${currentUser.username}`
    : "/auth/login";

  return useMemo(
    () => [
      { href: "/feed", icon: Home, label: "Home" },
      { href: "/discover", icon: Compass, label: "Discover" },
      { href: "/search", icon: Search, label: "Search" },
      { href: profileHref, icon: User, label: "Profile" },
    ],
    [profileHref]
  );
}

const fabActions = [
  { icon: Star, label: "Rate", href: "/search", color: "bg-accent-purple" },
  { icon: MessageCircle, label: "Shout", href: "#", color: "bg-accent-pink" },
  { icon: Music, label: "Drop", href: "#", color: "bg-accent-cyan" },
  { icon: Swords, label: "War", href: "/wars", color: "bg-accent-orange" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { unreadCount } = useStore();
  const navItems = useNavItems();

  if (
    pathname === "/" ||
    pathname.startsWith("/auth")
  )
    return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="glass-strong border-t border-white/10">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all"
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className={`p-1.5 rounded-xl transition-colors ${
                    isActive
                      ? "bg-accent-purple/20 text-accent-purple"
                      : "text-text-secondary"
                  }`}
                >
                  <item.icon size={22} />
                </motion.div>
                <span
                  className={`text-[10px] font-medium ${
                    isActive ? "text-accent-purple" : "text-text-muted"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { unreadCount } = useStore();
  const currentUser = useStore((s) => s.currentUser);
  const profileHref = currentUser
    ? `/profile/${currentUser.username}`
    : "/auth/login";

  if (pathname === "/" || pathname.startsWith("/auth")) return null;

  const sideNavItems = [
    { href: "/feed", icon: Home, label: "Home" },
    { href: "/discover", icon: Compass, label: "Discover" },
    { href: "/search", icon: Search, label: "Search" },
    { href: "/wars", icon: Swords, label: "Song Wars" },
    { href: "/notifications", icon: Bell, label: "Notifications", badge: unreadCount },
    { href: profileHref, icon: User, label: "Profile" },
  ];

  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 flex-col z-40 glass border-r border-white/10">
      <div className="p-6">
        <Link href="/feed" className="flex items-center gap-2">
          <span className="text-2xl">🎵</span>
          <h1 className="text-xl font-bold font-display gradient-text">
            The Aux
          </h1>
        </Link>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {sideNavItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                isActive
                  ? "bg-accent-purple/15 text-accent-purple"
                  : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
              {item.badge ? (
                <span className="ml-auto bg-accent-pink text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="p-4">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:bg-white/5 hover:text-text-primary transition-all"
        >
          <span className="text-lg">⚙️</span>
          <span className="font-medium">Settings</span>
        </Link>
      </div>
    </aside>
  );
}

export function FAB() {
  const pathname = usePathname();
  const { isFabOpen, setFabOpen } = useStore();

  if (pathname === "/" || pathname.startsWith("/auth")) return null;

  return (
    <div className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-50">
      <AnimatePresence>
        {isFabOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-16 right-0 flex flex-col gap-3 items-end"
          >
            {fabActions.map((action, i) => (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={action.href}
                  onClick={() => setFabOpen(false)}
                  className="flex items-center gap-2"
                >
                  <span className="glass px-3 py-1.5 rounded-lg text-sm font-medium text-text-primary">
                    {action.label}
                  </span>
                  <div
                    className={`${action.color} p-2.5 rounded-full shadow-lg`}
                  >
                    <action.icon size={18} className="text-white" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        onClick={() => setFabOpen(!isFabOpen)}
        className="bg-gradient-to-r from-accent-purple to-accent-pink p-4 rounded-full shadow-lg glow-purple"
      >
        <motion.div
          animate={{ rotate: isFabOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {isFabOpen ? (
            <X size={24} className="text-white" />
          ) : (
            <Plus size={24} className="text-white" />
          )}
        </motion.div>
      </motion.button>
    </div>
  );
}

export function TopBar({
  title,
  showBack = false,
}: {
  title?: string;
  showBack?: boolean;
}) {
  const { unreadCount } = useStore();

  return (
    <header className="sticky top-0 z-30 glass-strong md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎵</span>
          <h1 className="text-lg font-bold font-display gradient-text">
            {title || "The Aux"}
          </h1>
        </div>
        <Link href="/notifications" className="relative p-2">
          <Bell size={22} className="text-text-secondary" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-0.5 -right-0.5 bg-accent-pink text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full"
            >
              {unreadCount}
            </motion.span>
          )}
        </Link>
      </div>
    </header>
  );
}
