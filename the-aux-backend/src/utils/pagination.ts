export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
}

export function parsePagination(query: any): PaginationParams {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function parseCursorPagination(query: any): CursorPaginationParams {
  const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 20));
  return { cursor: query.cursor, limit };
}

export function buildPaginationMeta(total: number, page: number, limit: number) {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };
}

export function buildCursorMeta(items: any[], limit: number) {
  const hasMore = items.length === limit;
  const cursor = hasMore && items.length > 0 ? items[items.length - 1].id : undefined;
  return { cursor, hasMore, limit };
}
