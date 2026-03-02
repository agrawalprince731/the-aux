import prisma from '../config/database';
import redis from '../config/redis';
import { clamp, weightedAverage } from '../utils/helpers';

interface CompatibilityResult {
  score: number;
  sharedArtists: string[];
  sharedGenres: string[];
  energyDiff: number;
  valenceDiff: number;
  label: string;
}

const COMPATIBILITY_LABELS: Array<{ min: number; label: string }> = [
  { min: 90, label: 'Music Soulmates 💜' },
  { min: 75, label: 'Taste Twins 🎵' },
  { min: 60, label: 'Vibing Together 🤝' },
  { min: 45, label: 'Interesting Mix 🎲' },
  { min: 30, label: 'Different Lanes 🚗' },
  { min: 15, label: 'Opposite Energies ⚡' },
  { min: 0, label: 'Musical Strangers 🌍' },
];

class CompatibilityService {
  /**
   * Calculate taste compatibility between two users (0-100)
   */
  async calculateScore(userAId: string, userBId: string): Promise<CompatibilityResult> {
    // Check cache
    const cacheKey = `compatibility:${[userAId, userBId].sort().join(':')}`;
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {}

    const [userA, userB] = await Promise.all([
      prisma.user.findUnique({ where: { id: userAId } }),
      prisma.user.findUnique({ where: { id: userBId } }),
    ]);

    if (!userA || !userB) {
      return { score: 0, sharedArtists: [], sharedGenres: [], energyDiff: 0, valenceDiff: 0, label: 'Unknown' };
    }

    // 1. Genre overlap (30% weight)
    const genreOverlap = this.calculateArrayOverlap(userA.topGenres, userB.topGenres);

    // 2. Shared rated songs with similar scores (25% weight)
    const ratingScore = await this.calculateRatingSimilarity(userAId, userBId);

    // 3. Audio feature similarity (25% weight)
    const energyDiff = Math.abs((userA.energyScore || 0.5) - (userB.energyScore || 0.5));
    const valenceDiff = Math.abs((userA.valenceScore || 0.5) - (userB.valenceScore || 0.5));
    const danceDiff = Math.abs((userA.danceabilityScore || 0.5) - (userB.danceabilityScore || 0.5));
    const featureScore = (1 - (energyDiff + valenceDiff + danceDiff) / 3) * 100;

    // 4. Shared top artists (20% weight)
    const [ratingsA, ratingsB] = await Promise.all([
      prisma.rating.findMany({
        where: { userId: userAId },
        include: { musicItem: { select: { artistName: true } } },
      }),
      prisma.rating.findMany({
        where: { userId: userBId },
        include: { musicItem: { select: { artistName: true } } },
      }),
    ]);

    const artistsA = [...new Set(ratingsA.map((r) => r.musicItem.artistName))];
    const artistsB = [...new Set(ratingsB.map((r) => r.musicItem.artistName))];
    const sharedArtists = artistsA.filter((a) => artistsB.includes(a));
    const artistScore = artistsA.length > 0 || artistsB.length > 0
      ? (sharedArtists.length / Math.max(artistsA.length, artistsB.length)) * 100
      : 50;

    // Shared genres
    const sharedGenres = userA.topGenres.filter((g) => userB.topGenres.includes(g));

    // Weighted final score
    const score = Math.round(
      weightedAverage(
        [genreOverlap * 100, ratingScore, featureScore, artistScore],
        [0.3, 0.25, 0.25, 0.2]
      )
    );

    const finalScore = clamp(score, 0, 100);

    // Get label
    const label = COMPATIBILITY_LABELS.find((l) => finalScore >= l.min)?.label || 'Musical Strangers 🌍';

    const result: CompatibilityResult = {
      score: finalScore,
      sharedArtists: sharedArtists.slice(0, 5),
      sharedGenres: sharedGenres.slice(0, 5),
      energyDiff: Math.round(energyDiff * 100),
      valenceDiff: Math.round(valenceDiff * 100),
      label,
    };

    // Cache for 6 hours
    try {
      await redis.setex(cacheKey, 21600, JSON.stringify(result));
    } catch {}

    return result;
  }

  private calculateArrayOverlap(a: string[], b: string[]): number {
    if (a.length === 0 && b.length === 0) return 0.5;
    const shared = a.filter((item) => b.includes(item));
    return shared.length / Math.max(a.length, b.length);
  }

  private async calculateRatingSimilarity(userAId: string, userBId: string): Promise<number> {
    // Find songs both users have rated
    const [ratingsA, ratingsB] = await Promise.all([
      prisma.rating.findMany({ where: { userId: userAId } }),
      prisma.rating.findMany({ where: { userId: userBId } }),
    ]);

    const mapB = new Map(ratingsB.map((r) => [r.musicItemId, r.score]));
    let totalDiff = 0;
    let sharedCount = 0;

    ratingsA.forEach((r) => {
      const scoreB = mapB.get(r.musicItemId);
      if (scoreB !== undefined) {
        totalDiff += Math.abs(r.score - scoreB);
        sharedCount++;
      }
    });

    if (sharedCount === 0) return 50; // Neutral if no shared ratings

    // Max diff per song is 4.5, so normalize
    const avgDiff = totalDiff / sharedCount;
    const similarity = (1 - avgDiff / 4.5) * 100;

    // Bonus for having many shared ratings
    const sharedBonus = Math.min(sharedCount / 10, 1) * 10;

    return clamp(similarity + sharedBonus, 0, 100);
  }
}

export const compatibilityService = new CompatibilityService();
