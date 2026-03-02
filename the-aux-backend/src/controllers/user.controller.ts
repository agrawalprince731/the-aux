import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { authService } from '../services/auth.service';
import { spotifyService } from '../services/spotify.service';
import redis from '../config/redis';
import { ApiResponse } from '../utils/apiResponse';

export class UserController {
  /**
   * GET /api/users/:username
   */
  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await userService.getByUsername(req.params.username, req.userId);
      ApiResponse.success(res, profile);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/users/me
   */
  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.updateProfile(req.userId!, req.body);
      ApiResponse.success(res, user, 'Profile updated');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:username/ratings
   */
  static async getRatings(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.getUserRatings(req.params.username, req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:username/reviews
   */
  static async getReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.getUserReviews(req.params.username, req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:username/lists
   */
  static async getLists(req: Request, res: Response, next: NextFunction) {
    try {
      const lists = await userService.getUserLists(req.params.username, req.userId);
      ApiResponse.success(res, lists);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:username/shouts
   */
  static async getShouts(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.getUserShouts(req.params.username, req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:username/stats
   */
  static async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await userService.getUserStats(req.params.username);
      ApiResponse.success(res, stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:username/badges
   */
  static async getBadges(req: Request, res: Response, next: NextFunction) {
    try {
      const badges = await userService.getUserBadges(req.params.username);
      ApiResponse.success(res, badges);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:username/followers
   */
  static async getFollowers(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.getFollowers(req.params.username, req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/:username/following
   */
  static async getFollowing(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.getFollowing(req.params.username, req.query);
      ApiResponse.paginated(res, result.data, result.meta);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/me/spotify/now-playing
   */
  static async getNowPlaying(req: Request, res: Response, next: NextFunction) {
    try {
      // Check cache
      const cacheKey = `nowplaying:${req.userId}`;
      try {
        const cached = await redis.get(cacheKey);
        if (cached) return ApiResponse.success(res, JSON.parse(cached));
      } catch {}

      const accessToken = await authService.getSpotifyToken(req.userId!);
      const nowPlaying = await spotifyService.getCurrentlyPlaying(accessToken);

      if (nowPlaying) {
        try { await redis.setex(cacheKey, 30, JSON.stringify(nowPlaying)); } catch {}
      }

      ApiResponse.success(res, nowPlaying);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/me/spotify/top
   */
  static async getSpotifyTop(req: Request, res: Response, next: NextFunction) {
    try {
      const { type = 'artists', time_range = 'medium_term' } = req.query;
      const accessToken = await authService.getSpotifyToken(req.userId!);

      let data;
      if (type === 'tracks') {
        data = await spotifyService.getTopTracks(accessToken, time_range as string);
      } else {
        data = await spotifyService.getTopArtists(accessToken, time_range as string);
      }

      ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/me/wrapped
   */
  static async getWrapped(req: Request, res: Response, next: NextFunction) {
    try {
      const wrapped = await userService.getWrapped(req.userId!);
      ApiResponse.success(res, wrapped);
    } catch (error) {
      next(error);
    }
  }
}
