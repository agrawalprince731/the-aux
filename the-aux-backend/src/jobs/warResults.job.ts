import { Queue, Worker, Job } from 'bullmq';
import { bullRedis as redis } from '../config/redis';
import { prisma } from '../config/database';
import logger from '../utils/logger';

const QUEUE_NAME = 'war-results';

export const warResultsQueue = new Queue(QUEUE_NAME, {
  connection: redis as any,
  defaultJobOptions: {
    removeOnComplete: 50,
    removeOnFail: 20,
    attempts: 2,
  },
});

/**
 * Finalize a song war: tally votes, determine winner, update status
 */
async function processWarResults(job: Job<{ warId: string }>) {
  const { warId } = job.data;

  try {
    const war = await prisma.songWar.findUnique({
      where: { id: warId },
      include: {
        _count: { select: { votes: true } },
        votes: {
          select: { votedFor: true },
        },
      },
    });

    if (!war) {
      logger.warn(`War ${warId} not found, skipping`);
      return;
    }

    if (war.status !== 'ACTIVE') {
      logger.debug(`War ${warId} is not active (${war.status}), skipping`);
      return;
    }

    // Check if war has expired
    if (war.endsAt && new Date() < war.endsAt) {
      logger.debug(`War ${warId} has not ended yet, rescheduling`);
      const delay = war.endsAt.getTime() - Date.now() + 1000;
      await warResultsQueue.add(`war-${warId}`, { warId }, {
        jobId: `war-result-${warId}`,
        delay: Math.max(delay, 0),
      });
      return;
    }

    // Tally votes
    let votesA = 0;
    let votesB = 0;
    for (const vote of war.votes) {
      if (vote.votedFor === war.songAId) votesA++;
      else votesB++;
    }

    // Update war status
    await prisma.songWar.update({
      where: { id: warId },
      data: {
        status: 'COMPLETED',
        songAVotes: votesA,
        songBVotes: votesB,
      },
    });

    // Determine winner
    let winner: string | null = null;
    if (votesA > votesB) winner = 'A';
    else if (votesB > votesA) winner = 'B';

    // Create notification for the war creator
    const { notificationService } = await import('../services/notification.service');
    await notificationService.create({
      recipientId: war.creatorId,
      type: 'WAR_RESULT',
      message: `Your Song War finished! ${votesA > votesB ? 'Song A' : votesB > votesA ? 'Song B' : 'Tie'} (${votesA}-${votesB})`,
      data: { warId, votesA, votesB, winner },
    });

    logger.info(`War ${warId} completed: A=${votesA}, B=${votesB}, winner=${winner || 'TIE'}`);
    return { warId, votesA, votesB, winner };
  } catch (error) {
    logger.error(`Failed to process war results for ${warId}:`, error);
    throw error;
  }
}

export const warResultsWorker = new Worker(QUEUE_NAME, processWarResults, {
  connection: redis as any,
  concurrency: 5,
});

warResultsWorker.on('completed', (job, result) => {
  if (result) {
    logger.info(`War results processed: ${result.warId}`);
  }
});

warResultsWorker.on('failed', (job, err) => {
  logger.error(`War results job ${job?.id} failed:`, err.message);
});

/**
 * Schedule war result processing (e.g., when a war should end)
 */
export async function scheduleWarResult(warId: string, delayMs: number = 0) {
  await warResultsQueue.add(`war-${warId}`, { warId }, {
    jobId: `war-result-${warId}`,
    delay: delayMs,
  });
}

/**
 * Check for any expired wars that need processing
 */
export async function checkExpiredWars() {
  try {
    const expiredWars = await prisma.songWar.findMany({
      where: {
        status: 'ACTIVE',
        endsAt: { lte: new Date() },
      },
      select: { id: true },
    });

    for (const war of expiredWars) {
      await scheduleWarResult(war.id);
    }

    if (expiredWars.length > 0) {
      logger.info(`Queued ${expiredWars.length} expired wars for processing`);
    }
  } catch (error) {
    logger.error('Failed to check expired wars:', error);
  }
}
