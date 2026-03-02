"use client";

import { motion } from "framer-motion";
import { Music } from "lucide-react";
import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/store/useStore";
import { authApi } from "@/lib/api";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useStore((s) => s.login);
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    // Case 1: Backend already exchanged tokens and redirected here with them
    const accessToken = searchParams.get("accessToken");
    const refreshToken = searchParams.get("refreshToken");

    if (accessToken && refreshToken) {
      login(accessToken, refreshToken).then(() => {
        router.replace("/feed");
      });
      return;
    }

    // Case 2: Spotify redirected here directly with a code — exchange it via backend
    const code = searchParams.get("code");
    if (code) {
      authApi
        .exchangeCode(code)
        .then((res) => {
          const { accessToken: at, refreshToken: rt } = res.data.data;
          return login(at, rt);
        })
        .then(() => {
          router.replace("/feed");
        })
        .catch(() => {
          router.replace("/auth/login?error=auth_failed");
        });
      return;
    }

    // No tokens and no code
    router.replace("/auth/login?error=no_tokens");
  }, [searchParams, login, router]);

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-6">
      <div className="text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center mx-auto mb-6"
        >
          <Music size={28} className="text-white" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-xl font-bold font-display text-text-primary mb-2">
            Connecting your Spotify...
          </h2>
          <p className="text-sm text-text-secondary">
            scanning your music DNA 🧬
          </p>

          <div className="mt-6 flex gap-1 justify-center">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
                className="w-2 h-2 rounded-full bg-accent-purple"
              />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function CallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent-purple/30 border-t-accent-purple rounded-full animate-spin" />
      </div>
    }>
      <CallbackContent />
    </Suspense>
  );
}
