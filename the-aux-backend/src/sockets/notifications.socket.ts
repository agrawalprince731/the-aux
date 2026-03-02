import { Server, Socket } from 'socket.io';
import logger from '../utils/logger';

/**
 * Notification socket handlers
 * Real-time push notifications to connected users
 */
export function registerNotificationHandlers(io: Server, socket: Socket) {
  // User is automatically joined to their notification room on connection
  // (handled in config/socket.ts via socket.join(`user:${userId}`))

  // Mark notification as read via socket
  socket.on('notifications:mark-read', (notificationId: string) => {
    // The actual DB update is handled via REST API
    // This event is for syncing across multiple tabs/devices
    socket.to(`user:${socket.data.userId}`).emit('notifications:read', {
      notificationId,
      timestamp: Date.now(),
    });
  });

  // Mark all as read
  socket.on('notifications:mark-all-read', () => {
    socket.to(`user:${socket.data.userId}`).emit('notifications:all-read', {
      timestamp: Date.now(),
    });
  });
}

/**
 * Push a notification to a specific user in real-time
 */
export function pushNotification(io: Server, userId: string, notification: any) {
  io.to(`user:${userId}`).emit('notifications:new', notification);
}

/**
 * Push updated unread count to a user
 */
export function pushUnreadCount(io: Server, userId: string, count: number) {
  io.to(`user:${userId}`).emit('notifications:unread-count', { count });
}
