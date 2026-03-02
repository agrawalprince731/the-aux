import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { ApiResponse } from '../utils/apiResponse';
import { env } from '../config/env';

export class AuthController {
  /**
   * POST /api/auth/spotify — Redirect to Spotify OAuth
   */
  static async initiateSpotify(req: Request, res: Response, next: NextFunction) {
    try {
      const authUrl = authService.getSpotifyAuthUrl();
      ApiResponse.success(res, { authUrl });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/spotify/callback — Handle OAuth callback (browser redirect)
   */
  static async spotifyCallback(req: Request, res: Response, next: NextFunction) {
    try {
      const { code } = req.query;
      if (!code || typeof code !== 'string') {
        return res.redirect(`${env.FRONTEND_URL}/auth/login?error=no_code`);
      }

      const result = await authService.handleSpotifyCallback(code);

      const params = new URLSearchParams({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
      return res.redirect(`${env.FRONTEND_URL}/auth/callback?${params.toString()}`);
    } catch (error) {
      return res.redirect(`${env.FRONTEND_URL}/auth/login?error=auth_failed`);
    }
  }

  /**
   * POST /api/auth/spotify/exchange — Exchange authorization code for tokens (called by frontend)
   */
  static async spotifyExchange(req: Request, res: Response, next: NextFunction) {
    try {
      const { code } = req.body;
      if (!code || typeof code !== 'string') {
        return ApiResponse.badRequest(res, 'Authorization code is required');
      }

      const result = await authService.handleSpotifyCallback(code);
      ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/refresh — Refresh JWT token
   */
  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return ApiResponse.badRequest(res, 'Refresh token is required');
      }

      const result = await authService.refreshToken(refreshToken);
      ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/logout — Invalidate session
   */
  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      // In a more complete implementation, you'd blacklist the JWT
      ApiResponse.success(res, null, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/me — Get current user
   */
  static async me(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.getCurrentUser(req.userId!);
      ApiResponse.success(res, user);
    } catch (error) {
      next(error);
    }
  }
}
