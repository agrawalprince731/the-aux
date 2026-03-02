import { Request, Response, NextFunction } from 'express';
import { discoveryService } from '../services/discovery.service';
import { ApiResponse } from '../utils/apiResponse';

export class DiscoveryController {
  /**
   * GET /api/discover/trending
   */
  static async getTrending(req: Request, res: Response, next: NextFunction) {
    try {
      const trending = await discoveryService.getTrending();
      ApiResponse.success(res, trending);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/discover/roulette
   */
  static async getRoulette(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await discoveryService.getRoulette(req.userId!);
      ApiResponse.success(res, item);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/discover/blind-listen
   */
  static async getBlindListen(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await discoveryService.getBlindListen(req.userId!);
      ApiResponse.success(res, item);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/discover/blind-listen/:id/reveal
   */
  static async revealBlindListen(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await discoveryService.revealBlindListen(req.userId!, req.params.id);
      ApiResponse.success(res, item);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/discover/vibe/:tag
   */
  static async getByVibeTag(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await discoveryService.getByVibeTag(req.params.tag, req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/discover/vibe-tags
   */
  static async getAllVibeTags(req: Request, res: Response, next: NextFunction) {
    try {
      const tags = await discoveryService.getAllVibeTags();
      ApiResponse.success(res, tags);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/discover/daily
   */
  static async getDailyRecommendation(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await discoveryService.getDailyRecommendation(req.userId!);
      ApiResponse.success(res, item);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/discover/horoscope
   */
  static async getHoroscope(req: Request, res: Response, next: NextFunction) {
    try {
      const horoscope = await discoveryService.getHoroscope(req.userId!);
      ApiResponse.success(res, horoscope);
    } catch (error) {
      next(error);
    }
  }
}
