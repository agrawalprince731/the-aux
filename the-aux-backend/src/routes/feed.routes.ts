import { Router } from 'express';
import { FeedController } from '../controllers/feed.controller';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

/**
 * GET /api/feed
 * Get the user's feed (following / forYou / trending)
 */
router.get('/', authenticate, rateLimit('general'), FeedController.getFeed);

/**
 * GET /api/feed/trending
 * Get trending feed items
 */
router.get('/trending', rateLimit('general'), FeedController.getTrending);

export default router;
