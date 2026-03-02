import { Router } from 'express';
import { SocialController } from '../controllers/social.controller';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const songDropSchema = z.object({
  musicItemId: z.string().min(1),
  recipientId: z.string().min(1),
  message: z.string().max(200).optional(),
});

const reactionSchema = z.object({
  targetType: z.enum(['rating', 'review', 'shout', 'list']),
  targetId: z.string().min(1),
  emoji: z.string().min(1),
});

const router = Router();

/**
 * POST /api/social/follow/:userId
 * Follow a user
 */
router.post('/follow/:userId', authenticate, rateLimit('create'), SocialController.follow);

/**
 * DELETE /api/social/follow/:userId
 * Unfollow a user
 */
router.delete('/follow/:userId', authenticate, SocialController.unfollow);

/**
 * GET /api/social/compatibility/:userId
 * Get music compatibility with another user
 */
router.get('/compatibility/:userId', authenticate, rateLimit('general'), SocialController.compatibility);

/**
 * POST /api/social/song-drop
 * Send a song drop to another user
 */
router.post(
  '/song-drop',
  authenticate,
  rateLimit('songDrop'),
  validate({ body: songDropSchema }),
  SocialController.createSongDrop
);

/**
 * GET /api/social/song-drops
 * Get received song drops
 */
router.get('/song-drops', authenticate, SocialController.getSongDrops);

/**
 * POST /api/social/song-drops/:id/read
 * Mark a song drop as read
 */
router.post('/song-drops/:id/read', authenticate, SocialController.markSongDropRead);

/**
 * POST /api/social/reactions
 * Add a reaction (emoji)
 */
router.post(
  '/reactions',
  authenticate,
  rateLimit('create'),
  validate({ body: reactionSchema }),
  SocialController.addReaction
);

/**
 * DELETE /api/social/reactions/:id
 * Remove a reaction
 */
router.delete('/reactions/:id', authenticate, SocialController.removeReaction);

export default router;
