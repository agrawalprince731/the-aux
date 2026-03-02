import { Queue, Worker, Job } from 'bullmq';
import { bullRedis as redis } from '../config/redis';
import { prisma } from '../config/database';
import { spotifyService } from '../services/spotify.service';
import { authService } from '../services/auth.service';
import logger from '../utils/logger';

const QUEUE_NAME = 'spotify-sync';

export const spotifySyncQueue = new Queue(QUEUE_NAME, {
  connection: redis as any,
  defaultJobOptions: {
    removeOnComplete: 100,
    removeOnFail: 50,
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
  },
});

/**
 * Sync a user's Spotify data (now playing, recently played)
 */
async function processSpotifySync(job: Job<{ userId: string }>) {
  const { userId } = job.data;

  try {
    const token = await authService.getSpotifyToken(userId);
    if (!token) {
      logger.warn(`No Spotify token for user ${userId}, skipping sync`);
      return;
    }

    // Get currently playing
    const nowPlaying = await spotifyService.getCurrentlyPlaying(token);
    if (nowPlaying?.item) {
      const cacheKey = `now-playing:${userId}`;
      await redis.setex(cacheKey, 120, JSON.stringify({
        spotifyId: nowPlaying.item.id,
        name: nowPlaying.item.name,
        artist: nowPlaying.item.artists?.map((a: any) => a.name).join(', '),
        albumArt: nowPlaying.item.album?.images?.[0]?.url,
        isPlaying: nowPlaying.is_playing,
      }));
    }

    // Get recently played and create activities
    const recentlyPlayed = await spotifyService.getRecentlyPlayed(token, 10);
    if (recentlyPlayed?.length) {
      const lastSyncKey = `last-sync:${userId}`;
      const lastSync = await redis.get(lastSyncKey);
      const lastSyncTime = lastSync ? new Date(lastSync) : new Date(0);

      for (const item of recentlyPlayed) {
        const playedAt = new Date((item as any).played_at || Date.now());
        if (playedAt > lastSyncTime) {
          logger.debug(`User ${userId} played ${item.name}`);
        }
      }

      await redis.setex(lastSyncKey, 86400, new Date().toISOString());
    }

    logger.debug(`Spotify sync completed for user ${userId}`);
  } catch (error) {
    logger.error(`Spotify sync failed for user ${userId}:`, error);
    throw error;
  }
}

// Create the worker
export const spotifySyncWorker = new Worker(QUEUE_NAME, processSpotifySync, {
  connection: redis as any,
  concurrency: 5,
  limiter: {
    max: 10,
    duration: 1000, // Max 10 jobs per second (Spotify rate limits)
  },
});

spotifySyncWorker.on('completed', (job) => {
  logger.debug(`Spotify sync job ${job.id} completed`);
});

spotifySyncWorker.on('failed', (job, err) => {
  logger.error(`Spotify sync job ${job?.id} failed:`, err.message);
});

/**
 * Schedule Spotify sync for all active users
 */
export async function scheduleAllUserSyncs() {
  try {
    const activeUsers = await prisma.user.findMany({
      where: {
        spotifyAccessToken: { not: null },
      },
      select: { id: true },
    });

    const jobs = activeUsers.map((user) => ({
      name: `sync-${user.id}`,
      data: { userId: user.id },
      opts: { 
        jobId: `sync-${user.id}-${Date.now()}`,
        delay: Math.random() * 60000, // Stagger over 1 minute
      },
    }));

    await spotifySyncQueue.addBulk(jobs);
    logger.info(`Scheduled Spotify sync for ${activeUsers.length} users`);
  } catch (error) {
    logger.error('Failed to schedule Spotify syncs:', error);
  }
}
