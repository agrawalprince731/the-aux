import prisma from '../config/database';
import { notificationService } from './notification.service';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import { sanitize } from '../utils/helpers';

class PartyService {
  /**
   * Create a listening party
   */
  async createParty(userId: string, data: { title: string; spotifyId?: string }) {
    const party = await prisma.listeningParty.create({
      data: {
        hostId: userId,
        title: sanitize(data.title),
        musicItemId: data.spotifyId || null,
        participants: {
          create: { userId },
        },
      },
      include: {
        host: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        participants: {
          include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
        },
      },
    });

    // Activity
    await prisma.activity.create({
      data: {
        userId,
        type: 'STARTED_PARTY',
        targetId: party.id,
        targetType: 'party',
        metadata: { title: party.title },
      },
    });

    return party;
  }

  /**
   * Browse parties
   */
  async browseParties(query: any) {
    const status = query.status || 'live';

    const where: any = {};
    if (status === 'live') {
      where.status = { in: ['WAITING', 'LIVE'] };
    } else {
      where.status = 'WAITING';
    }

    const parties = await prisma.listeningParty.findMany({
      where,
      include: {
        host: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        _count: { select: { participants: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return parties;
  }

  /**
   * Get party detail
   */
  async getById(partyId: string) {
    const party = await prisma.listeningParty.findUnique({
      where: { id: partyId },
      include: {
        host: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        participants: {
          include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!party) throw new NotFoundError('Party not found');
    return party;
  }

  /**
   * Join a party
   */
  async joinParty(partyId: string, userId: string) {
    const party = await prisma.listeningParty.findUnique({ where: { id: partyId } });
    if (!party) throw new NotFoundError('Party not found');
    if (party.status === 'ENDED') throw new BadRequestError('Party has ended');

    try {
      await prisma.partyParticipant.create({
        data: { partyId, userId },
      });
    } catch {
      // Already joined — that's fine
    }

    return this.getById(partyId);
  }

  /**
   * Start the party (host only)
   */
  async startParty(partyId: string, userId: string) {
    const party = await prisma.listeningParty.findUnique({ where: { id: partyId } });
    if (!party) throw new NotFoundError('Party not found');
    if (party.hostId !== userId) throw new ForbiddenError('Only the host can start the party');
    if (party.status === 'LIVE') throw new BadRequestError('Party is already live');

    return prisma.listeningParty.update({
      where: { id: partyId },
      data: { status: 'LIVE', startedAt: new Date() },
      include: {
        host: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        participants: {
          include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
        },
      },
    });
  }

  /**
   * Send a message in a party
   */
  async sendMessage(partyId: string, userId: string, content: string, type = 'message') {
    return prisma.partyMessage.create({
      data: {
        partyId,
        userId,
        content: sanitize(content),
        type,
      },
    });
  }
}

export const partyService = new PartyService();
