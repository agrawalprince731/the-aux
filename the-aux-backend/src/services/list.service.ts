import prisma from '../config/database';
import { musicService } from './music.service';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import { sanitize } from '../utils/helpers';
import { parsePagination, buildPaginationMeta } from '../utils/pagination';

class ListService {
  /**
   * Create a new list
   */
  async createList(userId: string, data: {
    title: string;
    description?: string;
    items: Array<{ spotifyId: string; note?: string }>;
  }) {
    // Ensure all music items exist
    const musicItems = await Promise.all(
      data.items.map((item) => musicService.ensureExists(item.spotifyId, userId))
    );

    const list = await prisma.list.create({
      data: {
        userId,
        title: sanitize(data.title),
        description: data.description ? sanitize(data.description) : null,
        coverUrl: musicItems[0]?.albumArtUrl || null,
        items: {
          create: data.items.map((item, index) => ({
            musicItemId: musicItems[index].id,
            position: index,
            note: item.note ? sanitize(item.note) : null,
          })),
        },
      },
      include: {
        items: { include: { musicItem: true }, orderBy: { position: 'asc' } },
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      },
    });

    // Activity
    await prisma.activity.create({
      data: {
        userId,
        type: 'CREATED_LIST',
        targetId: list.id,
        targetType: 'list',
        metadata: { title: list.title },
      },
    });

    return list;
  }

  /**
   * Browse lists
   */
  async browseLists(query: any, userId?: string) {
    const { page, limit, skip } = parsePagination(query);
    const type = query.type || 'recent';

    let where: any = { isPublic: true };
    let orderBy: any = { createdAt: 'desc' };

    if (type === 'popular') {
      orderBy = { likeCount: 'desc' };
    } else if (type === 'friends' && userId) {
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });
      where.userId = { in: following.map((f) => f.followingId) };
    }

    const [lists, total] = await Promise.all([
      prisma.list.findMany({
        where,
        include: {
          user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          items: { include: { musicItem: true }, take: 4, orderBy: { position: 'asc' } },
          _count: { select: { items: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.list.count({ where }),
    ]);

    return { data: lists, meta: buildPaginationMeta(total, page, limit) };
  }

  /**
   * Get list detail
   */
  async getById(listId: string, userId?: string) {
    const list = await prisma.list.findUnique({
      where: { id: listId },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        items: { include: { musicItem: true }, orderBy: { position: 'asc' } },
      },
    });

    if (!list) throw new NotFoundError('List not found');
    if (!list.isPublic && list.userId !== userId) throw new ForbiddenError('This list is private');

    return list;
  }

  /**
   * Update list
   */
  async updateList(userId: string, listId: string, data: {
    title?: string;
    description?: string;
    items?: Array<{ spotifyId: string; note?: string }>;
  }) {
    const list = await prisma.list.findUnique({ where: { id: listId } });
    if (!list) throw new NotFoundError('List not found');
    if (list.userId !== userId) throw new ForbiddenError('Not your list');

    // If items are being updated, recreate them
    if (data.items) {
      const musicItems = await Promise.all(
        data.items.map((item) => musicService.ensureExists(item.spotifyId, userId))
      );

      // Delete old items and create new ones
      await prisma.listItem.deleteMany({ where: { listId } });

      return prisma.list.update({
        where: { id: listId },
        data: {
          ...(data.title && { title: sanitize(data.title) }),
          ...(data.description !== undefined && { description: data.description ? sanitize(data.description) : null }),
          coverUrl: musicItems[0]?.albumArtUrl || list.coverUrl,
          items: {
            create: data.items.map((item, index) => ({
              musicItemId: musicItems[index].id,
              position: index,
              note: item.note ? sanitize(item.note) : null,
            })),
          },
        },
        include: {
          items: { include: { musicItem: true }, orderBy: { position: 'asc' } },
          user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        },
      });
    }

    return prisma.list.update({
      where: { id: listId },
      data: {
        ...(data.title && { title: sanitize(data.title) }),
        ...(data.description !== undefined && { description: data.description ? sanitize(data.description) : null }),
      },
      include: {
        items: { include: { musicItem: true }, orderBy: { position: 'asc' } },
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      },
    });
  }

  /**
   * Delete list
   */
  async deleteList(userId: string, listId: string) {
    const list = await prisma.list.findUnique({ where: { id: listId } });
    if (!list) throw new NotFoundError('List not found');
    if (list.userId !== userId) throw new ForbiddenError('Not your list');

    await prisma.list.delete({ where: { id: listId } });
  }

  /**
   * Like a list
   */
  async likeList(listId: string) {
    await prisma.list.update({
      where: { id: listId },
      data: { likeCount: { increment: 1 } },
    });
  }

  /**
   * Unlike a list
   */
  async unlikeList(listId: string) {
    const list = await prisma.list.findUnique({ where: { id: listId } });
    if (!list) throw new NotFoundError('List not found');

    await prisma.list.update({
      where: { id: listId },
      data: { likeCount: { decrement: list.likeCount > 0 ? 1 : 0 } },
    });
  }
}

export const listService = new ListService();
