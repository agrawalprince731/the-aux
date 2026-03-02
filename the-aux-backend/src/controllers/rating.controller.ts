import { Request, Response, NextFunction } from 'express';
import { ratingService } from '../services/rating.service';
import { ApiResponse } from '../utils/apiResponse';

export class RatingController {
  /**
   * POST /api/ratings
   */
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const rating = await ratingService.upsertRating(req.userId!, req.body);
      ApiResponse.created(res, rating, 'Rating saved');
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/ratings/:musicItemId
   */
  static async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await ratingService.deleteRating(req.userId!, req.params.musicItemId);
      ApiResponse.success(res, null, 'Rating removed');
    } catch (error) {
      next(error);
    }
  }
}
