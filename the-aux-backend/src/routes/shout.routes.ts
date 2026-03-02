import { Router } from 'express';
import { ShoutController } from '../controllers/shout.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const createShoutSchema = z.object({
  content: z.string().min(1).max(280),
  musicItemId: z.string().optional(),
  mood: z.string().optional(),
});

const router = Router();

/**
 * POST /api/shouts
 */
router.post(
  '/',
  authenticate,
  rateLimit('create'),
  validate({ body: createShoutSchema }),
  ShoutController.create
);

/**
 * GET /api/shouts
 */
router.get('/', optionalAuth, ShoutController.getShouts);

/**
 * DELETE /api/shouts/:id
 */
router.delete('/:id', authenticate, ShoutController.remove);

export default router;
