"use client";

import { useEffect } from "react";
import { useStore } from "@/store/useStore";

/**
 * Loads user session on app mount from stored JWT tokens.
 * Sets a simple `aux_logged_in` cookie so the Next.js middleware
 * can do basic route guarding without reading localStorage.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const loadUser = useStore((s) => s.loadUser);
  const isAuthenticated = useStore((s) => s.isAuthenticated);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Sync a cookie for the middleware auth guard
  useEffect(() => {
    if (isAuthenticated) {
      document.cookie = "aux_logged_in=1; path=/; max-age=604800; SameSite=Lax";
    } else {
      document.cookie = "aux_logged_in=; path=/; max-age=0";
    }
  }, [isAuthenticated]);

  return <>{children}</>;
}
