export interface ServerToClientEvents {
  'feed:new-activity': (data: any) => void;
  'notification:new': (data: any) => void;
  'war:vote-update': (data: { warId: string; songAVotes: number; songBVotes: number }) => void;
  'party:playback-sync': (data: { position: number; isPlaying: boolean; trackId: string }) => void;
  'party:new-message': (data: any) => void;
  'party:user-joined': (data: { userId: string; displayName: string }) => void;
  'party:user-left': (data: { userId: string }) => void;
  'party:reaction': (data: { emoji: string; userId: string }) => void;
  'user:now-playing': (data: { userId: string; track: any }) => void;
}

export interface ClientToServerEvents {
  'join:feed': () => void;
  'join:party': (partyId: string) => void;
  'join:war': (warId: string) => void;
  'party:message': (data: { partyId: string; content: string }) => void;
  'party:reaction': (data: { partyId: string; emoji: string }) => void;
  'party:sync': (partyId: string) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId: string;
}
