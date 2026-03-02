export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  cursor?: string;
  hasMore?: boolean;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface FeedQuery extends PaginationQuery {
  type?: 'forYou' | 'following' | 'trending';
}

export interface MusicSearchQuery {
  q: string;
  type?: 'track' | 'album' | 'artist';
  limit?: number;
}
