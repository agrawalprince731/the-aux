import prisma from '../config/database';
import { musicService } from './music.service';
import { BadRequestError, NotFoundError } from '../utils/errors';
import { MusicType } from '@prisma/client';

class RatingService {
  /**
   * Create or update a rating
   */
  async upsertRating(userId: string, data: { spotifyId: string; score: number; type: MusicType }) {
    // Validate score
    if (data.score < 0.5 || data.score > 5 || (data.score * 2) % 1 !== 0) {
      throw new BadRequestError('Score must be between 0.5 and 5.0 in half-star increments');
    }

    // Ensure music item exists
    const musicItem = await musicService.ensureExists(data.spotifyId, userId, data.type);

    // Upsert rating
    const rating = await prisma.rating.upsert({
      where: {
        userId_musicItemId: { userId, musicItemId: musicItem.id },
      },
      create: {
        userId,
        musicItemId: musicItem.id,
        score: data.score,
      },
      update: {
        score: data.score,
      },
      include: { musicItem: true },
    });

    // Update aggregate stats
    await this.updateAggregateStats(musicItem.id);

    // Create activity
    await prisma.activity.create({
      data: {
        userId,
        type: 'RATED',
        targetId: musicItem.id,
        targetType: 'rating',
        metadata: { score: data.score, title: musicItem.title, artistName: musicItem.artistName },
      },
    });

    return rating;
  }

  /**
   * Delete a rating
   */
  async deleteRating(userId: string, musicItemId: string) {
    const rating = await prisma.rating.findUnique({
      where: { userId_musicItemId: { userId, musicItemId } },
    });

    if (!rating) throw new NotFoundError('Rating not found');

    await prisma.rating.delete({
      where: { id: rating.id },
    });

    // Update aggregate stats
    await this.updateAggregateStats(musicItemId);
  }

  /**
   * Update aggregate rating stats on a music item
   */
  private async updateAggregateStats(musicItemId: string) {
    const stats = await prisma.rating.aggregate({
      where: { musicItemId },
      _avg: { score: true },
      _count: { score: true },
    });

    await prisma.musicItem.update({
      where: { id: musicItemId },
      data: {
        avgRating: stats._avg.score || 0,
        totalRatings: stats._count.score,
      },
    });
  }
}

export const ratingService = new RatingService();
