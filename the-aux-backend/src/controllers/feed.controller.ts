import { Request, Response, NextFunction } from 'express';
import { feedService } from '../services/feed.service';
import { ApiResponse } from '../utils/apiResponse';

export class FeedController {
  /**
   * GET /api/feed
   */
  static async getFeed(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await feedService.getFeed(req.userId!, req.query);
      ApiResponse.success(res, result.data, undefined, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/feed/trending
   */
  static async getTrending(req: Request, res: Response, next: NextFunction) {
    try {
      const { period = 'day' } = req.query;
      const trending = await feedService.getTrending(period as string);
      ApiResponse.success(res, trending);
    } catch (error) {
      next(error);
    }
  }
}
