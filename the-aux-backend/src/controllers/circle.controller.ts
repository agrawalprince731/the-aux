import { Request, Response, NextFunction } from 'express';
import { circleService } from '../services/circle.service';
import { ApiResponse } from '../utils/apiResponse';

export class CircleController {
  /**
   * POST /api/circles
   */
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const circle = await circleService.createCircle(req.userId!, req.body);
      ApiResponse.created(res, circle);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/circles
   */
  static async browse(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await circleService.browseCircles(req.query, req.userId);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/circles/:id
   */
  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const circle = await circleService.getById(req.params.id);
      ApiResponse.success(res, circle);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/circles/:id/join
   */
  static async join(req: Request, res: Response, next: NextFunction) {
    try {
      await circleService.joinCircle(req.params.id, req.userId!);
      ApiResponse.success(res, null, 'Joined circle');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/circles/:id/leave
   */
  static async leave(req: Request, res: Response, next: NextFunction) {
    try {
      await circleService.leaveCircle(req.params.id, req.userId!);
      ApiResponse.success(res, null, 'Left circle');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/circles/:id/pick
   */
  static async setPick(req: Request, res: Response, next: NextFunction) {
    try {
      const pick = await circleService.setPick(req.params.id, req.userId!, req.body.musicItemId || req.body.spotifyId);
      ApiResponse.success(res, pick, 'Pick set');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/circles/:id/picks
   */
  static async getPicksHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await circleService.getPicksHistory(req.params.id);
      ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }
}
