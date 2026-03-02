import prisma from '../config/database';
import { musicService } from './music.service';
import { notificationService } from './notification.service';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import { sanitize } from '../utils/helpers';
import { parsePagination, buildPaginationMeta } from '../utils/pagination';

class CircleService {
  /**
   * Create a circle
   */
  async createCircle(userId: string, data: {
    name: string;
    description?: string;
    vibe?: string;
    maxMembers?: number;
    isPublic?: boolean;
  }) {
    const circle = await prisma.circle.create({
      data: {
        ownerId: userId,
        name: sanitize(data.name),
        description: data.description ? sanitize(data.description) : null,
        vibe: data.vibe || null,
        maxMembers: data.maxMembers || 15,
        isPublic: data.isPublic ?? true,
        members: {
          create: { userId, role: 'owner' },
        },
      },
      include: {
        owner: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        members: {
          include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
        },
      },
    });

    return circle;
  }

  /**
   * Browse circles
   */
  async browseCircles(query: any, userId?: string) {
    const { page, limit, skip } = parsePagination(query);
    const type = query.type || 'public';

    let where: any = {};
    if (type === 'my' && userId) {
      where.members = { some: { userId } };
    } else if (type === 'popular') {
      where.isPublic = true;
    } else {
      where.isPublic = true;
    }

    const [circles, total] = await Promise.all([
      prisma.circle.findMany({
        where,
        include: {
          owner: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          _count: { select: { members: true } },
        },
        orderBy: type === 'popular' ? { members: { _count: 'desc' } } : { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.circle.count({ where }),
    ]);

    return { data: circles, meta: buildPaginationMeta(total, page, limit) };
  }

  /**
   * Get circle detail
   */
  async getById(circleId: string) {
    const circle = await prisma.circle.findUnique({
      where: { id: circleId },
      include: {
        owner: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        members: {
          include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
        },
        picks: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!circle) throw new NotFoundError('Circle not found');
    return circle;
  }

  /**
   * Join a circle
   */
  async joinCircle(circleId: string, userId: string) {
    const circle = await prisma.circle.findUnique({
      where: { id: circleId },
      include: { _count: { select: { members: true } } },
    });

    if (!circle) throw new NotFoundError('Circle not found');
    if (!circle.isPublic) throw new ForbiddenError('This circle is private');
    if (circle._count.members >= circle.maxMembers) {
      throw new BadRequestError('Circle is full');
    }

    try {
      await prisma.circleMember.create({
        data: { circleId, userId },
      });
    } catch {
      throw new ConflictError('Already a member');
    }

    // Activity
    await prisma.activity.create({
      data: {
        userId,
        type: 'JOINED_CIRCLE',
        targetId: circleId,
        targetType: 'circle',
        metadata: { name: circle.name },
      },
    });

    return this.getById(circleId);
  }

  /**
   * Leave a circle
   */
  async leaveCircle(circleId: string, userId: string) {
    const circle = await prisma.circle.findUnique({ where: { id: circleId } });
    if (!circle) throw new NotFoundError('Circle not found');
    if (circle.ownerId === userId) throw new BadRequestError("Owner can't leave the circle");

    await prisma.circleMember.deleteMany({
      where: { circleId, userId },
    });
  }

  /**
   * Set current pick (admin/owner only)
   */
  async setPick(circleId: string, userId: string, spotifyId: string) {
    const member = await prisma.circleMember.findUnique({
      where: { circleId_userId: { circleId, userId } },
    });

    if (!member || (member.role !== 'owner' && member.role !== 'admin')) {
      throw new ForbiddenError('Only admins can set picks');
    }

    const musicItem = await musicService.ensureExists(spotifyId, userId);

    // Get week number
    const weekNumber = Math.ceil((Date.now() - new Date(2024, 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));

    await prisma.circlePick.create({
      data: {
        circleId,
        pickedById: userId,
        musicItemId: musicItem.id,
        weekNumber,
      },
    });

    const circle = await prisma.circle.update({
      where: { id: circleId },
      data: {
        currentPickId: musicItem.spotifyId,
        currentPickBy: userId,
        pickDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // Notify all members
    const members = await prisma.circleMember.findMany({
      where: { circleId, userId: { not: userId } },
      select: { userId: true },
    });

    await Promise.all(
      members.map((m) =>
        notificationService.create({
          recipientId: m.userId,
          actorId: userId,
          type: 'CIRCLE_PICK',
          message: `New pick in "${circle.name}": ${musicItem.title}`,
          data: { circleId, musicItemId: musicItem.id },
        })
      )
    );

    return this.getById(circleId);
  }

  /**
   * Get picks history
   */
  async getPicksHistory(circleId: string) {
    return prisma.circlePick.findMany({
      where: { circleId },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const circleService = new CircleService();
