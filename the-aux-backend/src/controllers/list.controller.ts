import { Request, Response, NextFunction } from 'express';
import { listService } from '../services/list.service';
import { ApiResponse } from '../utils/apiResponse';

export class ListController {
  /**
   * POST /api/lists
   */
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await listService.createList(req.userId!, req.body);
      ApiResponse.created(res, list);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/lists
   */
  static async browse(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await listService.browseLists(req.query, req.userId);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/lists/:id
   */
  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await listService.getById(req.params.id, req.userId);
      ApiResponse.success(res, list);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/lists/:id
   */
  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await listService.updateList(req.userId!, req.params.id, req.body);
      ApiResponse.success(res, list, 'List updated');
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/lists/:id
   */
  static async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await listService.deleteList(req.userId!, req.params.id);
      ApiResponse.success(res, null, 'List deleted');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/lists/:id/like
   */
  static async like(req: Request, res: Response, next: NextFunction) {
    try {
      await listService.likeList(req.params.id);
      ApiResponse.success(res, null, 'List liked');
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/lists/:id/like
   */
  static async unlike(req: Request, res: Response, next: NextFunction) {
    try {
      await listService.unlikeList(req.params.id);
      ApiResponse.success(res, null, 'List unliked');
    } catch (error) {
      next(error);
    }
  }
}
