import { Router } from 'express';
import { PartyController } from '../controllers/party.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const createPartySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  musicItemId: z.string().min(1),
  maxParticipants: z.number().int().min(2).max(50).optional(),
  scheduledFor: z.string().datetime().optional(),
});

const messageSchema = z.object({
  content: z.string().min(1).max(500),
});

const router = Router();

/**
 * POST /api/party
 */
router.post(
  '/',
  authenticate,
  rateLimit('create'),
  validate({ body: createPartySchema }),
  PartyController.create
);

/**
 * GET /api/party
 */
router.get('/', optionalAuth, PartyController.browse);

/**
 * GET /api/party/:id
 */
router.get('/:id', optionalAuth, PartyController.getById);

/**
 * POST /api/party/:id/join
 */
router.post('/:id/join', authenticate, rateLimit('create'), PartyController.join);

/**
 * POST /api/party/:id/start
 */
router.post('/:id/start', authenticate, PartyController.start);

/**
 * POST /api/party/:id/message
 */
router.post(
  '/:id/message',
  authenticate,
  rateLimit('create'),
  validate({ body: messageSchema }),
  PartyController.sendMessage
);

export default router;
