import { Server, Socket } from 'socket.io';
import logger from '../utils/logger';

/**
 * War socket handlers
 * Real-time vote updates for Song Wars
 */
export function registerWarHandlers(io: Server, socket: Socket) {
  // Subscribe to a specific war
  socket.on('war:subscribe', (warId: string) => {
    socket.join(`war:${warId}`);
    logger.debug(`Socket ${socket.id} subscribed to war:${warId}`);
  });

  // Unsubscribe from a specific war
  socket.on('war:unsubscribe', (warId: string) => {
    socket.leave(`war:${warId}`);
    logger.debug(`Socket ${socket.id} unsubscribed from war:${warId}`);
  });
}

/**
 * Emit vote update to all war subscribers
 */
export function emitWarVoteUpdate(io: Server, warId: string, data: { votesA: number; votesB: number; totalVotes: number }) {
  io.to(`war:${warId}`).emit('war:vote-update', {
    warId,
    ...data,
    timestamp: Date.now(),
  });
}

/**
 * Emit war ended event
 */
export function emitWarEnded(io: Server, warId: string, result: any) {
  io.to(`war:${warId}`).emit('war:ended', {
    warId,
    ...result,
    timestamp: Date.now(),
  });
}
