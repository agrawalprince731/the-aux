import prisma from '../config/database';
import redis from '../config/redis';
import { authService } from './auth.service';
import { spotifyService } from './spotify.service';
import { musicService } from './music.service';
import { parsePagination, buildPaginationMeta } from '../utils/pagination';

class DiscoveryService {
  /**
   * Get trending music in the community
   */
  async getTrending(period: string = 'day') {
    const cacheKey = `trending:songs:${period}`;
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {}

    const since = period === 'week'
      ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      : new Date(Date.now() - 24 * 60 * 60 * 1000);

    const trending = await prisma.rating.groupBy({
      by: ['musicItemId'],
      where: { createdAt: { gte: since } },
      _count: { musicItemId: true },
      _avg: { score: true },
      orderBy: { _count: { musicItemId: 'desc' } },
      take: 20,
    });

    const items = await prisma.musicItem.findMany({
      where: { id: { in: trending.map((t) => t.musicItemId) } },
    });

    const result = trending.map((t) => ({
      musicItem: items.find((i) => i.id === t.musicItemId),
      ratingCount: t._count.musicItemId,
      avgRating: Math.round((t._avg.score || 0) * 10) / 10,
    }));

    try {
      await redis.setex(cacheKey, 3600, JSON.stringify(result));
    } catch {}

    return result;
  }

  /**
   * Song roulette — random highly-rated song
   */
  async getRoulette(userId: string) {
    // Get songs user hasn't rated yet that have high avg ratings
    const userRatedIds = await prisma.rating.findMany({
      where: { userId },
      select: { musicItemId: true },
    });

    const ratedIds = userRatedIds.map((r) => r.musicItemId);

    const candidates = await prisma.musicItem.findMany({
      where: {
        id: { notIn: ratedIds },
        avgRating: { gte: 3.5 },
        totalRatings: { gte: 3 },
        type: 'TRACK',
      },
      take: 50,
    });

    if (candidates.length === 0) {
      // Fallback: any track
      const fallback = await prisma.musicItem.findMany({
        where: { type: 'TRACK', id: { notIn: ratedIds } },
        take: 50,
      });
      if (fallback.length === 0) return null;
      return fallback[Math.floor(Math.random() * fallback.length)];
    }

    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  /**
   * Blind listen — return track with hidden metadata
   */
  async getBlindListen(userId: string) {
    const userRatedIds = await prisma.rating.findMany({
      where: { userId },
      select: { musicItemId: true },
    });

    const ratedIds = userRatedIds.map((r) => r.musicItemId);

    const candidates = await prisma.musicItem.findMany({
      where: {
        id: { notIn: ratedIds },
        type: 'TRACK',
        previewUrl: { not: null },
      },
      select: {
        id: true,
        previewUrl: true,
        danceability: true,
        energy: true,
        valence: true,
        tempo: true,
        acousticness: true,
      },
      take: 50,
    });

    if (candidates.length === 0) return null;

    const track = candidates[Math.floor(Math.random() * candidates.length)];

    // Store blind listen ID in Redis for reveal
    try {
      await redis.setex(`blindlisten:${userId}`, 3600, track.id);
    } catch {}

    return {
      id: track.id,
      previewUrl: track.previewUrl,
      audioFeatures: {
        danceability: track.danceability,
        energy: track.energy,
        valence: track.valence,
        tempo: track.tempo,
        acousticness: track.acousticness,
      },
    };
  }

  /**
   * Reveal blind listen
   */
  async revealBlindListen(userId: string, trackId: string) {
    const track = await prisma.musicItem.findUnique({
      where: { id: trackId },
    });

    if (!track) return null;

    // Clear from Redis
    try {
      await redis.del(`blindlisten:${userId}`);
    } catch {}

    return track;
  }

  /**
   * Get songs by vibe tag
   */
  async getByVibeTag(tag: string, query: any) {
    const { page, limit, skip } = parsePagination(query);

    const [tags, total] = await Promise.all([
      prisma.vibeTag.findMany({
        where: { tag: tag.toLowerCase() },
        include: { musicItem: true },
        skip,
        take: limit,
      }),
      prisma.vibeTag.count({ where: { tag: tag.toLowerCase() } }),
    ]);

    const musicItems = [...new Map(tags.map((t) => [t.musicItem.id, t.musicItem])).values()];

    return { data: musicItems, meta: buildPaginationMeta(total, page, limit) };
  }

  /**
   * Get all vibe tags with counts
   */
  async getAllVibeTags() {
    const tags = await prisma.vibeTag.groupBy({
      by: ['tag'],
      _count: { tag: true },
      orderBy: { _count: { tag: 'desc' } },
      take: 50,
    });

    return tags.map((t) => ({ tag: t.tag, count: t._count.tag }));
  }

  /**
   * Daily personalized recommendation
   */
  async getDailyRecommendation(userId: string) {
    const cacheKey = `discovery:daily:${userId}`;
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {}

    // Get trending that the user hasn't rated
    const userRatedIds = (await prisma.rating.findMany({
      where: { userId },
      select: { musicItemId: true },
    })).map((r) => r.musicItemId);

    const recommendation = await prisma.musicItem.findFirst({
      where: {
        id: { notIn: userRatedIds },
        avgRating: { gte: 3.0 },
        totalRatings: { gte: 2 },
      },
      orderBy: [{ totalRatings: 'desc' }, { avgRating: 'desc' }],
    });

    if (recommendation) {
      try {
        await redis.setex(cacheKey, 86400, JSON.stringify(recommendation));
      } catch {}
    }

    return recommendation;
  }

  /**
   * Music horoscope — fun daily recommendation based on personality
   */
  async getHoroscope(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { musicPersonality: true, topGenres: true },
    });

    if (!user) return null;

    const horoscopes: Record<string, string[]> = {
      'The Indie Wanderer 🌿': [
        'The stars say: explore that album sitting in your queue. Trust.',
        'Today\'s cosmic energy: deep cuts only. Skip the singles.',
        'Mercury is in retrograde — time to revisit your 2019 obsessions.',
      ],
      'Pop Maximalist 💅': [
        'Venus is ascending — blast your guilty pleasure on max volume.',
        'The universe wants you to learn that choreography. You know the one.',
        'Today\'s energy: singing into your hairbrush like you\'re headlining Coachella.',
      ],
      'Sad Girl/Boy Autumn 🍂': [
        'The moon is emotional today — let yourself feel it fully.',
        'Your tears have healing powers. Play that playlist on repeat.',
        'The cosmos approve of your 2am contemplation playlist. Carry on.',
      ],
      default: [
        'The musical cosmos has a surprise for you today. Open your discover page.',
        'Your ears deserve something unexpected. Try a random genre toaay.',
        'The stars align for a perfect listening session. Block out 30 minutes.',
      ],
    };

    const personality = user.musicPersonality || 'default';
    const options = horoscopes[personality] || horoscopes.default;
    const dayIndex = new Date().getDate() % options.length;

    return {
      personality,
      message: options[dayIndex],
      luckyGenre: user.topGenres[Math.floor(Math.random() * user.topGenres.length)] || 'indie',
    };
  }
}

export const discoveryService = new DiscoveryService();
