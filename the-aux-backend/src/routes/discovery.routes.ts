import { Router } from 'express';
import { DiscoveryController } from '../controllers/discovery.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

/**
 * GET /api/discover/trending
 */
router.get('/trending', rateLimit('general'), DiscoveryController.getTrending);

/**
 * GET /api/discover/vibe-tags
 */
router.get('/vibe-tags', DiscoveryController.getAllVibeTags);

/**
 * GET /api/discover/vibe/:tag
 */
router.get('/vibe/:tag', optionalAuth, DiscoveryController.getByVibeTag);

/**
 * GET /api/discover/roulette
 */
router.get('/roulette', authenticate, rateLimit('spotify'), DiscoveryController.getRoulette);

/**
 * GET /api/discover/blind-listen
 */
router.get('/blind-listen', authenticate, rateLimit('spotify'), DiscoveryController.getBlindListen);

/**
 * POST /api/discover/blind-listen/:id/reveal
 */
router.post('/blind-listen/:id/reveal', authenticate, DiscoveryController.revealBlindListen);

/**
 * GET /api/discover/daily
 */
router.get('/daily', authenticate, rateLimit('spotify'), DiscoveryController.getDailyRecommendation);

/**
 * GET /api/discover/horoscope
 */
router.get('/horoscope', authenticate, DiscoveryController.getHoroscope);

export default router;
