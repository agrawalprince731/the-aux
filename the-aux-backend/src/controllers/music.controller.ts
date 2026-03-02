import { Request, Response, NextFunction } from 'express';
import { musicService } from '../services/music.service';
import { ApiResponse } from '../utils/apiResponse';

export class MusicController {
  /**
   * GET /api/music/search
   */
  static async search(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, type = 'track', limit = '20' } = req.query;
      if (!q || typeof q !== 'string') {
        return ApiResponse.badRequest(res, 'Search query (q) is required');
      }

      const results = await musicService.search(q, type as string, req.userId!, parseInt(limit as string));
      ApiResponse.success(res, results);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/music/:spotifyId
   */
  static async getBySpotifyId(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await musicService.getBySpotifyId(req.params.spotifyId, req.userId);
      ApiResponse.success(res, item);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/music/:spotifyId/ratings
   */
  static async getRatings(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await musicService.getRatings(req.params.spotifyId, req.query, req.userId);
      ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/music/:spotifyId/reviews
   */
  static async getReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await musicService.getReviews(req.params.spotifyId, req.query, req.userId);
      ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/music/:spotifyId/vibe-tags
   */
  static async getVibeTags(req: Request, res: Response, next: NextFunction) {
    try {
      const tags = await musicService.getVibeTags(req.params.spotifyId);
      ApiResponse.success(res, tags);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/music/:spotifyId/vibe-tags
   */
  static async addVibeTag(req: Request, res: Response, next: NextFunction) {
    try {
      const { tag } = req.body;
      if (!tag || typeof tag !== 'string') {
        return ApiResponse.badRequest(res, 'Tag is required');
      }

      const vibeTag = await musicService.addVibeTag(req.params.spotifyId, req.userId!, tag);
      ApiResponse.created(res, vibeTag);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/music/:spotifyId/similar
   */
  static async getSimilar(req: Request, res: Response, next: NextFunction) {
    try {
      const similar = await musicService.getSimilar(req.params.spotifyId, req.userId!);
      ApiResponse.success(res, similar);
    } catch (error) {
      next(error);
    }
  }
}
