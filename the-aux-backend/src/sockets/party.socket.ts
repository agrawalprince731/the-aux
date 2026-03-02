import { Server, Socket } from 'socket.io';
import logger from '../utils/logger';

/**
 * Listening party socket handlers
 * Real-time sync for listening parties: playback state, chat, reactions
 */
export function registerPartyHandlers(io: Server, socket: Socket) {
  // Join a listening party room
  socket.on('party:join', (partyId: string) => {
    socket.join(`party:${partyId}`);
    socket.to(`party:${partyId}`).emit('party:user-joined', {
      userId: socket.data.userId,
      timestamp: Date.now(),
    });
    logger.debug(`Socket ${socket.id} joined party:${partyId}`);
  });

  // Leave a listening party room
  socket.on('party:leave', (partyId: string) => {
    socket.leave(`party:${partyId}`);
    socket.to(`party:${partyId}`).emit('party:user-left', {
      userId: socket.data.userId,
      timestamp: Date.now(),
    });
    logger.debug(`Socket ${socket.id} left party:${partyId}`);
  });

  // Sync playback state (host only)
  socket.on('party:sync-playback', (data: { partyId: string; position: number; isPlaying: boolean; trackUri: string }) => {
    socket.to(`party:${data.partyId}`).emit('party:playback-update', {
      position: data.position,
      isPlaying: data.isPlaying,
      trackUri: data.trackUri,
      timestamp: Date.now(),
    });
  });

  // Send a real-time reaction in a party
  socket.on('party:reaction', (data: { partyId: string; emoji: string }) => {
    io.to(`party:${data.partyId}`).emit('party:reaction', {
      userId: socket.data.userId,
      emoji: data.emoji,
      timestamp: Date.now(),
    });
  });

  // Chat message in party (real-time broadcast)
  socket.on('party:chat', (data: { partyId: string; content: string }) => {
    io.to(`party:${data.partyId}`).emit('party:chat-message', {
      userId: socket.data.userId,
      content: data.content,
      timestamp: Date.now(),
    });
  });
}

/**
 * Emit party started event
 */
export function emitPartyStarted(io: Server, partyId: string, data: any) {
  io.to(`party:${partyId}`).emit('party:started', data);
}

/**
 * Emit new message to a party room
 */
export function emitPartyMessage(io: Server, partyId: string, message: any) {
  io.to(`party:${partyId}`).emit('party:new-message', message);
}
