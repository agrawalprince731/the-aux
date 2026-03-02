import http from 'http';
import app from './app';
import { env } from './config/env';
import { prisma } from './config/database';
import { redis } from './config/redis';
import { initializeSocket } from './config/socket';
import { registerSocketHandlers } from './sockets';
import { initializeJobs } from './jobs';
import logger from './utils/logger';

const server = http.createServer(app);

// Initialize Socket.io
const io = initializeSocket(server);
registerSocketHandlers(io);

async function startServer() {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connected');

    // Test Redis connection
    const redisPing = await redis.ping();
    logger.info(`Redis connected: ${redisPing}`);

    // Initialize background jobs (only in production or when explicitly enabled)
    if (env.NODE_ENV === 'production' || process.env.ENABLE_JOBS === 'true') {
      initializeJobs();
    } else {
      logger.info('Background jobs disabled in development (set ENABLE_JOBS=true to enable)');
    }

    // Start server
    server.listen(env.PORT, () => {
      logger.info(`🎵 The Aux API running on port ${env.PORT}`);
      logger.info(`   Environment: ${env.NODE_ENV}`);
      logger.info(`   API: http://localhost:${env.PORT}/api`);
      logger.info(`   Health: http://localhost:${env.PORT}/api/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
async function shutdown(signal: string) {
  logger.info(`${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    logger.info('HTTP server closed');

    try {
      await prisma.$disconnect();
      logger.info('Database disconnected');
    } catch (error) {
      logger.error('Error disconnecting database:', error);
    }

    try {
      redis.disconnect();
      logger.info('Redis disconnected');
    } catch (error) {
      logger.error('Error disconnecting Redis:', error);
    }

    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();

export { server, io };
