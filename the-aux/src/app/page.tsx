"use client";

import { motion } from "framer-motion";
import { Music, ChevronRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const features = [
  {
    icon: "✨",
    title: "Music Aura",
    description: "Your taste generates a unique visual aura. Flex it.",
  },
  {
    icon: "⚔️",
    title: "Song Wars",
    description: "Pit songs against each other. Let the people decide.",
  },
  {
    icon: "🎭",
    title: "Blind Listens",
    description: "Discover songs without bias. Listen first, judge later.",
  },
  {
    icon: "🔥",
    title: "Roast My Taste",
    description: "Submit your profile. Get absolutely destroyed.",
  },
];

const floatingAlbums = [
  { src: "https://picsum.photos/seed/float1/120/120", x: "10%", y: "20%", delay: 0 },
  { src: "https://picsum.photos/seed/float2/120/120", x: "80%", y: "15%", delay: 1 },
  { src: "https://picsum.photos/seed/float3/120/120", x: "65%", y: "70%", delay: 2 },
  { src: "https://picsum.photos/seed/float4/120/120", x: "15%", y: "75%", delay: 0.5 },
  { src: "https://picsum.photos/seed/float5/120/120", x: "90%", y: "50%", delay: 1.5 },
  { src: "https://picsum.photos/seed/float6/120/120", x: "40%", y: "85%", delay: 2.5 },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Gradient Background */}
      <div className="fixed inset-0 animated-gradient" />
      <div className="fixed inset-0 aura-gradient" />

      {/* Floating Album Art */}
      <div className="fixed inset-0 pointer-events-none">
        {floatingAlbums.map((album, i) => (
          <motion.div
            key={i}
            className="absolute w-16 h-16 md:w-24 md:h-24 rounded-2xl overflow-hidden opacity-20"
            style={{ left: album.x, top: album.y }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              delay: album.delay,
              ease: "easeInOut",
            }}
          >
            <Image
              src={album.src}
              alt=""
              width={96}
              height={96}
              className="object-cover w-full h-full"
            />
          </motion.div>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Nav */}
        <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <span className="text-2xl">🎵</span>
            <span className="text-xl font-bold font-display gradient-text">
              The Aux
            </span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Link
              href="/feed"
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              Sign In
            </Link>
          </motion.div>
        </nav>

        {/* Hero */}
        <section className="flex flex-col items-center justify-center min-h-[85vh] px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="inline-block mb-6 px-4 py-2 glass rounded-full"
            >
              <span className="text-sm text-text-secondary">
                🎧 12.4k music lovers already vibing
              </span>
            </motion.div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold font-display leading-tight mb-6">
              your music taste is your{" "}
              <span className="gradient-text">personality</span>.
              <br />
              <span className="text-text-secondary">prove it.</span>{" "}
              <span className="inline-block">💅</span>
            </h1>

            <p className="text-lg md:text-xl text-text-secondary max-w-lg mx-auto mb-10">
              rate songs, discover through people (not algorithms), start song
              wars, and find your music soulmate.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/feed">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-accent-purple to-accent-pink rounded-2xl font-bold text-white text-lg animate-pulse-glow flex items-center justify-center gap-2"
                >
                  <Music size={20} />
                  Login with Spotify
                  <ChevronRight size={20} />
                </motion.button>
              </Link>
              <Link href="/discover">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto px-8 py-4 glass rounded-2xl font-semibold text-text-primary hover:bg-white/10 transition-colors"
                >
                  Explore First 👀
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Features Grid */}
        <section className="max-w-5xl mx-auto px-6 py-20">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold font-display text-center mb-4"
          >
            this is not just a music app ✨
          </motion.h2>
          <p className="text-center text-text-secondary mb-12 max-w-md mx-auto">
            it&apos;s where music taste becomes social currency
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl p-6 text-center card-hover"
              >
                <span className="text-4xl mb-4 block">{feature.icon}</span>
                <h3 className="text-base font-bold font-display text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-text-secondary">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Stats Section */}
        <section className="max-w-4xl mx-auto px-6 py-16">
          <div className="glass rounded-3xl p-8 md:p-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { value: "12.4k", label: "Music Lovers", emoji: "🎵" },
                { value: "847k", label: "Songs Rated", emoji: "⭐" },
                { value: "23k", label: "Song Wars", emoji: "⚔️" },
                { value: "5.2k", label: "Roasts Given", emoji: "🔥" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <span className="text-2xl">{stat.emoji}</span>
                  <p className="text-2xl md:text-3xl font-bold font-mono gradient-text mt-2">
                    {stat.value}
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-2xl mx-auto px-6 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              ready to pass the aux? 🎤
            </h2>
            <p className="text-text-secondary mb-8">
              join the community that actually cares about music taste
            </p>
            <Link href="/feed">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-10 py-4 bg-gradient-to-r from-accent-purple to-accent-pink rounded-2xl font-bold text-white text-lg animate-pulse-glow"
              >
                Get Started — it&apos;s free 💜
              </motion.button>
            </Link>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/5 py-8 px-6">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span>🎵</span>
              <span className="font-display font-bold gradient-text">
                The Aux
              </span>
              <span className="text-xs text-text-muted ml-2">
                © 2026
              </span>
            </div>
            <div className="flex gap-6 text-sm text-text-muted">
              <Link href="#" className="hover:text-text-secondary transition-colors">
                About
              </Link>
              <Link href="#" className="hover:text-text-secondary transition-colors">
                Privacy
              </Link>
              <Link href="#" className="hover:text-text-secondary transition-colors">
                Terms
              </Link>
              <Link href="#" className="hover:text-text-secondary transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
