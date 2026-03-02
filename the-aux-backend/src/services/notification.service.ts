import prisma from '../config/database';
import { getIO } from '../config/socket';
import { parsePagination, buildPaginationMeta } from '../utils/pagination';
import { NotificationType } from '@prisma/client';

class NotificationService {
  /**
   * Create a notification and push via Socket.io
   */
  async create(data: {
    recipientId: string;
    actorId?: string;
    type: NotificationType;
    message: string;
    data?: any;
  }) {
    const notification = await prisma.notification.create({
      data: {
        recipientId: data.recipientId,
        actorId: data.actorId || null,
        type: data.type,
        message: data.message,
        data: data.data || null,
      },
      include: {
        actor: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
      },
    });

    // Push real-time notification
    try {
      const io = getIO();
      io.to(`user:${data.recipientId}`).emit('notification:new', notification);
    } catch {
      // Socket.io not initialized yet — skip
    }

    return notification;
  }

  /**
   * Get notifications (paginated)
   */
  async getNotifications(userId: string, query: any) {
    const { page, limit, skip } = parsePagination(query);
    const unreadOnly = query.unreadOnly === 'true';

    const where: any = { recipientId: userId };
    if (unreadOnly) where.isRead = false;

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        include: {
          actor: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where }),
    ]);

    return { data: notifications, meta: buildPaginationMeta(total, page, limit) };
  }

  /**
   * Mark notifications as read
   */
  async markAsRead(userId: string, ids?: string[], all?: boolean) {
    if (all) {
      await prisma.notification.updateMany({
        where: { recipientId: userId, isRead: false },
        data: { isRead: true },
      });
    } else if (ids && ids.length > 0) {
      await prisma.notification.updateMany({
        where: { id: { in: ids }, recipientId: userId },
        data: { isRead: true },
      });
    }
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId: string): Promise<number> {
    return prisma.notification.count({
      where: { recipientId: userId, isRead: false },
    });
  }
}

export const notificationService = new NotificationService();
