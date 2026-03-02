import prisma from '../config/database';
import { musicService } from './music.service';
import { notificationService } from './notification.service';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors';
import { ALLOWED_EMOJIS, sanitize } from '../utils/helpers';
import { parsePagination, buildPaginationMeta } from '../utils/pagination';

class SocialService {
  // ==================== FOLLOW ====================

  async followUser(followerId: string, followingId: string) {
    if (followerId === followingId) {
      throw new BadRequestError("You can't follow yourself");
    }

    const targetUser = await prisma.user.findUnique({ where: { id: followingId } });
    if (!targetUser) throw new NotFoundError('User not found');

    try {
      const follow = await prisma.follow.create({
        data: { followerId, followingId },
      });

      // Create activity
      await prisma.activity.create({
        data: {
          userId: followerId,
          type: 'FOLLOWED',
          targetId: followingId,
          targetType: 'user',
          metadata: { username: targetUser.username },
        },
      });

      // Send notification
      await notificationService.create({
        recipientId: followingId,
        actorId: followerId,
        type: 'FOLLOW',
        message: 'started following you',
      });

      return follow;
    } catch {
      throw new ConflictError('Already following this user');
    }
  }

  async unfollowUser(followerId: string, followingId: string) {
    await prisma.follow.deleteMany({
      where: { followerId, followingId },
    });
  }

  // ==================== SONG DROPS ====================

  async createSongDrop(senderId: string, data: { receiverId: string; spotifyId: string; message?: string }) {
    if (senderId === data.receiverId) {
      throw new BadRequestError("You can't drop a song to yourself");
    }

    const receiver = await prisma.user.findUnique({ where: { id: data.receiverId } });
    if (!receiver) throw new NotFoundError('Receiver not found');

    const musicItem = await musicService.ensureExists(data.spotifyId, senderId);

    const drop = await prisma.songDrop.create({
      data: {
        senderId,
        receiverId: data.receiverId,
        musicItemId: musicItem.id,
        message: data.message ? sanitize(data.message) : null,
      },
      include: {
        sender: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        musicItem: true,
      },
    });

    // Activity
    await prisma.activity.create({
      data: {
        userId: senderId,
        type: 'SONG_DROPPED',
        targetId: drop.id,
        targetType: 'songDrop',
        metadata: { title: musicItem.title, receiverUsername: receiver.username },
      },
    });

    // Notification
    await notificationService.create({
      recipientId: data.receiverId,
      actorId: senderId,
      type: 'SONG_DROP',
      message: `dropped "${musicItem.title}" for you`,
      data: { songDropId: drop.id, musicItemId: musicItem.id },
    });

    return drop;
  }

  async getSongDrops(userId: string, query: any) {
    const { page, limit, skip } = parsePagination(query);
    const type = query.type || 'received';

    const where = type === 'sent' ? { senderId: userId } : { receiverId: userId };

    const [drops, total] = await Promise.all([
      prisma.songDrop.findMany({
        where,
        include: {
          sender: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          receiver: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          musicItem: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.songDrop.count({ where }),
    ]);

    return { data: drops, meta: buildPaginationMeta(total, page, limit) };
  }

  async markSongDropRead(userId: string, dropId: string) {
    const drop = await prisma.songDrop.findUnique({ where: { id: dropId } });
    if (!drop || drop.receiverId !== userId) throw new NotFoundError('Song drop not found');

    return prisma.songDrop.update({
      where: { id: dropId },
      data: { isRead: true },
    });
  }

  // ==================== REACTIONS ====================

  async addReaction(userId: string, data: { emoji: string; reviewId?: string; shoutId?: string }) {
    if (!ALLOWED_EMOJIS.includes(data.emoji as any)) {
      throw new BadRequestError(`Invalid emoji. Allowed: ${ALLOWED_EMOJIS.join(' ')}`);
    }

    if (!data.reviewId && !data.shoutId) {
      throw new BadRequestError('Must specify reviewId or shoutId');
    }

    const reaction = await prisma.reaction.create({
      data: {
        userId,
        emoji: data.emoji,
        reviewId: data.reviewId || null,
        shoutId: data.shoutId || null,
      },
    });

    // Send notification to content owner
    let recipientId: string | null = null;
    if (data.reviewId) {
      const review = await prisma.review.findUnique({ where: { id: data.reviewId } });
      recipientId = review?.userId || null;
    } else if (data.shoutId) {
      const shout = await prisma.shout.findUnique({ where: { id: data.shoutId } });
      recipientId = shout?.userId || null;
    }

    if (recipientId && recipientId !== userId) {
      await notificationService.create({
        recipientId,
        actorId: userId,
        type: 'REACTION',
        message: `reacted ${data.emoji} to your ${data.reviewId ? 'review' : 'shout'}`,
      });
    }

    return reaction;
  }

  async removeReaction(userId: string, reactionId: string) {
    const reaction = await prisma.reaction.findUnique({ where: { id: reactionId } });
    if (!reaction || reaction.userId !== userId) throw new NotFoundError('Reaction not found');

    await prisma.reaction.delete({ where: { id: reactionId } });
  }
}

export const socialService = new SocialService();
