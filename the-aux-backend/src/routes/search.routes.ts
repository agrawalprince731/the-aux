import { Router, Request, Response, NextFunction } from 'express';
import { optionalAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import prisma from '../config/database';
import { ApiResponse } from '../utils/apiResponse';

const router = Router();

/**
 * GET /api/search?q=<query>
 * Unified search across users, music items, lists, and circles
 */
router.get('/', optionalAuth, rateLimit('search'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = (req.query.q as string || '').trim();
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);

    if (!q) {
      return ApiResponse.success(res, { users: [], music: [], lists: [], circles: [] });
    }

    const searchPattern = `%${q}%`;

    // Search in parallel
    const [users, music, lists, circles] = await Promise.all([
      // Search users
      prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: q, mode: 'insensitive' } },
            { displayName: { contains: q, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          musicPersonality: true,
          auraColors: true,
          _count: { select: { followers: true, ratings: true } },
        },
        take: limit,
      }),

      // Search music items
      prisma.musicItem.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { artistName: { contains: q, mode: 'insensitive' } },
            { albumName: { contains: q, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          spotifyId: true,
          title: true,
          artistName: true,
          albumName: true,
          albumArtUrl: true,
          avgRating: true,
          _count: { select: { ratings: true } },
        },
        take: limit,
      }),

      // Search lists
      prisma.list.findMany({
        where: {
          isPublic: true,
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          title: true,
          description: true,
          user: {
            select: { id: true, username: true, displayName: true, avatarUrl: true },
          },
          likeCount: true,
          _count: { select: { items: true } },
        },
        take: limit,
      }),

      // Search circles
      prisma.circle.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          name: true,
          description: true,
          vibe: true,
          _count: { select: { members: true } },
        },
        take: limit,
      }),
    ]);

    ApiResponse.success(res, { users, music, lists, circles });
  } catch (error) {
    next(error);
  }
});

export default router;
