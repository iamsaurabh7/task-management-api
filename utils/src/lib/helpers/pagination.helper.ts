import { PaginatedResponse, PaginationMeta } from '@task-management-api/models';

export class PaginationHelper {
  static createPaginatedResponse<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedResponse<T> {
    const totalPages = Math.ceil(total / limit);
    
    const meta: PaginationMeta = {
      total,
      page,
      limit,
      totalPages,
    };

    return {
      data,
      meta,
    };
  }

  static parseQueryParams(query: any): {
    page: number;
    limit: number;
    sortBy: string;
    order: 'asc' | 'desc';
  } {
    const page = parseInt(query.page, 10) || 1;
    const limit = Math.min(parseInt(query.limit, 10) || 10, 100);
    const sortBy = query.sortBy || 'createdAt';
    const order = (query.order || 'DESC').toLowerCase() as 'asc' | 'desc';

    return { page, limit, sortBy, order };
  }
}