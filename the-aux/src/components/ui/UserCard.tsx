"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import type { MockUser } from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";

interface UserCardProps {
  user: MockUser;
  showCompat?: boolean;
  compat?: number;
}

export function UserCard({ user, showCompat = false, compat = 0 }: UserCardProps) {
  return (
    <Link href={`/profile/${user.username}`}>
      <motion.div
        whileHover={{ y: -2 }}
        className="glass rounded-2xl p-4 card-hover flex items-center gap-3"
      >
        <div
          className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0"
          style={{
            boxShadow: `0 0 12px ${user.auraColors[0]}40`,
          }}
        >
          <Image
            src={user.avatar}
            alt={user.displayName}
            width={48}
            height={48}
            className="object-cover w-full h-full"
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-text-primary truncate">
            {user.displayName}
          </p>
          <p className="text-xs text-text-secondary truncate">
            @{user.username}
          </p>
          <p className="text-xs text-text-muted mt-0.5">
            {formatNumber(user.followers)} followers
          </p>
        </div>

        {showCompat && compat > 0 && (
          <div className="flex-shrink-0">
            <div className="bg-accent-purple/20 px-2.5 py-1 rounded-full">
              <span className="text-xs font-bold text-accent-purple">
                {compat}% 🎶
              </span>
            </div>
          </div>
        )}
      </motion.div>
    </Link>
  );
}

export function UserAvatar({
  user,
  size = "md",
}: {
  user: MockUser;
  size?: "sm" | "md" | "lg";
}) {
  const sizeMap = { sm: 32, md: 40, lg: 56 };
  const px = sizeMap[size];

  return (
    <Link href={`/profile/${user.username}`}>
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="rounded-full overflow-hidden flex-shrink-0"
        style={{
          width: px,
          height: px,
          boxShadow: `0 0 10px ${user.auraColors[0]}30`,
        }}
      >
        <Image
          src={user.avatar}
          alt={user.displayName}
          width={px}
          height={px}
          className="object-cover w-full h-full"
        />
      </motion.div>
    </Link>
  );
}
