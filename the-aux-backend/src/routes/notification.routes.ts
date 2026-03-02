import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

/**
 * GET /api/notifications
 */
router.get('/', authenticate, rateLimit('general'), NotificationController.getAll);

/**
 * GET /api/notifications/unread-count
 */
router.get('/unread-count', authenticate, NotificationController.unreadCount);

/**
 * POST /api/notifications/:id/read
 */
router.post('/:id/read', authenticate, NotificationController.markRead);

/**
 * POST /api/notifications/read-all
 */
router.post('/read-all', authenticate, NotificationController.markAllRead);

export default router;
