import prisma from '../config/database';
import { musicService } from './music.service';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import { sanitize } from '../utils/helpers';
import { parsePagination, buildPaginationMeta } from '../utils/pagination';

class WarService {
  /**
   * Create a song war
   */
  async createWar(userId: string, data: {
    songASpotifyId: string;
    songBSpotifyId: string;
    title?: string;
    durationHours?: number;
  }) {
    if (data.songASpotifyId === data.songBSpotifyId) {
      throw new BadRequestError("Can't pit a song against itself");
    }

    const durationHours = data.durationHours || 24;
    if (durationHours < 1 || durationHours > 168) {
      throw new BadRequestError('Duration must be between 1 and 168 hours');
    }

    // Ensure both songs exist
    const [songA, songB] = await Promise.all([
      musicService.ensureExists(data.songASpotifyId, userId),
      musicService.ensureExists(data.songBSpotifyId, userId),
    ]);

    const war = await prisma.songWar.create({
      data: {
        creatorId: userId,
        songAId: songA.id,
        songBId: songB.id,
        title: data.title ? sanitize(data.title) : `${songA.title} vs ${songB.title}`,
        endsAt: new Date(Date.now() + durationHours * 60 * 60 * 1000),
      },
      include: {
        songA: true,
        songB: true,
        creator: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      },
    });

    // Activity
    await prisma.activity.create({
      data: {
        userId,
        type: 'WAR_CREATED',
        targetId: war.id,
        targetType: 'war',
        metadata: { title: war.title },
      },
    });

    return war;
  }

  /**
   * Browse wars
   */
  async browseWars(query: any) {
    const { page, limit, skip } = parsePagination(query);
    const status = query.status || 'active';

    const where: any = {};
    if (status === 'active') {
      where.status = 'ACTIVE';
    } else if (status === 'completed') {
      where.status = 'COMPLETED';
    }

    const [wars, total] = await Promise.all([
      prisma.songWar.findMany({
        where,
        include: {
          songA: true,
          songB: true,
          creator: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          _count: { select: { votes: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.songWar.count({ where }),
    ]);

    return { data: wars, meta: buildPaginationMeta(total, page, limit) };
  }

  /**
   * Get war detail
   */
  async getById(warId: string, userId?: string) {
    const war = await prisma.songWar.findUnique({
      where: { id: warId },
      include: {
        songA: true,
        songB: true,
        creator: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        _count: { select: { votes: true } },
      },
    });

    if (!war) throw new NotFoundError('War not found');

    // Check if user has voted
    let userVote = null;
    if (userId) {
      const vote = await prisma.warVote.findUnique({
        where: { warId_userId: { warId, userId } },
      });
      userVote = vote?.votedFor || null;
    }

    return { ...war, userVote };
  }

  /**
   * Vote in a war
   */
  async vote(warId: string, userId: string, votedFor: 'A' | 'B') {
    const war = await prisma.songWar.findUnique({ where: { id: warId } });
    if (!war) throw new NotFoundError('War not found');
    if (war.status !== 'ACTIVE') throw new BadRequestError('This war has ended');
    if (war.endsAt < new Date()) throw new BadRequestError('This war has ended');

    try {
      await prisma.warVote.create({
        data: { warId, userId, votedFor },
      });
    } catch {
      throw new ConflictError('You already voted in this war');
    }

    // Update vote counts
    const field = votedFor === 'A' ? 'songAVotes' : 'songBVotes';
    const updatedWar = await prisma.songWar.update({
      where: { id: warId },
      data: { [field]: { increment: 1 } },
    });

    // Activity
    await prisma.activity.create({
      data: {
        userId,
        type: 'WAR_VOTED',
        targetId: warId,
        targetType: 'war',
        metadata: { votedFor },
      },
    });

    return {
      songAVotes: updatedWar.songAVotes,
      songBVotes: updatedWar.songBVotes,
    };
  }
}

export const warService = new WarService();
