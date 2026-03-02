"use client";

import AppShell from "@/components/layout/AppShell";
import { TopBar } from "@/components/layout/Navigation";
import { GlassCard, GlowButton } from "@/components/ui/GlassCard";
import { mockNotifications } from "@/lib/mock-data";
import { notificationApi } from "@/lib/api";
import { timeAgo } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import { Check, Bell } from "lucide-react";
import { useState, useEffect } from "react";

export default function NotificationsPage() {
  const { setUnreadCount, isAuthenticated } = useStore();
  const [notifications, setNotifications] = useState(mockNotifications);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    notificationApi.getAll()
      .then((res) => {
        if (res.data?.data?.length) setNotifications(res.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleMarkAllRead = async () => {
    setUnreadCount(0);
    try { await notificationApi.markAllRead(); } catch {}
  };

  return (
    <AppShell>
      <TopBar title="Notifications" />

      <div className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold font-display text-text-primary">
            Notifications 🔔
          </h1>
          <GlowButton
            variant="ghost"
            size="sm"
            onClick={handleMarkAllRead}
          >
            <Check size={14} className="inline mr-1" /> Mark all read
          </GlowButton>
        </div>

        <div className="space-y-2">
          {notifications.map((notif: any, i: number) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <GlassCard
                className={`flex items-center gap-3 ${
                  !notif.read ? "border-accent-purple/20 bg-accent-purple/5" : ""
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    notif.read ? "bg-transparent" : "bg-accent-purple"
                  }`}
                />
                <p className="text-sm text-text-primary flex-1">
                  {notif.message}
                </p>
                <span className="text-xs text-text-muted flex-shrink-0">
                  {timeAgo(notif.timestamp)}
                </span>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {notifications.length === 0 && (
          <div className="text-center py-16">
            <Bell size={48} className="text-text-muted mx-auto mb-4" />
            <p className="text-text-secondary">
              no notifications yet. go make some noise 🎵
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
