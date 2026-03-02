import prisma from '../config/database';
import { parseCursorPagination, buildCursorMeta } from '../utils/pagination';

class FeedService {
  /**
   * Get feed (cursor-based pagination)
   */
  async getFeed(userId: string, query: any) {
    const { cursor, limit } = parseCursorPagination(query);
    const type = query.type || 'forYou';

    let where: any = {};

    if (type === 'following') {
      // Get activities from followed users
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });
      const followingIds = following.map((f) => f.followingId);
      where.userId = { in: [...followingIds, userId] };
    } else if (type === 'trending') {
      // Global trending — most recent activities
      // Could weight by engagement in production
    } else {
      // forYou — mix of following + trending
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });
      const followingIds = following.map((f) => f.followingId);
      // Include own + following + some trending
      where.OR = [
        { userId: { in: [...followingIds, userId] } },
        // Mix in some trending activities
      ];
    }

    if (cursor) {
      where.id = { lt: cursor };
    }

    const activities = await prisma.activity.findMany({
      where,
      include: {
        user: {
          select: {
            id: true, username: true, displayName: true,
            avatarUrl: true, musicPersonality: true, auraColors: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    // Enrich activities with target data
    const enriched = await Promise.all(
      activities.map(async (activity) => {
        let target = null;
        try {
          switch (activity.targetType) {
            case 'rating':
              target = await prisma.rating.findUnique({
                where: { id: activity.targetId },
                include: { musicItem: true },
              });
              break;
            case 'review':
              target = await prisma.review.findUnique({
                where: { id: activity.targetId },
                include: {
                  musicItem: true,
                  reactions: true,
                  _count: { select: { comments: true } },
                },
              });
              break;
            case 'shout':
              target = await prisma.shout.findUnique({
                where: { id: activity.targetId },
                include: {
                  reactions: true,
                  _count: { select: { comments: true } },
                },
              });
              break;
            case 'list':
              target = await prisma.list.findUnique({
                where: { id: activity.targetId },
                include: {
                  items: { include: { musicItem: true }, take: 4 },
                  _count: { select: { items: true } },
                },
              });
              break;
          }
        } catch {}

        return { ...activity, target };
      })
    );

    return {
      data: enriched,
      meta: buildCursorMeta(activities, limit),
    };
  }

  /**
   * Get trending music
   */
  async getTrending(period: string = 'day') {
    const since = period === 'week'
      ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      : new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Get most rated music items in the period
    const trending = await prisma.rating.groupBy({
      by: ['musicItemId'],
      where: { createdAt: { gte: since } },
      _count: { musicItemId: true },
      _avg: { score: true },
      orderBy: { _count: { musicItemId: 'desc' } },
      take: 20,
    });

    // Fetch full music items
    const items = await prisma.musicItem.findMany({
      where: { id: { in: trending.map((t) => t.musicItemId) } },
    });

    return trending.map((t) => ({
      musicItem: items.find((i) => i.id === t.musicItemId),
      ratingCount: t._count.musicItemId,
      avgRating: t._avg.score,
    }));
  }
}

export const feedService = new FeedService();
