import { Router } from 'express';
import { ListController } from '../controllers/list.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const createListSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  emoji: z.string().optional(),
  isRanked: z.boolean().optional(),
  items: z.array(z.object({
    musicItemId: z.string().min(1),
    note: z.string().max(200).optional(),
    position: z.number().int().min(0),
  })).min(1).max(50),
});

const updateListSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  emoji: z.string().optional(),
  isRanked: z.boolean().optional(),
  items: z.array(z.object({
    musicItemId: z.string().min(1),
    note: z.string().max(200).optional(),
    position: z.number().int().min(0),
  })).min(1).max(50).optional(),
});

const router = Router();

/**
 * POST /api/lists
 */
router.post('/', authenticate, rateLimit('create'), validate({ body: createListSchema }), ListController.create);

/**
 * GET /api/lists
 */
router.get('/', optionalAuth, ListController.browse);

/**
 * GET /api/lists/:id
 */
router.get('/:id', optionalAuth, ListController.getById);

/**
 * PUT /api/lists/:id
 */
router.put('/:id', authenticate, rateLimit('create'), validate({ body: updateListSchema }), ListController.update);

/**
 * DELETE /api/lists/:id
 */
router.delete('/:id', authenticate, ListController.remove);

/**
 * POST /api/lists/:id/like
 */
router.post('/:id/like', authenticate, rateLimit('create'), ListController.like);

/**
 * DELETE /api/lists/:id/like
 */
router.delete('/:id/like', authenticate, ListController.unlike);

export default router;
