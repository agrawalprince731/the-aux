import { Server, Socket } from 'socket.io';
import logger from '../utils/logger';

/**
 * Feed socket handlers
 * Real-time updates for feed activities (new ratings, reviews, shouts)
 */
export function registerFeedHandlers(io: Server, socket: Socket) {
  // Join feed room for the authenticated user
  socket.join(`feed:${socket.data.userId}`);

  // Subscribe to a specific user's activity
  socket.on('feed:subscribe', (userId: string) => {
    socket.join(`feed:${userId}`);
    logger.debug(`Socket ${socket.id} subscribed to feed:${userId}`);
  });

  // Unsubscribe from a specific user's activity
  socket.on('feed:unsubscribe', (userId: string) => {
    socket.leave(`feed:${userId}`);
    logger.debug(`Socket ${socket.id} unsubscribed from feed:${userId}`);
  });
}

/**
 * Emit a new feed activity to all followers
 */
export function emitFeedActivity(io: Server, followerIds: string[], activity: any) {
  for (const followerId of followerIds) {
    io.to(`feed:${followerId}`).emit('feed:new-activity', activity);
  }
}

/**
 * Emit trending update
 */
export function emitTrendingUpdate(io: Server, data: any) {
  io.emit('feed:trending-update', data);
}
