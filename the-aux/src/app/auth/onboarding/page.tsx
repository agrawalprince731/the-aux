"use client";

import { GlassCard, GlowButton, SectionHeader } from "@/components/ui/GlassCard";
import { VibeTag } from "@/components/ui/VibeTag";
import { vibeOptions } from "@/lib/mock-data";
import { userApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, ChevronLeft, Music, Sparkles, Check } from "lucide-react";

const steps = [
  {
    title: "What vibes define you? 🎵",
    subtitle: "Pick at least 3",
    type: "vibes" as const,
  },
  {
    title: "Hot takes only 🔥",
    subtitle: "Agree or disagree?",
    type: "takes" as const,
  },
  {
    title: "Your Music DNA 🧬",
    subtitle: "Revealed based on your picks",
    type: "reveal" as const,
  },
];

const hotTakes = [
  "Beyoncé is overrated",
  "Vinyl sounds better",
  "Auto-tune is an art form",
  "Kanye's best work is behind him",
  "Pineapple on pizza = good music taste",
  "Skipping intros should be illegal",
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [takes, setTakes] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const { currentUser, isAuthenticated } = useStore();

  const toggleVibe = (vibe: string) => {
    setSelectedVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe]
    );
  };

  const currentStep = steps[step];

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Progress */}
      <div className="flex gap-1 px-6 pt-6">
        {steps.map((_, i) => (
          <div
            key={i}
            className="flex-1 h-1 rounded-full overflow-hidden bg-white/10"
          >
            <motion.div
              className="h-full bg-accent-purple"
              animate={{ width: i <= step ? "100%" : "0%" }}
            />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="w-full max-w-md"
          >
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold font-display text-text-primary">
                {currentStep.title}
              </h2>
              <p className="text-sm text-text-secondary mt-1">
                {currentStep.subtitle}
              </p>
            </div>

            {/* Step 1: Vibes */}
            {currentStep.type === "vibes" && (
              <div className="flex flex-wrap gap-2 justify-center">
                {vibeOptions.map((vibe) => (
                  <motion.button
                    key={vibe}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleVibe(vibe)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedVibes.includes(vibe)
                        ? "bg-accent-purple/30 text-accent-purple border border-accent-purple/50"
                        : "glass text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {selectedVibes.includes(vibe) && (
                      <Check size={12} className="inline mr-1" />
                    )}
                    {vibe}
                  </motion.button>
                ))}
              </div>
            )}

            {/* Step 2: Hot Takes */}
            {currentStep.type === "takes" && (
              <div className="space-y-3">
                {hotTakes.map((take) => (
                  <GlassCard key={take} className="flex items-center justify-between">
                    <p className="text-sm text-text-primary flex-1">{take}</p>
                    <div className="flex gap-2 ml-3">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() =>
                          setTakes((prev) => ({ ...prev, [take]: true }))
                        }
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                          takes[take] === true
                            ? "bg-accent-green/30 text-accent-green border border-accent-green/50"
                            : "glass text-text-muted"
                        }`}
                      >
                        🫡 Agree
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() =>
                          setTakes((prev) => ({ ...prev, [take]: false }))
                        }
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                          takes[take] === false
                            ? "bg-accent-red/30 text-accent-red border border-accent-red/50"
                            : "glass text-text-muted"
                        }`}
                      >
                        💀 Nah
                      </motion.button>
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}

            {/* Step 3: Reveal */}
            {currentStep.type === "reveal" && (
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", duration: 1 }}
                  className="w-32 h-32 rounded-full mx-auto mb-6 flex items-center justify-center"
                  style={{
                    background:
                      "radial-gradient(circle, #8b5cf640, #ec489940, #06b6d440)",
                  }}
                >
                  <Sparkles size={48} className="text-white" />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <p className="text-2xl font-bold font-display gradient-text mb-2">
                    The Indie Wanderer 🌿
                  </p>
                  <p className="text-sm text-text-secondary max-w-xs mx-auto mb-6">
                    you seek the undiscovered, the raw, the real.
                    your playlists are a journey, not a destination.
                  </p>

                  <div className="flex flex-wrap gap-2 justify-center mb-6">
                    {selectedVibes.slice(0, 5).map((vibe) => (
                      <VibeTag key={vibe} vibe={vibe} />
                    ))}
                  </div>

                  <GlowButton
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      try {
                        if (isAuthenticated) {
                          await userApi.updateProfile({
                            vibes: selectedVibes,
                          });
                        }
                      } catch {
                        // continue even if save fails
                      }
                      router.push("/feed");
                    }}
                  >
                    {saving ? "Saving..." : "Enter The Aux 🎵"}
                  </GlowButton>
                </motion.div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      {currentStep.type !== "reveal" && (
        <div className="flex items-center justify-between px-6 pb-8">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="p-2 rounded-full glass disabled:opacity-20"
          >
            <ChevronLeft size={20} className="text-text-primary" />
          </button>

          <GlowButton
            onClick={() => setStep(step + 1)}
            disabled={
              currentStep.type === "vibes" && selectedVibes.length < 3
            }
          >
            Continue <ChevronRight size={14} className="inline ml-1" />
          </GlowButton>
        </div>
      )}
    </div>
  );
}
