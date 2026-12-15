export interface PageQuery {
  page?: number;
  perPage?: number;
}

export interface Page<T> {
  items: T[];
  page: number;
  perPage: number;
  total: number;
}
