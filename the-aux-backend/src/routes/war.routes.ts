import { Router } from 'express';
import { WarController } from '../controllers/war.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const createWarSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  trackASpotifyId: z.string().min(1),
  trackBSpotifyId: z.string().min(1),
  durationHours: z.number().int().min(1).max(168).optional(),
});

const voteSchema = z.object({
  winner: z.enum(['A', 'B']),
});

const router = Router();

/**
 * POST /api/wars
 */
router.post(
  '/',
  authenticate,
  rateLimit('warCreate'),
  validate({ body: createWarSchema }),
  WarController.create
);

/**
 * GET /api/wars
 */
router.get('/', optionalAuth, WarController.browse);

/**
 * GET /api/wars/:id
 */
router.get('/:id', optionalAuth, WarController.getById);

/**
 * POST /api/wars/:id/vote
 */
router.post(
  '/:id/vote',
  authenticate,
  rateLimit('create'),
  validate({ body: voteSchema }),
  WarController.vote
);

export default router;
