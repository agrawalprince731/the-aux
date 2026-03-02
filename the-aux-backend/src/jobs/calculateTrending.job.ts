import { Queue, Worker, Job } from 'bullmq';
import { bullRedis as redis } from '../config/redis';
import { prisma } from '../config/database';
import logger from '../utils/logger';

const QUEUE_NAME = 'calculate-trending';

export const trendingQueue = new Queue(QUEUE_NAME, {
  connection: redis as any,
  defaultJobOptions: {
    removeOnComplete: 10,
    removeOnFail: 10,
    attempts: 2,
    backoff: { type: 'fixed', delay: 10000 },
  },
});

/**
 * Calculate trending music items based on recent activity
 */
async function processCalculateTrending(job: Job) {
  try {
    const timeWindow = new Date();
    timeWindow.setHours(timeWindow.getHours() - 24); // Last 24 hours

    // Get music items with most ratings in the time window
    const trendingByRatings = await prisma.rating.groupBy({
      by: ['musicItemId'],
      where: { createdAt: { gte: timeWindow } },
      _count: { id: true },
      _avg: { score: true },
      orderBy: { _count: { id: 'desc' } },
      take: 50,
    });

    // Get music items with most reviews
    const trendingByReviews = await prisma.review.groupBy({
      by: ['musicItemId'],
      where: { createdAt: { gte: timeWindow } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 50,
    });

    // Combine and score
    const scoreMap = new Map<string, number>();

    for (const item of trendingByRatings) {
      const score = (item._count.id * 2) + ((item._avg.score || 0) * 0.5);
      scoreMap.set(item.musicItemId, (scoreMap.get(item.musicItemId) || 0) + score);
    }

    for (const item of trendingByReviews) {
      scoreMap.set(item.musicItemId, (scoreMap.get(item.musicItemId) || 0) + (item._count.id * 3)); // Reviews weighted higher
    }

    // Sort by score and take top 20
    const trending = Array.from(scoreMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([musicItemId, score]) => ({ musicItemId, score }));

    // Fetch full music item data
    const musicItemIds = trending.map((t) => t.musicItemId);
    const musicItems = await prisma.musicItem.findMany({
      where: { id: { in: musicItemIds } },
    });

    const trendingWithData = trending.map((t) => ({
      ...musicItems.find((m) => m.id === t.musicItemId),
      trendingScore: t.score,
    }));

    // Cache the trending data
    await redis.setex('trending:music', 3600, JSON.stringify(trendingWithData)); // 1 hour cache

    logger.info(`Trending calculated: ${trending.length} items`);
    return { itemCount: trending.length };
  } catch (error) {
    logger.error('Failed to calculate trending:', error);
    throw error;
  }
}

export const trendingWorker = new Worker(QUEUE_NAME, processCalculateTrending, {
  connection: redis as any,
  concurrency: 1, // Only one trending calculation at a time
});

trendingWorker.on('completed', (job, result) => {
  logger.info(`Trending calculation completed: ${result?.itemCount} items`);
});

trendingWorker.on('failed', (job, err) => {
  logger.error(`Trending calculation failed:`, err.message);
});

/**
 * Schedule trending calculation (call from cron)
 */
export async function scheduleTrendingCalculation() {
  await trendingQueue.add('calculate', {}, {
    jobId: `trending-${Date.now()}`,
  });
}
