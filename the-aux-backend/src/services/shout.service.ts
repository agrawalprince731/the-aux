import prisma from '../config/database';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import { sanitize, containsFlaggedContent } from '../utils/helpers';
import { parseCursorPagination, buildCursorMeta } from '../utils/pagination';

class ShoutService {
  /**
   * Create a shout
   */
  async createShout(userId: string, data: { content: string; musicRef?: string }) {
    if (data.content.length > 280) {
      throw new BadRequestError('Shout must be 280 characters or less');
    }

    if (containsFlaggedContent(data.content)) {
      throw new BadRequestError('Shout contains inappropriate content');
    }

    const shout = await prisma.shout.create({
      data: {
        userId,
        content: sanitize(data.content),
        musicRef: data.musicRef || null,
      },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true, auraColors: true } },
        reactions: true,
        _count: { select: { comments: true, reactions: true } },
      },
    });

    // Activity
    await prisma.activity.create({
      data: {
        userId,
        type: 'SHOUTED',
        targetId: shout.id,
        targetType: 'shout',
        metadata: { content: data.content.slice(0, 100) },
      },
    });

    return shout;
  }

  /**
   * Get shouts feed
   */
  async getShouts(query: any, userId?: string) {
    const { cursor, limit } = parseCursorPagination(query);
    const type = query.type || 'all';

    let where: any = {};

    if (type === 'following' && userId) {
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });
      where.userId = { in: [...following.map((f) => f.followingId), userId] };
    }

    if (cursor) {
      where.id = { lt: cursor };
    }

    const shouts = await prisma.shout.findMany({
      where,
      include: {
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true, auraColors: true } },
        reactions: true,
        _count: { select: { comments: true, reactions: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return { data: shouts, meta: buildCursorMeta(shouts, limit) };
  }

  /**
   * Delete a shout
   */
  async deleteShout(userId: string, shoutId: string) {
    const shout = await prisma.shout.findUnique({ where: { id: shoutId } });
    if (!shout) throw new NotFoundError('Shout not found');
    if (shout.userId !== userId) throw new ForbiddenError('Not your shout');

    await prisma.shout.delete({ where: { id: shoutId } });
  }
}

export const shoutService = new ShoutService();
