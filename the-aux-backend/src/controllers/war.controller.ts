import { Request, Response, NextFunction } from 'express';
import { warService } from '../services/war.service';
import { ApiResponse } from '../utils/apiResponse';

export class WarController {
  /**
   * POST /api/wars
   */
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const war = await warService.createWar(req.userId!, req.body);
      ApiResponse.created(res, war);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/wars
   */
  static async browse(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await warService.browseWars(req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/wars/:id
   */
  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const war = await warService.getById(req.params.id, req.userId);
      ApiResponse.success(res, war);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/wars/:id/vote
   */
  static async vote(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await warService.vote(req.userId!, req.params.id, req.body.winner);
      ApiResponse.success(res, result, 'Vote recorded');
    } catch (error) {
      next(error);
    }
  }
}
