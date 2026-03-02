import { Request, Response, NextFunction } from 'express';
import { socialService } from '../services/social.service';
import { compatibilityService } from '../services/compatibility.service';
import { ApiResponse } from '../utils/apiResponse';

export class SocialController {
  /**
   * POST /api/follow/:userId
   */
  static async follow(req: Request, res: Response, next: NextFunction) {
    try {
      const follow = await socialService.followUser(req.userId!, req.params.userId);
      ApiResponse.created(res, follow, 'Followed');
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/follow/:userId
   */
  static async unfollow(req: Request, res: Response, next: NextFunction) {
    try {
      await socialService.unfollowUser(req.userId!, req.params.userId);
      ApiResponse.success(res, null, 'Unfollowed');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/compatibility/:userId
   */
  static async compatibility(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await compatibilityService.calculateScore(req.userId!, req.params.userId);
      ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/song-drops
   */
  static async createSongDrop(req: Request, res: Response, next: NextFunction) {
    try {
      const drop = await socialService.createSongDrop(req.userId!, req.body);
      ApiResponse.created(res, drop, 'Song dropped!');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/song-drops
   */
  static async getSongDrops(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await socialService.getSongDrops(req.userId!, req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/song-drops/:id/read
   */
  static async markSongDropRead(req: Request, res: Response, next: NextFunction) {
    try {
      await socialService.markSongDropRead(req.userId!, req.params.id);
      ApiResponse.success(res, null, 'Marked as read');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/reactions
   */
  static async addReaction(req: Request, res: Response, next: NextFunction) {
    try {
      const reaction = await socialService.addReaction(req.userId!, req.body);
      ApiResponse.created(res, reaction);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/reactions/:id
   */
  static async removeReaction(req: Request, res: Response, next: NextFunction) {
    try {
      await socialService.removeReaction(req.userId!, req.params.id);
      ApiResponse.success(res, null, 'Reaction removed');
    } catch (error) {
      next(error);
    }
  }
}
