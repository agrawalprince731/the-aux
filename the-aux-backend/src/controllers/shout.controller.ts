import { Request, Response, NextFunction } from 'express';
import { shoutService } from '../services/shout.service';
import { ApiResponse } from '../utils/apiResponse';

export class ShoutController {
  /**
   * POST /api/shouts
   */
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const shout = await shoutService.createShout(req.userId!, req.body);
      ApiResponse.created(res, shout);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/shouts
   */
  static async getShouts(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await shoutService.getShouts(req.query, req.userId);
      ApiResponse.success(res, result.data, undefined, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/shouts/:id
   */
  static async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await shoutService.deleteShout(req.userId!, req.params.id);
      ApiResponse.success(res, null, 'Shout deleted');
    } catch (error) {
      next(error);
    }
  }
}
