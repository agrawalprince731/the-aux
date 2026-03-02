import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { rateLimit } from '../middleware/rateLimit';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * GET /api/auth/spotify
 * Initiate Spotify OAuth flow
 */
router.get('/spotify', AuthController.initiateSpotify);

/**
 * GET /api/auth/spotify/callback
 * Handle Spotify OAuth callback (browser redirect)
 */
router.get('/spotify/callback', AuthController.spotifyCallback);

/**
 * POST /api/auth/spotify/exchange
 * Exchange authorization code for tokens (called by frontend)
 */
router.post('/spotify/exchange', AuthController.spotifyExchange);

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post('/refresh', rateLimit('general'), AuthController.refresh);

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
router.get('/me', authenticate, AuthController.me);

/**
 * POST /api/auth/logout
 * Logout user
 */
router.post('/logout', AuthController.logout);

export default router;
