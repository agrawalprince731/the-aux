import { Request, Response, NextFunction } from 'express';
import { reviewService } from '../services/review.service';
import { ApiResponse } from '../utils/apiResponse';

export class ReviewController {
  /**
   * POST /api/reviews
   */
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await reviewService.createReview(req.userId!, req.body);
      ApiResponse.created(res, review, 'Review created');
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/reviews/:id
   */
  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await reviewService.updateReview(req.userId!, req.params.id, req.body);
      ApiResponse.success(res, review, 'Review updated');
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/reviews/:id
   */
  static async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await reviewService.deleteReview(req.userId!, req.params.id);
      ApiResponse.success(res, null, 'Review deleted');
    } catch (error) {
      next(error);
    }
  }
}
