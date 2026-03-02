import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const BADGES = [
  // Listening badges
  { name: 'First Listen', description: 'Rated your first track', emoji: '🎵', category: 'listening', requirement: 'Rate 1 music item' },
  { name: 'Music Enthusiast', description: 'Rated 50 tracks', emoji: '🎶', category: 'listening', requirement: 'Rate 50 music items' },
  { name: 'Music Obsessed', description: 'Rated 200 tracks', emoji: '🎧', category: 'listening', requirement: 'Rate 200 music items' },
  { name: 'Audiophile', description: 'Rated 500 tracks', emoji: '💎', category: 'listening', requirement: 'Rate 500 music items' },

  // Review badges
  { name: 'First Words', description: 'Wrote your first review', emoji: '✍️', category: 'reviews', requirement: 'Write 1 review' },
  { name: 'Wordsmith', description: 'Wrote 25 reviews', emoji: '📝', category: 'reviews', requirement: 'Write 25 reviews' },
  { name: 'Music Critic', description: 'Wrote 100 reviews', emoji: '📰', category: 'reviews', requirement: 'Write 100 reviews' },

  // Social badges
  { name: 'Socialite', description: 'Followed 10 users', emoji: '🤝', category: 'social', requirement: 'Follow 10 users' },
  { name: 'Influencer', description: 'Gained 50 followers', emoji: '⭐', category: 'social', requirement: 'Get 50 followers' },
  { name: 'Tastemaker', description: 'Gained 200 followers', emoji: '👑', category: 'social', requirement: 'Get 200 followers' },
  { name: 'Song Dropper', description: 'Sent 10 song drops', emoji: '💌', category: 'social', requirement: 'Send 10 song drops' },

  // List badges
  { name: 'Curator', description: 'Created your first list', emoji: '📋', category: 'lists', requirement: 'Create 1 list' },
  { name: 'Playlist Master', description: 'Created 10 lists', emoji: '📚', category: 'lists', requirement: 'Create 10 lists' },

  // War badges
  { name: 'Warrior', description: 'Created your first song war', emoji: '⚔️', category: 'wars', requirement: 'Create 1 song war' },
  { name: 'Veteran', description: 'Voted in 50 song wars', emoji: '🏛️', category: 'wars', requirement: 'Vote in 50 wars' },

  // Circle badges
  { name: 'Circle Starter', description: 'Created a music circle', emoji: '🔵', category: 'circles', requirement: 'Create 1 circle' },
  { name: 'Connected', description: 'Joined 5 circles', emoji: '🔗', category: 'circles', requirement: 'Join 5 circles' },

  // Discovery badges
  { name: 'Explorer', description: 'Used blind listen mode 10 times', emoji: '🔮', category: 'discovery', requirement: 'Use blind listen 10 times' },
  { name: 'Adventurer', description: 'Used roulette 20 times', emoji: '🎰', category: 'discovery', requirement: 'Use roulette 20 times' },
  { name: 'Genre Hopper', description: 'Rated music in 10+ genres', emoji: '🌈', category: 'discovery', requirement: 'Rate across 10 genres' },

  // Special badges
  { name: 'Early Adopter', description: 'Joined during beta', emoji: '🚀', category: 'special', requirement: 'Join during beta period' },
  { name: 'Night Owl', description: 'Active between 2-5 AM', emoji: '🦉', category: 'special', requirement: 'Use app between 2-5 AM' },
  { name: 'Shout King', description: 'Posted 50 shouts', emoji: '📢', category: 'special', requirement: 'Post 50 shouts' },
  { name: 'Vibe Curator', description: 'Added 30 vibe tags', emoji: '✨', category: 'special', requirement: 'Add 30 vibe tags' },
];

async function main() {
  console.log('🌱 Seeding database...\n');

  // Seed badges
  console.log('Creating badges...');
  for (const badge of BADGES) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: badge,
      create: badge,
    });
  }
  console.log(`  ✅ ${BADGES.length} badges created\n`);

  // Log summary
  const badgeCount = await prisma.badge.count();
  console.log('📊 Seed Summary:');
  console.log(`  Badges: ${badgeCount}`);
  console.log('\n🎵 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
