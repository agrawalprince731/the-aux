import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const createReviewSchema = z.object({
  musicItemId: z.string().min(1),
  content: z.string().min(1).max(500),
  mood: z.string().optional(),
});

const updateReviewSchema = z.object({
  content: z.string().min(1).max(500).optional(),
  mood: z.string().optional(),
});

const router = Router();

/**
 * POST /api/reviews
 * Create a review
 */
router.post(
  '/',
  authenticate,
  rateLimit('create'),
  validate({ body: createReviewSchema }),
  ReviewController.create
);

/**
 * PUT /api/reviews/:id
 * Update a review
 */
router.put(
  '/:id',
  authenticate,
  rateLimit('create'),
  validate({ body: updateReviewSchema }),
  ReviewController.update
);

/**
 * DELETE /api/reviews/:id
 * Delete a review
 */
router.delete('/:id', authenticate, ReviewController.remove);

export default router;
