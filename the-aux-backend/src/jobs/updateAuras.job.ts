import { Queue, Worker, Job } from 'bullmq';
import { bullRedis as redis } from '../config/redis';
import { prisma } from '../config/database';
import { auraService } from '../services/aura.service';
import logger from '../utils/logger';

const QUEUE_NAME = 'update-auras';

export const auraQueue = new Queue(QUEUE_NAME, {
  connection: redis as any,
  defaultJobOptions: {
    removeOnComplete: 50,
    removeOnFail: 20,
    attempts: 2,
    backoff: { type: 'exponential', delay: 10000 },
  },
});

/**
 * Recalculate aura for a user or all users
 */
async function processUpdateAura(job: Job<{ userId?: string; all?: boolean }>) {
  const { userId, all } = job.data;

  try {
    if (userId) {
      await auraService.generateAura(userId);
      logger.debug(`Aura updated for user ${userId}`);
      return { updatedCount: 1 };
    }

    if (all) {
      const users = await prisma.user.findMany({
        where: { spotifyAccessToken: { not: null } },
        select: { id: true },
      });

      let updatedCount = 0;
      for (const user of users) {
        try {
          await auraService.generateAura(user.id);
          updatedCount++;
        } catch (error) {
          logger.warn(`Failed to update aura for user ${user.id}:`, error);
        }
        // Small delay to avoid overwhelming Spotify API
        await new Promise((resolve) => setTimeout(resolve, 200));
      }

      logger.info(`Auras updated for ${updatedCount}/${users.length} users`);
      return { updatedCount, totalUsers: users.length };
    }
  } catch (error) {
    logger.error('Failed to update auras:', error);
    throw error;
  }
}

export const auraWorker = new Worker(QUEUE_NAME, processUpdateAura, {
  connection: redis as any,
  concurrency: 3,
});

auraWorker.on('completed', (job, result) => {
  logger.debug(`Aura update job ${job.id} completed:`, result);
});

auraWorker.on('failed', (job, err) => {
  logger.error(`Aura update job ${job?.id} failed:`, err.message);
});

/**
 * Schedule aura update for a single user
 */
export async function scheduleAuraUpdate(userId: string) {
  await auraQueue.add(`aura-${userId}`, { userId }, {
    jobId: `aura-${userId}-${Date.now()}`,
    delay: 5000, // 5s delay to batch potential multiple triggers
  });
}

/**
 * Schedule aura recalculation for all users (daily job)
 */
export async function scheduleAllAuraUpdates() {
  await auraQueue.add('aura-all', { all: true }, {
    jobId: `aura-all-${Date.now()}`,
  });
}
