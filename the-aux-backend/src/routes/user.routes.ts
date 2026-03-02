import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();

/**
 * GET /api/users/me
 * Get current authenticated user
 */
router.get('/me', authenticate, UserController.getNowPlaying);

/**
 * PUT /api/users/me
 * Update current user profile
 */
router.put('/me', authenticate, rateLimit('general'), UserController.updateProfile);

/**
 * GET /api/users/me/spotify/top
 * Get current user's Spotify top items
 */
router.get('/me/spotify/top', authenticate, rateLimit('spotify'), UserController.getSpotifyTop);

/**
 * GET /api/users/me/wrapped
 * Get user's wrapped / year-in-review data
 */
router.get('/me/wrapped', authenticate, UserController.getWrapped);

/**
 * GET /api/users/:username
 * Get user profile by username
 */
router.get('/:username', optionalAuth, UserController.getProfile);

/**
 * GET /api/users/:username/ratings
 */
router.get('/:username/ratings', optionalAuth, UserController.getRatings);

/**
 * GET /api/users/:username/reviews
 */
router.get('/:username/reviews', optionalAuth, UserController.getReviews);

/**
 * GET /api/users/:username/lists
 */
router.get('/:username/lists', optionalAuth, UserController.getLists);

/**
 * GET /api/users/:username/shouts
 */
router.get('/:username/shouts', optionalAuth, UserController.getShouts);

/**
 * GET /api/users/:username/stats
 */
router.get('/:username/stats', UserController.getStats);

/**
 * GET /api/users/:username/badges
 */
router.get('/:username/badges', UserController.getBadges);

/**
 * GET /api/users/:username/followers
 */
router.get('/:username/followers', optionalAuth, UserController.getFollowers);

/**
 * GET /api/users/:username/following
 */
router.get('/:username/following', optionalAuth, UserController.getFollowing);

/**
 * GET /api/users/:username/now-playing
 */
router.get('/:username/now-playing', UserController.getNowPlaying);

export default router;
