import { Request, Response, NextFunction } from 'express';
import { notificationService } from '../services/notification.service';
import { ApiResponse } from '../utils/apiResponse';

export class NotificationController {
  /**
   * GET /api/notifications
   */
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.getNotifications(req.userId!, req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/notifications/:id/read
   */
  static async markRead(req: Request, res: Response, next: NextFunction) {
    try {
      await notificationService.markAsRead(req.userId!, [req.params.id]);
      ApiResponse.success(res, null, 'Notification marked as read');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/notifications/read-all
   */
  static async markAllRead(req: Request, res: Response, next: NextFunction) {
    try {
      await notificationService.markAsRead(req.userId!, undefined, true);
      ApiResponse.success(res, null, 'All notifications marked as read');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/notifications/unread-count
   */
  static async unreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const count = await notificationService.getUnreadCount(req.userId!);
      ApiResponse.success(res, { count });
    } catch (error) {
      next(error);
    }
  }
}
