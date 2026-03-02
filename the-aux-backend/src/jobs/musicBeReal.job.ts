import { Queue, Worker, Job } from 'bullmq';
import { bullRedis as redis } from '../config/redis';
import { prisma } from '../config/database';
import { notificationService } from '../services/notification.service';
import logger from '../utils/logger';

const QUEUE_NAME = 'music-bereal';

export const musicBeRealQueue = new Queue(QUEUE_NAME, {
  connection: redis as any,
  defaultJobOptions: {
    removeOnComplete: 10,
    removeOnFail: 10,
    attempts: 1,
  },
});

/**
 * "Music BeReal" - randomly prompt users to share what they're listening to right now
 * Triggers at a random time once per day
 */
async function processMusicBeReal(job: Job) {
  try {
    // Get all active users
    const users = await prisma.user.findMany({
      where: { spotifyAccessToken: { not: null } },
      select: { id: true },
    });

    // Send notification to all users
    const beRealId = `bereal-${new Date().toISOString().split('T')[0]}`;

    for (const user of users) {
      try {
        await notificationService.create({
          recipientId: user.id,
          type: 'MUSIC_BEREAL',
          message: "🎵 Music BeReal! What are you listening to RIGHT NOW? Share it before time runs out!",
          data: { beRealId, expiresIn: 120 },
        });
      } catch (error) {
        // Don't fail the whole job for one user
        logger.warn(`Failed to send BeReal notification to ${user.id}`);
      }
    }

    // Cache the active BeReal window
    await redis.setex(`music-bereal:active`, 120, JSON.stringify({
      id: beRealId,
      triggeredAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 120000).toISOString(),
    }));

    logger.info(`Music BeReal triggered for ${users.length} users`);
    return { userCount: users.length, beRealId };
  } catch (error) {
    logger.error('Music BeReal job failed:', error);
    throw error;
  }
}

export const musicBeRealWorker = new Worker(QUEUE_NAME, processMusicBeReal, {
  connection: redis as any,
  concurrency: 1,
});

musicBeRealWorker.on('completed', (job, result) => {
  logger.info(`Music BeReal completed: ${result?.userCount} users notified`);
});

musicBeRealWorker.on('failed', (job, err) => {
  logger.error(`Music BeReal job failed:`, err.message);
});

/**
 * Schedule the daily Music BeReal at a random time
 * Should be called at the start of each day by the scheduler
 */
export async function scheduleDailyBeReal() {
  // Random time between 10 AM and 10 PM
  const now = new Date();
  const randomHour = 10 + Math.floor(Math.random() * 12);
  const randomMinute = Math.floor(Math.random() * 60);

  const scheduledTime = new Date(now);
  scheduledTime.setHours(randomHour, randomMinute, 0, 0);

  // If the time has already passed today, schedule for tomorrow
  if (scheduledTime <= now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }

  const delay = scheduledTime.getTime() - now.getTime();

  await musicBeRealQueue.add('daily-bereal', {}, {
    jobId: `bereal-${scheduledTime.toISOString().split('T')[0]}`,
    delay,
  });

  logger.info(`Music BeReal scheduled for ${scheduledTime.toISOString()}`);
}
