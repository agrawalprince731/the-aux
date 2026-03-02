import { Router } from 'express';
import { RatingController } from '../controllers/rating.controller';
import { authenticate } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const ratingSchema = z.object({
  musicItemId: z.string().min(1),
  score: z.number().min(0.5).max(5).multipleOf(0.5),
});

const router = Router();

/**
 * POST /api/ratings
 * Create or update a rating
 */
router.post(
  '/',
  authenticate,
  rateLimit('create'),
  validate({ body: ratingSchema }),
  RatingController.create
);

/**
 * DELETE /api/ratings/:musicItemId
 * Delete a rating
 */
router.delete('/:musicItemId', authenticate, RatingController.remove);

export default router;
