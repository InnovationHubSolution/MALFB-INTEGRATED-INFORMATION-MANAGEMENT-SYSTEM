export interface PaginationParams {
  page: number;
  perPage: number;
  offset: number;
  limit: number;
}

export function parsePagination(query: {
  [key: string]: undefined | string | string[];
}): PaginationParams {
  const rawPage = Array.isArray(query.page) ? query.page[0] : query.page;
  const rawPerPage = Array.isArray(query.per_page) ? query.per_page[0] : query.per_page;

  const page = Math.max(1, Number(rawPage) || 1);
  const perPageRaw = Number(rawPerPage) || 20;
  const perPage = Math.min(Math.max(1, perPageRaw), 100);

  const offset = (page - 1) * perPage;

  return {
    page,
    perPage,
    offset,
    limit: perPage,
  };
}

