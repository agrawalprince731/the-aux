import { scheduleAllUserSyncs } from './syncSpotify.job';
import { scheduleTrendingCalculation } from './calculateTrending.job';
import { scheduleAllAuraUpdates } from './updateAuras.job';
import { checkExpiredWars } from './warResults.job';
import { scheduleAllDailyDiscoveries } from './dailyDiscovery.job';
import { scheduleDailyBeReal } from './musicBeReal.job';
import logger from '../utils/logger';

/**
 * Initialize all recurring background jobs using simple setInterval scheduling.
 * In production, replace with a proper cron library (node-cron) or external scheduler.
 */
export function initializeJobs() {
  logger.info('Initializing background jobs...');

  // Spotify sync: every 2 minutes
  setInterval(async () => {
    try {
      await scheduleAllUserSyncs();
    } catch (error) {
      logger.error('Failed to schedule Spotify syncs:', error);
    }
  }, 2 * 60 * 1000);

  // Trending calculation: every 30 minutes
  setInterval(async () => {
    try {
      await scheduleTrendingCalculation();
    } catch (error) {
      logger.error('Failed to schedule trending calculation:', error);
    }
  }, 30 * 60 * 1000);

  // Aura recalculation: every 6 hours
  setInterval(async () => {
    try {
      await scheduleAllAuraUpdates();
    } catch (error) {
      logger.error('Failed to schedule aura updates:', error);
    }
  }, 6 * 60 * 60 * 1000);

  // Check expired wars: every 5 minutes
  setInterval(async () => {
    try {
      await checkExpiredWars();
    } catch (error) {
      logger.error('Failed to check expired wars:', error);
    }
  }, 5 * 60 * 1000);

  // Daily discovery: every 24 hours (run at 6 AM)
  scheduleDailyJob(6, 0, async () => {
    try {
      await scheduleAllDailyDiscoveries();
    } catch (error) {
      logger.error('Failed to schedule daily discoveries:', error);
    }
  });

  // Music BeReal: schedule once per day at a random time
  scheduleDailyJob(0, 5, async () => {
    try {
      await scheduleDailyBeReal();
    } catch (error) {
      logger.error('Failed to schedule Music BeReal:', error);
    }
  });

  // Run trending calculation immediately on startup
  scheduleTrendingCalculation().catch((err) =>
    logger.error('Initial trending calculation failed:', err)
  );

  logger.info('Background jobs initialized');
}

/**
 * Schedule a function to run daily at a specific hour/minute
 */
function scheduleDailyJob(hour: number, minute: number, fn: () => Promise<void>) {
  const now = new Date();
  const scheduled = new Date(now);
  scheduled.setHours(hour, minute, 0, 0);

  if (scheduled <= now) {
    scheduled.setDate(scheduled.getDate() + 1);
  }

  const initialDelay = scheduled.getTime() - now.getTime();

  setTimeout(() => {
    fn(); // Run immediately at the scheduled time
    setInterval(fn, 24 * 60 * 60 * 1000); // Then every 24h
  }, initialDelay);
}

// Re-export for direct use
export { scheduleAllUserSyncs } from './syncSpotify.job';
export { scheduleTrendingCalculation } from './calculateTrending.job';
export { scheduleAuraUpdate, scheduleAllAuraUpdates } from './updateAuras.job';
export { scheduleWarResult, checkExpiredWars } from './warResults.job';
export { scheduleAllDailyDiscoveries } from './dailyDiscovery.job';
export { scheduleDailyBeReal } from './musicBeReal.job';
