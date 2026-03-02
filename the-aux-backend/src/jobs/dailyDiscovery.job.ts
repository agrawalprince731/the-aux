import { Queue, Worker, Job } from 'bullmq';
import { bullRedis as redis } from '../config/redis';
import { prisma } from '../config/database';
import { spotifyService } from '../services/spotify.service';
import { authService } from '../services/auth.service';
import logger from '../utils/logger';

const QUEUE_NAME = 'daily-discovery';

export const dailyDiscoveryQueue = new Queue(QUEUE_NAME, {
  connection: redis as any,
  defaultJobOptions: {
    removeOnComplete: 20,
    removeOnFail: 10,
    attempts: 2,
    backoff: { type: 'exponential', delay: 15000 },
  },
});

/**
 * Generate daily music recommendation for a user based on their taste
 */
async function processDailyDiscovery(job: Job<{ userId: string }>) {
  const { userId } = job.data;

  try {
    const token = await authService.getSpotifyToken(userId);
    if (!token) {
      logger.warn(`No Spotify token for user ${userId}, skipping daily discovery`);
      return;
    }

    // Get user's top tracks for seed
    const topTracks = await spotifyService.getTopTracks(token, 'short_term', 5);
    if (!topTracks?.length) {
      logger.warn(`No top tracks for user ${userId}`);
      return;
    }

    // Get recommendations from Spotify
    const seedTrackIds = topTracks.slice(0, 5).map((t) => t.id);
    const recommendations = await spotifyService.getRecommendations(seedTrackIds, token, 5);

    if (!recommendations?.length) {
      logger.warn(`No recommendations generated for user ${userId}`);
      return;
    }

    // Pick a random recommendation
    const pick = recommendations[Math.floor(Math.random() * recommendations.length)];

    // Cache the daily recommendation
    const cacheKey = `daily-discovery:${userId}`;
    const recommendation = {
      spotifyId: pick.id,
      name: pick.name,
      artist: pick.artists?.map((a) => a.name).join(', '),
      albumArt: pick.album?.images?.[0]?.url,
      previewUrl: pick.preview_url,
      generatedAt: new Date().toISOString(),
    };

    // Expires at midnight
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const ttl = Math.floor((midnight.getTime() - now.getTime()) / 1000);

    await redis.setex(cacheKey, ttl, JSON.stringify(recommendation));

    logger.debug(`Daily discovery generated for user ${userId}: ${pick.name}`);
    return { userId, track: pick.name };
  } catch (error) {
    logger.error(`Daily discovery failed for user ${userId}:`, error);
    throw error;
  }
}

export const dailyDiscoveryWorker = new Worker(QUEUE_NAME, processDailyDiscovery, {
  connection: redis as any,
  concurrency: 5,
  limiter: {
    max: 10,
    duration: 1000,
  },
});

dailyDiscoveryWorker.on('completed', (job, result) => {
  if (result) {
    logger.debug(`Daily discovery for ${result.userId}: ${result.track}`);
  }
});

dailyDiscoveryWorker.on('failed', (job, err) => {
  logger.error(`Daily discovery job ${job?.id} failed:`, err.message);
});

/**
 * Schedule daily discovery for all active users
 */
export async function scheduleAllDailyDiscoveries() {
  try {
    const users = await prisma.user.findMany({
      where: { spotifyAccessToken: { not: null } },
      select: { id: true },
    });

    const jobs = users.map((user, index) => ({
      name: `daily-${user.id}`,
      data: { userId: user.id },
      opts: {
        jobId: `daily-${user.id}-${new Date().toISOString().split('T')[0]}`,
        delay: index * 500, // Stagger to avoid Spotify rate limits
      },
    }));

    await dailyDiscoveryQueue.addBulk(jobs);
    logger.info(`Scheduled daily discovery for ${users.length} users`);
  } catch (error) {
    logger.error('Failed to schedule daily discoveries:', error);
  }
}
