import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { parsePagination, buildPaginationMeta } from '../utils/pagination';

class UserService {
  /**
   * Get user by username (public profile)
   */
  async getByUsername(username: string, viewerId?: string) {
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        badges: { include: { badge: true } },
        _count: {
          select: {
            ratings: true,
            reviews: true,
            followers: true,
            following: true,
            lists: true,
            shouts: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundError('User not found');

    // Strip sensitive fields
    const { spotifyAccessToken, spotifyRefreshToken, spotifyTokenExpiry, ...profile } = user;

    // Check if viewer follows this user
    let isFollowing = false;
    let compatibility = null;

    if (viewerId && viewerId !== user.id) {
      const follow = await prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: viewerId, followingId: user.id } },
      });
      isFollowing = !!follow;
    }

    return { ...profile, isFollowing, compatibility };
  }

  /**
   * Update own profile
   */
  async updateProfile(userId: string, data: {
    displayName?: string;
    bio?: string;
    pronouns?: string;
    accentColor?: string;
    isPrivate?: boolean;
  }) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
    });

    const { spotifyAccessToken, spotifyRefreshToken, spotifyTokenExpiry, ...safe } = user;
    return safe;
  }

  /**
   * Get user's ratings (paginated)
   */
  async getUserRatings(username: string, query: any) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new NotFoundError('User not found');

    const { page, limit, skip } = parsePagination(query);
    const sort = query.sort === 'rating' ? { score: 'desc' as const } : { createdAt: 'desc' as const };

    const [ratings, total] = await Promise.all([
      prisma.rating.findMany({
        where: { userId: user.id },
        include: { musicItem: true },
        orderBy: sort,
        skip,
        take: limit,
      }),
      prisma.rating.count({ where: { userId: user.id } }),
    ]);

    return { data: ratings, meta: buildPaginationMeta(total, page, limit) };
  }

  /**
   * Get user's reviews (paginated)
   */
  async getUserReviews(username: string, query: any) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new NotFoundError('User not found');

    const { page, limit, skip } = parsePagination(query);

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { userId: user.id },
        include: { musicItem: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.review.count({ where: { userId: user.id } }),
    ]);

    return { data: reviews, meta: buildPaginationMeta(total, page, limit) };
  }

  /**
   * Get user's lists
   */
  async getUserLists(username: string, viewerId?: string) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new NotFoundError('User not found');

    const where: any = { userId: user.id };
    if (user.id !== viewerId) {
      where.isPublic = true;
    }

    return prisma.list.findMany({
      where,
      include: {
        items: { include: { musicItem: true }, take: 4 },
        _count: { select: { items: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  /**
   * Get user's shouts (paginated)
   */
  async getUserShouts(username: string, query: any) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new NotFoundError('User not found');

    const { page, limit, skip } = parsePagination(query);

    const [shouts, total] = await Promise.all([
      prisma.shout.findMany({
        where: { userId: user.id },
        include: {
          reactions: true,
          _count: { select: { comments: true, reactions: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.shout.count({ where: { userId: user.id } }),
    ]);

    return { data: shouts, meta: buildPaginationMeta(total, page, limit) };
  }

  /**
   * Get user stats
   */
  async getUserStats(username: string) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new NotFoundError('User not found');

    const [
      totalRatings,
      totalReviews,
      totalShouts,
      ratings,
      genreDistribution,
    ] = await Promise.all([
      prisma.rating.count({ where: { userId: user.id } }),
      prisma.review.count({ where: { userId: user.id } }),
      prisma.shout.count({ where: { userId: user.id } }),
      prisma.rating.findMany({
        where: { userId: user.id },
        include: { musicItem: true },
      }),
      prisma.rating.findMany({
        where: { userId: user.id },
        include: { musicItem: { select: { genres: true } } },
      }),
    ]);

    // Calculate rating distribution
    const ratingDistribution = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // 0.5 to 5.0
    let ratingSum = 0;
    ratings.forEach((r) => {
      const idx = Math.max(0, Math.min(9, Math.round(r.score * 2) - 1));
      ratingDistribution[idx]++;
      ratingSum += r.score;
    });
    const avgRating = totalRatings > 0 ? ratingSum / totalRatings : 0;

    // Calculate genre distribution
    const genreCounts: Record<string, number> = {};
    genreDistribution.forEach((r) => {
      r.musicItem.genres.forEach((g) => {
        genreCounts[g] = (genreCounts[g] || 0) + 1;
      });
    });
    const topGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([genre, count]) => ({ genre, count }));

    return {
      totalRatings,
      totalReviews,
      totalShouts,
      avgRating: Math.round(avgRating * 10) / 10,
      ratingDistribution,
      topGenres,
      musicPersonality: user.musicPersonality,
      energyScore: user.energyScore,
      valenceScore: user.valenceScore,
      danceabilityScore: user.danceabilityScore,
    };
  }

  /**
   * Get user badges
   */
  async getUserBadges(username: string) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new NotFoundError('User not found');

    return prisma.userBadge.findMany({
      where: { userId: user.id },
      include: { badge: true },
      orderBy: { earnedAt: 'desc' },
    });
  }

  /**
   * Get user's followers (paginated)
   */
  async getFollowers(username: string, query: any) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new NotFoundError('User not found');

    const { page, limit, skip } = parsePagination(query);

    const [followers, total] = await Promise.all([
      prisma.follow.findMany({
        where: { followingId: user.id },
        include: {
          follower: {
            select: {
              id: true, username: true, displayName: true,
              avatarUrl: true, musicPersonality: true, auraColors: true,
            },
          },
        },
        skip,
        take: limit,
      }),
      prisma.follow.count({ where: { followingId: user.id } }),
    ]);

    return {
      data: followers.map((f) => f.follower),
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  /**
   * Get who user is following (paginated)
   */
  async getFollowing(username: string, query: any) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) throw new NotFoundError('User not found');

    const { page, limit, skip } = parsePagination(query);

    const [following, total] = await Promise.all([
      prisma.follow.findMany({
        where: { followerId: user.id },
        include: {
          following: {
            select: {
              id: true, username: true, displayName: true,
              avatarUrl: true, musicPersonality: true, auraColors: true,
            },
          },
        },
        skip,
        take: limit,
      }),
      prisma.follow.count({ where: { followerId: user.id } }),
    ]);

    return {
      data: following.map((f) => f.following),
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  /**
   * Get Wrapped-style stats for current user
   */
  async getWrapped(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [recentRatings, recentReviews, topRated] = await Promise.all([
      prisma.rating.count({
        where: { userId, createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.review.count({
        where: { userId, createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.rating.findMany({
        where: { userId },
        include: { musicItem: true },
        orderBy: { score: 'desc' },
        take: 5,
      }),
    ]);

    return {
      user: {
        displayName: user.displayName,
        username: user.username,
        musicPersonality: user.musicPersonality,
        auraColors: user.auraColors,
      },
      stats: {
        recentRatings,
        recentReviews,
        topGenres: user.topGenres.slice(0, 5),
        energyScore: user.energyScore,
        valenceScore: user.valenceScore,
      },
      topRated: topRated.map((r) => ({
        score: r.score,
        musicItem: r.musicItem,
      })),
    };
  }
}

export const userService = new UserService();
