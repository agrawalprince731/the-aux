import prisma from '../config/database';
import { musicService } from './music.service';
import { BadRequestError, NotFoundError, ForbiddenError } from '../utils/errors';
import { sanitize, containsFlaggedContent, ALLOWED_MOODS } from '../utils/helpers';

class ReviewService {
  /**
   * Create a review
   */
  async createReview(userId: string, data: {
    spotifyId: string;
    content: string;
    mood?: string;
    type: 'TRACK' | 'ALBUM';
  }) {
    if (data.content.length > 500) {
      throw new BadRequestError('Review must be 500 characters or less');
    }

    if (containsFlaggedContent(data.content)) {
      throw new BadRequestError('Review contains inappropriate content');
    }

    if (data.mood && !ALLOWED_MOODS.includes(data.mood as any)) {
      throw new BadRequestError(`Invalid mood. Allowed: ${ALLOWED_MOODS.join(', ')}`);
    }

    // Ensure music item exists
    const musicItem = await musicService.ensureExists(data.spotifyId, userId, data.type);

    const review = await prisma.review.create({
      data: {
        userId,
        musicItemId: musicItem.id,
        content: sanitize(data.content),
        mood: data.mood,
      },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        musicItem: true,
      },
    });

    // Update review count
    await prisma.musicItem.update({
      where: { id: musicItem.id },
      data: { totalReviews: { increment: 1 } },
    });

    // Create activity
    await prisma.activity.create({
      data: {
        userId,
        type: 'REVIEWED',
        targetId: review.id,
        targetType: 'review',
        metadata: {
          content: data.content.slice(0, 100),
          title: musicItem.title,
          artistName: musicItem.artistName,
        },
      },
    });

    return review;
  }

  /**
   * Update a review
   */
  async updateReview(userId: string, reviewId: string, data: { content?: string; mood?: string }) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundError('Review not found');
    if (review.userId !== userId) throw new ForbiddenError('Not your review');

    if (data.content && data.content.length > 500) {
      throw new BadRequestError('Review must be 500 characters or less');
    }

    if (data.content && containsFlaggedContent(data.content)) {
      throw new BadRequestError('Review contains inappropriate content');
    }

    if (data.mood && !ALLOWED_MOODS.includes(data.mood as any)) {
      throw new BadRequestError(`Invalid mood. Allowed: ${ALLOWED_MOODS.join(', ')}`);
    }

    return prisma.review.update({
      where: { id: reviewId },
      data: {
        ...(data.content && { content: sanitize(data.content) }),
        ...(data.mood !== undefined && { mood: data.mood }),
      },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        musicItem: true,
      },
    });
  }

  /**
   * Delete a review
   */
  async deleteReview(userId: string, reviewId: string) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundError('Review not found');
    if (review.userId !== userId) throw new ForbiddenError('Not your review');

    await prisma.review.delete({ where: { id: reviewId } });

    // Update review count
    await prisma.musicItem.update({
      where: { id: review.musicItemId },
      data: { totalReviews: { decrement: 1 } },
    });
  }
}

export const reviewService = new ReviewService();
