import prisma from '../config/database';
import redis from '../config/redis';
import { spotifyService } from './spotify.service';
import { authService } from './auth.service';
import { NotFoundError } from '../utils/errors';
import { extractColorsFromUrl } from '../utils/colorExtractor';
import { MusicType } from '@prisma/client';

class MusicService {
  /**
   * Search Spotify for music
   */
  async search(query: string, type: string, userId: string, limit = 20) {
    const accessToken = await authService.getSpotifyToken(userId);
    return spotifyService.search(query, type, accessToken, limit);
  }

  /**
   * Get a music item by Spotify ID (from DB or fetch from Spotify)
   */
  async getBySpotifyId(spotifyId: string, userId?: string) {
    // Check DB first
    let musicItem = await prisma.musicItem.findUnique({
      where: { spotifyId },
      include: {
        ratings: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
        },
        reviews: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
        },
        vibeTags: {
          take: 20,
        },
        _count: { select: { ratings: true, reviews: true } },
      },
    });

    if (musicItem) return musicItem;

    // Not in DB — fetch from Spotify and cache
    if (!userId) throw new NotFoundError('Music item not found');

    const accessToken = await authService.getSpotifyToken(userId);
    return this.fetchAndCacheFromSpotify(spotifyId, accessToken);
  }

  /**
   * Fetch a track/album from Spotify and store in DB
   */
  async fetchAndCacheFromSpotify(spotifyId: string, accessToken: string, type?: MusicType) {
    // Try as track first
    try {
      const track = await spotifyService.getTrack(spotifyId, accessToken);

      // Get audio features
      let audioFeatures = null;
      try {
        const features = await spotifyService.getAudioFeatures([spotifyId], accessToken);
        audioFeatures = features[0] || null;
      } catch {}

      const dominantColors = track.album?.images?.[0]?.url
        ? extractColorsFromUrl(track.album.images[0].url)
        : undefined;

      return prisma.musicItem.upsert({
        where: { spotifyId },
        create: {
          spotifyId,
          type: type || 'TRACK',
          title: track.name,
          artistName: track.artists.map((a) => a.name).join(', '),
          artistSpotifyId: track.artists[0]?.id,
          albumName: track.album?.name,
          albumSpotifyId: track.album?.id,
          albumArtUrl: track.album?.images?.[0]?.url,
          previewUrl: track.preview_url,
          releaseDate: track.album?.release_date,
          durationMs: track.duration_ms,
          danceability: audioFeatures?.danceability,
          energy: audioFeatures?.energy,
          valence: audioFeatures?.valence,
          tempo: audioFeatures?.tempo,
          acousticness: audioFeatures?.acousticness,
          instrumentalness: audioFeatures?.instrumentalness,
          dominantColors,
        },
        update: {
          previewUrl: track.preview_url,
          danceability: audioFeatures?.danceability,
          energy: audioFeatures?.energy,
          valence: audioFeatures?.valence,
          tempo: audioFeatures?.tempo,
          acousticness: audioFeatures?.acousticness,
          instrumentalness: audioFeatures?.instrumentalness,
        },
      });
    } catch {
      // Try as album
      try {
        const album = await spotifyService.getAlbum(spotifyId, accessToken);
        const dominantColors = album.images?.[0]?.url
          ? extractColorsFromUrl(album.images[0].url)
          : undefined;

        return prisma.musicItem.upsert({
          where: { spotifyId },
          create: {
            spotifyId,
            type: 'ALBUM',
            title: album.name,
            artistName: album.artists.map((a) => a.name).join(', '),
            artistSpotifyId: album.artists[0]?.id,
            albumArtUrl: album.images?.[0]?.url,
            releaseDate: album.release_date,
            genres: album.genres || [],
            dominantColors,
          },
          update: {},
        });
      } catch {
        throw new NotFoundError('Music item not found on Spotify');
      }
    }
  }

  /**
   * Get ratings for a music item
   */
  async getRatings(spotifyId: string, query: any, userId?: string) {
    const musicItem = await prisma.musicItem.findUnique({ where: { spotifyId } });
    if (!musicItem) throw new NotFoundError('Music item not found');

    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 20));
    const skip = (page - 1) * limit;

    let where: any = { musicItemId: musicItem.id };

    // Filter by friends only
    if (query.filter === 'friends' && userId) {
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });
      where.userId = { in: following.map((f) => f.followingId) };
    }

    const [ratings, total] = await Promise.all([
      prisma.rating.findMany({
        where,
        include: {
          user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.rating.count({ where }),
    ]);

    // Rating distribution
    const allRatings = await prisma.rating.findMany({
      where: { musicItemId: musicItem.id },
      select: { score: true },
    });
    const distribution = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    allRatings.forEach((r) => {
      const idx = Math.max(0, Math.min(9, Math.round(r.score * 2) - 1));
      distribution[idx]++;
    });

    return {
      data: ratings,
      distribution,
      meta: {
        page, limit, total,
        totalPages: Math.ceil(total / limit),
        hasMore: page < Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get reviews for a music item
   */
  async getReviews(spotifyId: string, query: any, userId?: string) {
    const musicItem = await prisma.musicItem.findUnique({ where: { spotifyId } });
    if (!musicItem) throw new NotFoundError('Music item not found');

    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 20));
    const skip = (page - 1) * limit;
    const sort = query.sort || 'recent';

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'top') {
      orderBy = { createdAt: 'desc' }; // In prod, sort by reaction count
    }

    let where: any = { musicItemId: musicItem.id };
    if (sort === 'friends' && userId) {
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });
      where.userId = { in: following.map((f) => f.followingId) };
    }

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          reactions: true,
          _count: { select: { comments: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.review.count({ where }),
    ]);

    return {
      data: reviews,
      meta: {
        page, limit, total,
        totalPages: Math.ceil(total / limit),
        hasMore: page < Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get aggregated vibe tags for a music item
   */
  async getVibeTags(spotifyId: string) {
    const musicItem = await prisma.musicItem.findUnique({ where: { spotifyId } });
    if (!musicItem) throw new NotFoundError('Music item not found');

    const tags = await prisma.vibeTag.groupBy({
      by: ['tag'],
      where: { musicItemId: musicItem.id },
      _count: { tag: true },
      orderBy: { _count: { tag: 'desc' } },
      take: 20,
    });

    return tags.map((t) => ({ tag: t.tag, count: t._count.tag }));
  }

  /**
   * Add a vibe tag to a music item
   */
  async addVibeTag(spotifyId: string, userId: string, tag: string) {
    const musicItem = await prisma.musicItem.findUnique({ where: { spotifyId } });
    if (!musicItem) throw new NotFoundError('Music item not found');

    return prisma.vibeTag.create({
      data: {
        musicItemId: musicItem.id,
        userId,
        tag: tag.toLowerCase().trim(),
      },
    });
  }

  /**
   * Get similar music (community + Spotify recommendations)
   */
  async getSimilar(spotifyId: string, userId: string) {
    const accessToken = await authService.getSpotifyToken(userId);
    try {
      const recommendations = await spotifyService.getRecommendations([spotifyId], accessToken, 10);
      return recommendations;
    } catch {
      return [];
    }
  }

  /**
   * Ensure a music item exists in DB (create from Spotify if needed)
   */
  async ensureExists(spotifyId: string, userId: string, type?: MusicType) {
    let item = await prisma.musicItem.findUnique({ where: { spotifyId } });
    if (!item) {
      const accessToken = await authService.getSpotifyToken(userId);
      item = await this.fetchAndCacheFromSpotify(spotifyId, accessToken, type);
    }
    return item;
  }
}

export const musicService = new MusicService();
