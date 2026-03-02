import { Router } from 'express';
import { MusicController } from '../controllers/music.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

/**
 * GET /api/music/search
 * Search music via Spotify
 */
router.get('/search', authenticate, rateLimit('search'), MusicController.search);

/**
 * GET /api/music/:spotifyId
 * Get music item by Spotify ID
 */
router.get('/:spotifyId', optionalAuth, MusicController.getBySpotifyId);

/**
 * GET /api/music/:spotifyId/ratings
 * Get ratings for a music item
 */
router.get('/:spotifyId/ratings', optionalAuth, MusicController.getRatings);

/**
 * GET /api/music/:spotifyId/reviews
 * Get reviews for a music item
 */
router.get('/:spotifyId/reviews', optionalAuth, MusicController.getReviews);

/**
 * GET /api/music/:spotifyId/vibe-tags
 * Get vibe tags for a music item
 */
router.get('/:spotifyId/vibe-tags', MusicController.getVibeTags);

/**
 * POST /api/music/:spotifyId/vibe-tags
 * Add a vibe tag to a music item
 */
router.post('/:spotifyId/vibe-tags', authenticate, rateLimit('create'), MusicController.addVibeTag);

/**
 * GET /api/music/:spotifyId/similar
 * Get similar music items
 */
router.get('/:spotifyId/similar', authenticate, rateLimit('spotify'), MusicController.getSimilar);

export default router;
