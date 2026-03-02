import { Router } from 'express';
import { CircleController } from '../controllers/circle.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const createCircleSchema = z.object({
  name: z.string().min(1).max(50),
  description: z.string().max(200).optional(),
  emoji: z.string().optional(),
  maxMembers: z.number().int().min(2).max(20).optional(),
});

const setPickSchema = z.object({
  musicItemId: z.string().min(1),
  note: z.string().max(200).optional(),
});

const router = Router();

/**
 * POST /api/circles
 */
router.post(
  '/',
  authenticate,
  rateLimit('create'),
  validate({ body: createCircleSchema }),
  CircleController.create
);

/**
 * GET /api/circles
 */
router.get('/', optionalAuth, CircleController.browse);

/**
 * GET /api/circles/:id
 */
router.get('/:id', optionalAuth, CircleController.getById);

/**
 * POST /api/circles/:id/join
 */
router.post('/:id/join', authenticate, rateLimit('create'), CircleController.join);

/**
 * POST /api/circles/:id/leave
 */
router.post('/:id/leave', authenticate, CircleController.leave);

/**
 * POST /api/circles/:id/pick
 */
router.post(
  '/:id/pick',
  authenticate,
  rateLimit('create'),
  validate({ body: setPickSchema }),
  CircleController.setPick
);

/**
 * GET /api/circles/:id/picks
 */
router.get('/:id/picks', optionalAuth, CircleController.getPicksHistory);

export default router;
