import { Server, Socket } from 'socket.io';
import { registerFeedHandlers } from './feed.socket';
import { registerPartyHandlers } from './party.socket';
import { registerNotificationHandlers } from './notifications.socket';
import { registerWarHandlers } from './war.socket';
import logger from '../utils/logger';

/**
 * Register all socket event handlers
 */
export function registerSocketHandlers(io: Server) {
  io.on('connection', (socket: Socket) => {
    logger.info(`Socket connected: ${socket.id} (user: ${socket.data.userId})`);

    // Register all namespace handlers
    registerFeedHandlers(io, socket);
    registerPartyHandlers(io, socket);
    registerNotificationHandlers(io, socket);
    registerWarHandlers(io, socket);

    // Handle now-playing updates
    socket.on('now-playing:update', (data: { spotifyId: string; name: string; artist: string; albumArt: string }) => {
      // Broadcast to followers who are online
      socket.broadcast.emit('now-playing:changed', {
        userId: socket.data.userId,
        ...data,
        timestamp: Date.now(),
      });
    });

    // Typing indicators for various contexts
    socket.on('typing:start', (data: { context: string; contextId: string }) => {
      socket.to(`${data.context}:${data.contextId}`).emit('typing:started', {
        userId: socket.data.userId,
        context: data.context,
        contextId: data.contextId,
      });
    });

    socket.on('typing:stop', (data: { context: string; contextId: string }) => {
      socket.to(`${data.context}:${data.contextId}`).emit('typing:stopped', {
        userId: socket.data.userId,
        context: data.context,
        contextId: data.contextId,
      });
    });

    // Disconnect handler
    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id} (reason: ${reason})`);
    });

    // Error handler
    socket.on('error', (error) => {
      logger.error(`Socket error: ${socket.id}`, error);
    });
  });
}

// Re-export emit helpers
export { emitFeedActivity, emitTrendingUpdate } from './feed.socket';
export { emitPartyStarted, emitPartyMessage } from './party.socket';
export { pushNotification, pushUnreadCount } from './notifications.socket';
export { emitWarVoteUpdate, emitWarEnded } from './war.socket';
